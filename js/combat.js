// ================= 尋找怪物與基礎攻擊 =================
function findNearestMonster(maxRange = Infinity, onlyUnlocked = false, sameZoneOnly = false) {
    let best = null, bestDist = maxRange;
    for (const m of monsters) {
        if (m.dead) continue;
        const mZone = getZoneAt(m.x, m.y);
        if (onlyUnlocked && state.lv < (mZone.minLv || 1)) continue;
        if (sameZoneOnly && mZone.id !== currentZone.id) continue;
        const d = Math.hypot(m.x - player.x, m.y - player.y) - m.radius;
        if (d < bestDist) { bestDist = d; best = m; }
    }
    return best;
}

function playerBasicAttack() {
    if (player.attackTimer > 0) return;
    player.attackTimer = player.attackCooldown; 
    player.swingAnim = 0.22; 
    sfx.playSlash();
    
    const target = findNearestMonster(ATTACK_RANGE);
    if (!target) { 
        spawnParticles(player.x + Math.cos(player.facing) * 35, player.y + Math.sin(player.facing) * 35, '#94a3b8', 5); 
        return; 
    }
    
    player.facing = Math.atan2(target.y - player.y, target.x - player.x);
    const isCrit = Math.random() < player.crit;
    const dmg = player.atk * (isCrit ? player.critDmg : 1.0) * (0.9 + Math.random() * 0.2);
    
    // 吸血詞綴
    if (player.lifesteal > 0) {
        const heal = Math.floor(dmg * player.lifesteal);
        if (heal > 0) {
            player.hp = Math.min(player.maxHp, player.hp + heal);
            spawnFloatingText(player.x, player.y - 20, `+${heal}`, '#34d399', 14);
        }
    }
    
    dealDamageToMonster(target, dmg, isCrit);
}

// ================= 技能施放 =================
function castSkill(skillId) {
    const skill = SKILL_DB.find(s => s.id === skillId);
    const lv = state.skills[skillId] || 0;
    if (!skill || skill.type !== 'active' || lv <= 0) return;
    if (player.skillCooldowns[skillId] > 0) return;
    if (player.mp < skill.mp) { showToast('魔力不足！', 'text-sky-400'); return; }
    
    const hasteMult = Math.max(0.5, 1 - (state.rebirthTalents.rb_haste || 0) * 0.005);
    player.mp -= skill.mp; 
    player.skillCooldowns[skillId] = skill.cd * hasteMult;
    
    const wisdomMult = 1 + (state.skills.passive_wisdom * 0.08);

    if (skillId === 'whirlwind') {
        sfx.playSlash(); 
        triggerScreenShake(5);
        const mult = (1.8 + (lv - 1) * 0.25) * wisdomMult;
        spawnParticles(player.x, player.y, '#f59e0b', 25); 
        player.swingAnim = 0.35;
        monsters.forEach(m => {
            if (!m.dead && Math.hypot(m.x - player.x, m.y - player.y) <= 145 + m.radius) {
                const isCrit = Math.random() < player.crit;
                dealDamageToMonster(m, player.atk * mult * (isCrit ? player.critDmg : 1), isCrit, '#fb923c', 22);
            }
        });
    } else if (skillId === 'fireball') {
        sfx.playFireball();
        const target = findNearestMonster(600);
        const angle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.facing;
        const mult = (2.4 + (lv - 1) * 0.35) * wisdomMult;
        projectiles.push({ x: player.x, y: player.y, vx: Math.cos(angle) * 520, vy: Math.sin(angle) * 520, dmg: player.atk * mult, target: target, life: 1.6, color: '#ef4444' });
    } else if (skillId === 'heal_light') {
        sfx.playHeal();
        const healPct = (0.30 + (lv - 1) * 0.04) * wisdomMult;
        const amount = Math.floor(player.maxHp * healPct);
        player.hp = Math.min(player.maxHp, player.hp + amount);
        spawnParticles(player.x, player.y, '#10b981', 22); 
        spawnFloatingText(player.x, player.y - 30, `+${amount}`, '#34d399', 20);
    } else if (skillId === 'wind_step') {
        sfx.playLoot(); 
        player.windStepTimer = 4.0;
        recalcPlayerStats(false); 
        spawnParticles(player.x, player.y, '#38bdf8', 20); 
        spawnFloatingText(player.x, player.y - 30, '疾風幻影！', '#38bdf8', 18);
    }
}

// ================= 傷害與怪物死亡 =================
function dealDamageToMonster(m, rawDmg, isCrit, color = '#ffffff', fontSize = 16) {
    const reduce = m.def / (m.def + rawDmg * 2 + 50);
    const dmg = Math.max(1, Math.floor(rawDmg * (1 - reduce)));
    m.hp -= dmg; 
    m.hitFlash = 0.1;
    
    spawnParticles(m.x, m.y, isCrit ? '#fbbf24' : m.color, isCrit ? 12 : 6);
    spawnFloatingText(m.x, m.y - m.radius, `${isCrit ? '💥' : ''}${dmg}`, isCrit ? '#fde047' : color, isCrit ? fontSize + 4 : fontSize);
    
    if (m.hp <= 0 && !m.dead) onMonsterKilled(m);
}

function onMonsterKilled(m) {
    m.dead = true;
    const expMult = (1 + (state.rebirthTalents.rb_exp || 0) * 0.05), goldMult = (1 + (state.rebirthTalents.rb_gold || 0) * 0.05);
    const expGain = Math.floor(m.exp * expMult), goldGain = Math.floor(m.gold * goldMult);
    
    gainExp(expGain); 
    state.gold += goldGain;
    
    // 任務與成就進度累積
    state.daily.kills++;
    state.ach.killTotal++;
    if (m.boss) state.daily.bosses++;
    checkAchievements();

    spawnParticles(m.x, m.y, m.color, m.boss ? 35 : 14); 
    spawnFloatingText(m.x, m.y - 10, `+${goldGain}G  +${expGain}EXP`, '#fbbf24', 13);
    
    // 寵物經驗
    const activePet = state.pets.find(p => p.uid === state.activePetUid);
    if (activePet) {
        activePet.exp += Math.max(1, Math.floor(expGain * 0.35));
        while (activePet.exp >= activePet.lv * 60) {
            activePet.exp -= activePet.lv * 60; 
            activePet.lv++;
            recalcPlayerStats(false); 
            showToast(`🐾 寵物升級至 Lv.${activePet.lv}！`, 'text-pink-300');
        }
    }
    
    // 裝備掉落
    const dropChance = m.boss ? 1.0 : Math.min(0.75, 0.24);
    if (Math.random() < dropChance) {
        const eq = generateRandomEquipment(m.lv, m.boss);
        groundItems.push({ uid: 'drop_' + Math.random().toString(36).slice(2, 10), x: m.x + (Math.random() - 0.5) * 30, y: m.y + (Math.random() - 0.5) * 30, item: eq, life: 60 });
    }
}

// ================= 升級與死亡 =================
function gainExp(amount) {
    state.exp += amount; 
    let leveledUp = false;
    while (state.exp >= getExpRequired(state.lv)) {
        state.exp -= getExpRequired(state.lv); 
        state.lv++; 
        state.statPoints += 5; 
        state.skillPoints += 1; 
        leveledUp = true;
    }
    if (leveledUp) {
        recalcPlayerStats(true); 
        player.levelUpBeamTimer = 1.2; 
        sfx.playLevelUp();
        spawnParticles(player.x, player.y, '#fde047', 35);
        showToast(`🎉 升級至 Lv.${state.lv}！獲得 5 屬性點與 1 技能點！`, 'text-amber-300');
    }
}

function handlePlayerDeath() {
    player.justRespawned = true;
    player.x = ZONES.village.spawnX; player.y = ZONES.village.spawnY;
    player.targetX = null; player.targetY = null; 
    player.autoBattle = false; 
    updateAutoBattleUI();
    
    // 清空按鍵狀態與飛行中的投射物
    if (typeof clearMovementKeys === 'function') clearMovementKeys();
    projectiles.length = 0; 
    
    recalcPlayerStats(true);
    currentZone = ZONES.village;
    showToast('💀 你在戰鬥中力竭倒下，已傳送回晨曦村莊恢復狀態！', 'text-rose-400');
}

// ================= 自動施法與特效 =================
function tryAutoCastSkills() {
    if (!player.autoSkill) return;
    if (state.skills.heal_light > 0 && player.skillCooldowns.heal_light <= 0 && player.mp >= 22 && player.hp < player.maxHp * 0.55) castSkill('heal_light');
    else if (state.skills.wind_step > 0 && player.skillCooldowns.wind_step <= 0 && player.mp >= 15 && findNearestMonster(260)) castSkill('wind_step');
    else if (state.skills.whirlwind > 0 && player.skillCooldowns.whirlwind <= 0 && player.mp >= 12 && findNearestMonster(160)) castSkill('whirlwind');
    else if (state.skills.fireball > 0 && player.skillCooldowns.fireball <= 0 && player.mp >= 18 && findNearestMonster(420)) castSkill('fireball');
}

function spawnParticles(x, y, color, count) {
    if (particles.length >= MAX_PARTICLES) return;
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2, spd = 40 + Math.random() * 140;
        particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color, size: 2 + Math.random() * 3.5, life: 0.35 + Math.random() * 0.3, maxLife: 0.65 });
    }
}

function spawnFloatingText(x, y, text, color = '#ffffff', size = 15) {
    floatingTexts.push({ x: x + (Math.random() - 0.5) * 20, y, text, color, size, life: 0.9 });
}
