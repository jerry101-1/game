import { state, player, monsters, projectiles, floatingTexts, particles, groundItems } from './state.js';
import { WORLD_W, WORLD_H, ZONES, MONSTER_DB, MAGNET_RANGE } from './config.js';
import { sfx } from './audio.js';
import { initRender, canvas, width, height, render } from './render.js';
import { initModals, updateHUD, showToast, initSkillHotbar } from './ui.js';
import { recalcPlayerStats, playerBasicAttack, castSkill, findNearestMonster, getZoneAt } from './combat.js';

initModals(); initRender(); initSkillHotbar();

window.castSkill = castSkill;
window.playerBasicAttack = playerBasicAttack;
window.saveGame = () => showToast('已存檔', 'text-emerald-400');

const keys = {};
window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (e.code === 'Space') { e.preventDefault(); playerBasicAttack(); }
    if (k === '1') castSkill('whirlwind');
    if (k === '2') castSkill('fireball');
    if (k === '3') castSkill('heal_light');
    if (k === '4') castSkill('wind_step');
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

canvas.addEventListener('pointerdown', e => {
    sfx.init();
    const rect = canvas.getBoundingClientRect();
    const camX = Math.max(0, Math.min(WORLD_W - width, player.x - width / 2));
    const camY = Math.max(0, Math.min(WORLD_H - height, player.y - height / 2));
    player.targetX = Math.max(20, Math.min(WORLD_W - 20, e.clientX - rect.left + camX));
    player.targetY = Math.max(20, Math.min(WORLD_H - 20, e.clientY - rect.top + camY));
});

let lastTime = 0;
function gameLoop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (dt > 0) updateGame(dt);
    render(0); updateHUD(); requestAnimationFrame(gameLoop);
}

let spawnTimer = 0;
function updateGame(dt) {
    let moveX = 0, moveY = 0;
    if (keys['w']) moveY -= 1; if (keys['s']) moveY += 1;
    if (keys['a']) moveX -= 1; if (keys['d']) moveX += 1;
    if (moveX !== 0 || moveY !== 0) {
        player.targetX = null; player.targetY = null;
        const len = Math.hypot(moveX, moveY);
        player.x += (moveX / len) * player.speed * dt;
        player.y += (moveY / len) * player.speed * dt;
    } else if (player.targetX !== null) {
        const dx = player.targetX - player.x, dy = player.targetY - player.y, dist = Math.hypot(dx, dy);
        if (dist > 8) { player.x += (dx / dist) * player.speed * dt; player.y += (dy / dist) * player.speed * dt; }
        else { player.targetX = null; player.targetY = null; }
    }
    player.x = Math.max(24, Math.min(WORLD_W - 24, player.x));
    player.y = Math.max(24, Math.min(WORLD_H - 24, player.y));

    if (player.attackTimer > 0) player.attackTimer -= dt;
    if (player.swingAnim > 0) player.swingAnim -= dt;
    for (const k of Object.keys(player.skillCooldowns)) {
        if (player.skillCooldowns[k] > 0) player.skillCooldowns[k] = Math.max(0, player.skillCooldowns[k] - dt);
    }
    player.mp = Math.min(player.maxMp, player.mp + (3 + state.stats.int * 0.5) * dt);
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.01 * dt);

    // 👾 完美怪物 AI（包含分散、追擊、攻擊、防重疊）
    monsters.forEach(m => {
        if (!m.dead) {
            if (m.hitFlash > 0) m.hitFlash -= dt;
            const d = Math.hypot(m.x - player.x, m.y - player.y);
            const isVillage = getZoneAt(player.x, player.y).id === 'village';
            
            if (!isVillage) {
                if (d < 350 && d > 30) {
                    m.x += ((player.x - m.x) / d) * m.speed * dt;
                    m.y += ((player.y - m.y) / d) * m.speed * dt;
                } else if (d <= m.radius + player.radius + 10 && (!m.atkCd || m.atkCd <= 0)) {
                    m.atkCd = 1.2; 
                    const reduce = player.def / (player.def + m.atk * 2 + 50);
                    const dmg = Math.max(1, Math.floor(m.atk * (1 - reduce)));
                    player.hp -= dmg;
                    floatingTexts.push({ x: player.x + (Math.random()-0.5)*20, y: player.y - 20, text: `-${dmg}`, color: '#f43f5e', size: 16, life: 0.9 });
                    if (player.hp <= 0) {
                        player.hp = player.maxHp; player.x = 600; player.y = 600; 
                        player.targetX = null; player.targetY = null;
                        showToast('你被擊敗了，已傳送回村莊！', 'text-rose-400');
                    }
                }
            }
            if (m.atkCd > 0) m.atkCd -= dt;
            
            // 防止怪物完全重疊，產生排斥力
            monsters.forEach(other => {
                if (other !== m && !other.dead) {
                    const dist = Math.hypot(m.x - other.x, m.y - other.y);
                    const minDist = m.radius + other.radius;
                    if (dist < minDist && dist > 0) {
                        const push = (minDist - dist) * 2;
                        m.x += ((m.x - other.x) / dist) * push * dt;
                        m.y += ((m.y - other.y) / dist) * push * dt;
                    }
                }
            });
        }
    });
    for (let i = monsters.length - 1; i >= 0; i--) { if (monsters[i].dead) monsters.splice(i, 1); }

    // 拾取
    for (let i = groundItems.length - 1; i >= 0; i--) {
        const g = groundItems[i]; g.life -= dt;
        if (g.life <= 0) { groundItems.splice(i, 1); continue; }
        const dx = player.x - g.x, dy = player.y - g.y, dist = Math.hypot(dx, dy);
        if (player.autoLoot && dist < MAGNET_RANGE && dist > 15) { g.x += (dx / dist) * 450 * dt; g.y += (dy / dist) * 450 * dt; }
        if (dist < player.radius + 25 && state.bag.length < 30) {
            state.bag.push(g.item); sfx.playLoot(); showToast(`🎁 獲得：【${g.item.name}】`, 'text-amber-300'); groundItems.splice(i, 1);
        }
    }

    if (player.autoBattle) {
        const t = findNearestMonster();
        if (t) {
            if (Math.hypot(t.x - player.x, t.y - player.y) > 80) { player.targetX = t.x; player.targetY = t.y; }
            else playerBasicAttack();
        }
    }
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) projectiles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i]; ft.y -= 30 * dt; ft.life -= dt; if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; if (pt.life <= 0) particles.splice(i, 1);
    }

    // 生成怪物：在玩家四周圓環散開生成，避免全擠在一坨
    spawnTimer += dt;
    if (spawnTimer > 0.8 && monsters.length < 40) { 
        spawnTimer = 0;
        const zone = getZoneAt(player.x, player.y);
        if (zone.id !== 'village' && zone.monsterTypes.length > 0) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 400 + Math.random() * 200;
            let spawnX = player.x + Math.cos(angle) * distance;
            let spawnY = player.y + Math.sin(angle) * distance;
            
            spawnX = Math.max(zone.xMin + 50, Math.min(zone.xMax - 50, spawnX));
            spawnY = Math.max(zone.yMin + 50, Math.min(zone.yMax - 50, spawnY));
            
            const mType = zone.monsterTypes[Math.floor(Math.random() * zone.monsterTypes.length)];
            const t = MONSTER_DB[mType];
            monsters.push({
                uid: Date.now() + Math.random(), name: t.name, lv: t.lv,
                x: spawnX, y: spawnY, radius: t.radius, color: t.color, speed: t.speed,
                hp: t.hp, maxHp: t.hp, atk: t.atk, def: t.def, exp: t.exp, gold: t.gold, 
                boss: t.boss, dead: false, atkCd: 0, hitFlash: 0
            });
        }
    }
}

window.onload = () => {
    recalcPlayerStats(true); updateHUD();
    showToast('歡迎來到《幻境傳說》完全體版！', 'text-amber-300');
    requestAnimationFrame(gameLoop);
};
