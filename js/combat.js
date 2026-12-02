import { state, player, petEntity, monsters, projectiles, particles, floatingTexts, groundItems, setState } from './state.js';
import { MONSTER_DB, ZONES, ATTACK_RANGE, MAGNET_RANGE, RARITIES, EQUIP_TEMPLATES, EQUIP_PREFIXES, SKILL_DB, PET_TYPES } from './config.js';
import { sfx } from './audio.js';
import { showToast, updateHUD } from './ui.js';

// 計算玩家最終屬性（包含巔峰系統）
export function recalcPlayerStats(fullRestore = false) {
    const { str, agi, vit, int } = state.stats;
    const rbMult = 1 + state.rebirthCount * 0.25;
    const mightMult = 1 + (state.skills.passive_might || 0) * 0.08;
    const rbAtkMult = 1 + (state.rebirthTalents.rb_atk || 0) * 0.15;
    const rbHpMult = 1 + (state.rebirthTalents.rb_hp || 0) * 0.15;
    const hasteMult = Math.max(0.35, 1 - (state.rebirthTalents.rb_haste || 0) * 0.01);
    const paragonMult = 1 + (state.paragonLevel || 0) * 0.01; // 🔥 巔峰系統加成

    let eqAtk = 0, eqHp = 0, eqCrit = 0;
    for (const slot of ['weapon', 'armor', 'accessory']) {
        const it = state.equipped[slot];
        if (it) { eqAtk += it.atk || 0; eqHp += it.hp || 0; eqCrit += it.crit || 0; }
    }

    let petAtk = 0, petHp = 0, petCrit = 0, petSpd = 0;
    const activePet = state.pets.find(p => p.uid === state.activePetUid);
    if (activePet) {
        const pType = PET_TYPES.find(t => t.id === activePet.typeId);
        if (pType && pType.bonus) {
            petAtk = activePet.lv * (pType.bonus.atk || 0); petHp = activePet.lv * (pType.bonus.hp || 0);
            petCrit = activePet.lv * (pType.bonus.crit || 0); petSpd = activePet.lv * (pType.bonus.spd || 0);
        }
    }

    const baseAtk = 10 + state.lv * 3 + str * 4 + int * 1.5 + eqAtk + petAtk;
    player.atk = Math.floor(baseAtk * rbMult * mightMult * rbAtkMult * paragonMult);

    const baseHp = 80 + state.lv * 22 + vit * 18 + eqHp + petHp;
    player.maxHp = Math.floor(baseHp * rbMult * rbHpMult * paragonMult);

    player.maxMp = Math.floor((40 + state.lv * 6 + int * 10) * rbMult);
    player.def = Math.floor((3 + state.lv * 1.5 + vit * 1.5 + agi * 1.2) * rbMult);
    player.crit = Math.min(0.85, 0.05 + agi * 0.004 + eqCrit + petCrit);

    const windBonus = player.windStepTimer > 0 ? Math.min(1.85, 1.35 + (state.skills.wind_step || 1) * 0.02) : 1.0;
    const rawSpdBonus = agi * 1.2 + Math.min(160, petSpd * 0.6);
    const cappedSpdBonus = 240 * (rawSpdBonus / (rawSpdBonus + 300));
    player.speed = Math.min(560, Math.floor((215 + cappedSpdBonus) * windBonus));
    player.attackCooldown = Math.max(0.14, (0.55 * hasteMult) / windBonus);

    if (fullRestore) { player.hp = player.maxHp; player.mp = player.maxMp; }
    else { player.hp = Math.min(player.hp, player.maxHp); player.mp = Math.min(player.mp, player.maxMp); }

    updateHUD(); // 通知 UI 更新
}

export function findNearestMonster(maxRange = Infinity, onlyUnlocked = false) {
    let best = null, bestDist = maxRange;
    for (const m of monsters) {
        if (m.dead) continue;
        if (onlyUnlocked) {
            const mZone = getZoneAt(m.x, m.y);
            if (state.lv < (mZone.minLv || 1)) continue;
        }
        const d = Math.hypot(m.x - player.x, m.y - player.y) - m.radius;
        if (d < bestDist) { bestDist = d; best = m; }
    }
    return best;
}

export function getZoneAt(x, y) {
    for (const z of Object.values(ZONES)) { if (x >= z.xMin && x < z.xMax && y >= z.yMin && y < z.yMax) return z; }
    return ZONES.village;
}

export function playerBasicAttack() {
    if (player.attackTimer > 0) return;
    player.attackTimer = player.attackCooldown; player.swingAnim = 0.22; sfx.playSlash();
    const target = findNearestMonster(ATTACK_RANGE);
    if (!target) return;
    player.facing = Math.atan2(target.y - player.y, target.x - player.x);
    const isCrit = Math.random() < player.crit;
    const critDmgMult = 1.85 + (state.rebirthTalents.rb_crit_dmg || 0) * 0.10;
    const dmg = player.atk * (isCrit ? critDmgMult : 1.0) * (0.9 + Math.random() * 0.2);
    dealDamageToMonster(target, dmg, isCrit);
}

export function castSkill(skillId) {
    const skill = SKILL_DB.find(s => s.id === skillId);
    const lv = state.skills[skillId] || 0;
    if (!skill || skill.type !== 'active' || lv <= 0) return;
    if (player.skillCooldowns[skillId] > 0) return;
    if (player.mp < skill.mp) { showToast('魔力不足！', 'text-sky-400'); return; }

    const hasteMult = Math.max(0.35, 1 - (state.rebirthTalents.rb_haste || 0) * 0.01);
    player.mp -= skill.mp; player.skillCooldowns[skillId] = skill.cd * hasteMult;
    
    // 技能具體邏輯（簡化版，請根據你原本的擴充）
    if (skillId === 'whirlwind') {
        sfx.playSlash();
        monsters.forEach(m => {
            if (!m.dead && Math.hypot(m.x - player.x, m.y - player.y) <= 145 + m.radius) {
                dealDamageToMonster(m, player.atk * 2.0, false);
            }
        });
    } else if (skillId === 'fireball') {
        sfx.playFireball();
        const target = findNearestMonster(600);
        const angle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.facing;
        projectiles.push({ x: player.x, y: player.y, vx: Math.cos(angle) * 520, vy: Math.sin(angle) * 520, dmg: player.atk * 3.0, target: target, life: 1.6, color: '#ef4444' });
    } else if (skillId === 'heal_light') {
        sfx.playHeal();
        const amount = Math.floor(player.maxHp * 0.35);
        player.hp = Math.min(player.maxHp, player.hp + amount);
        floatingTexts.push({ x: player.x, y: player.y - 30, text: `+${amount}`, color: '#34d399', size: 20, life: 0.9 });
    } else if (skillId === 'wind_step') {
        sfx.playLoot(); player.windStepTimer = 4.0; recalcPlayerStats(false);
    }
}

export function dealDamageToMonster(m, rawDmg, isCrit) {
    const reduce = m.def / (m.def + rawDmg * 2 + 50);
    const dmg = Math.max(1, Math.floor(rawDmg * (1 - reduce)));
    m.hp -= dmg; m.hitFlash = 0.1;
    floatingTexts.push({ x: m.x, y: m.y - m.radius, text: `${isCrit ? '💥' : ''}${dmg}`, color: isCrit ? '#fde047' : '#fff', size: isCrit ? 20 : 16, life: 0.9 });
    if (m.hp <= 0 && !m.dead) onMonsterKilled(m);
}

function onMonsterKilled(m) {
    m.dead = true;
    const expGain = Math.floor(m.exp * (1 + (state.rebirthTalents.rb_exp || 0) * 0.2));
    const goldGain = Math.floor(m.gold * (1 + (state.rebirthTalents.rb_gold || 0) * 0.2));
    state.gold += goldGain;
    gainExp(expGain);

    // 掉落邏輯
    if (Math.random() < (m.boss ? 1.0 : 0.3)) {
        const rInfo = RARITIES[Math.random() < 0.1 ? 'legendary' : 'rare'];
        groundItems.push({ x: m.x, y: m.y, item: { name: '掉落裝備', rarity: rInfo.name }, life: 60 });
    }
}

export function gainExp(amount) {
    state.exp += amount;
    let leveledUp = false;
    while (state.exp >= Math.floor(60 * Math.pow(state.lv, 1.38))) {
        state.exp -= Math.floor(60 * Math.pow(state.lv, 1.38));
        state.lv++; state.statPoints += 5; state.skillPoints += 1;
        leveledUp = true;
    }
    if (leveledUp) {
        recalcPlayerStats(true);
        sfx.playLevelUp();
        showToast(`🎉 升級至 Lv.${state.lv}！`, 'text-amber-300');
    }
}
