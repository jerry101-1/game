import { state, player, monsters, projectiles, floatingTexts, particles, groundItems } from './state.js';
import { WORLD_W, WORLD_H, ZONES, MONSTER_DB } from './config.js';
import { sfx } from './audio.js';
import { initRender, canvas, width, height, render } from './render.js';
import { initModals, updateHUD, showToast, initSkillHotbar } from './ui.js'; // 👈 引入技能欄
import { recalcPlayerStats, playerBasicAttack, castSkill, findNearestMonster } from './combat.js';

// 初始化介面與技能欄
initModals();
initRender();
initSkillHotbar(); // 👈 生成技能按鈕

// 將函數綁定到全域，讓 HTML 的 onclick 可以呼叫
window.castSkill = castSkill;
window.playerBasicAttack = playerBasicAttack;
window.saveGame = () => { showToast('已存檔', 'text-emerald-400'); };

// 按鍵監聽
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

// 點擊移動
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
    
    render(0); 
    updateHUD(); 
    requestAnimationFrame(gameLoop);
}

let spawnTimer = 0;
function updateGame(dt) {
    // --- 1. 移動邏輯 ---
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

    // 限制玩家不能走出地圖
    player.x = Math.max(24, Math.min(WORLD_W - 24, player.x));
    player.y = Math.max(24, Math.min(WORLD_H - 24, player.y));

    // --- 2. 基礎狀態回復 ---
    if (player.attackTimer > 0) player.attackTimer -= dt;
    if (player.swingAnim > 0) player.swingAnim -= dt;
    
    for (const k of Object.keys(player.skillCooldowns)) {
        if (player.skillCooldowns[k] > 0) player.skillCooldowns[k] = Math.max(0, player.skillCooldowns[k] - dt);
    }
    player.mp = Math.min(player.maxMp, player.mp + (3 + state.stats.int * 0.5) * dt);
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.01 * dt);

    // --- 3. 怪物 AI 與戰鬥 ---
    monsters.forEach(m => {
        if (!m.dead) {
            // 受擊閃爍
            if (m.hitFlash > 0) m.hitFlash -= dt;
            
            const d = Math.hypot(m.x - player.x, m.y - player.y);
            // 追擊
            if (d < 300 && d > 30) {
                m.x += ((player.x - m.x) / d) * m.speed * dt;
                m.y += ((player.y - m.y) / d) * m.speed * dt;
            } 
            // 攻擊玩家
            else if (d <= m.radius + player.radius + 10) {
                if (!m.atkCd || m.atkCd <= 0) {
                    m.atkCd = 1.5; // 怪物攻擊間隔
                    const reduce = player.def / (player.def + m.atk * 2 + 50);
                    const dmg = Math.max(1, Math.floor(m.atk * (1 - reduce)));
                    player.hp -= dmg;
                    // 產生紅色傷害字
                    floatingTexts.push({ x: player.x + (Math.random()-0.5)*20, y: player.y - 20, text: `-${dmg}`, color: '#f43f5e', size: 16, life: 0.9 });
                    
                    if (player.hp <= 0) {
                        player.hp = player.maxHp; 
                        player.x = 600; player.y = 600; 
                        player.targetX = null; player.targetY = null;
                        showToast('你被擊敗了，已傳送回村莊！', 'text-rose-400');
                    }
                }
            }
            if (m.atkCd > 0) m.atkCd -= dt;
        }
    });

    // 清理死亡怪物 (修正：不能重新賦值，要原地刪除)
    for (let i = monsters.length - 1; i >= 0; i--) {
        if (monsters[i].dead) monsters.splice(i, 1);
    }

    // --- 4. 自動戰鬥 ---
    if (player.autoBattle) {
        const t = findNearestMonster();
        if (t) {
            if (Math.hypot(t.x - player.x, t.y - player.y) > 80) {
                player.targetX = t.x; player.targetY = t.y;
            } else {
                playerBasicAttack();
            }
        }
    }

    // --- 5. 投射物更新 ---
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) projectiles.splice(i, 1);
    }

    // --- 6. 🚨 特效更新（修復數字不消失的關鍵！） ---
    // 更新傷害數字
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 30 * dt; // 字體往上飄
        ft.life -= dt;   // 扣除生命
        if (ft.life <= 0) floatingTexts.splice(i, 1); // 生命結束則刪除
    }
    // 更新粒子特效
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
    }

    // --- 7. 隨機生成怪物 ---
    spawnTimer += dt;
    if (spawnTimer > 1.5 && monsters.length < 15) {
        spawnTimer = 0;
        const spawnX = player.x + (Math.random() - 0.5) * 800;
        const spawnY = player.y + (Math.random() - 0.5) * 800;
        
        monsters.push({ 
            uid: Date.now() + Math.random(), 
            name: '史萊姆', lv: 1, 
            x: Math.max(50, Math.min(WORLD_W - 50, spawnX)),
            y: Math.max(50, Math.min(WORLD_H - 50, spawnY)),
            radius: 18, color: '#4ade80', speed: 50, hp: 55, maxHp: 55, atk: 10, def: 2, exp: 20, gold: 10, dead: false,
            atkCd: 0, hitFlash: 0
        });
    }
}

window.onload = () => {
    recalcPlayerStats(true); 
    updateHUD();
    showToast('歡迎來到《幻境傳說》模組化版！', 'text-amber-300');
    requestAnimationFrame(gameLoop);
};
