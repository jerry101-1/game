import { state, player, monsters, projectiles, floatingTexts, particles, groundItems } from './state.js';
import { WORLD_W, WORLD_H, ZONES, MONSTER_DB } from './config.js';
import { sfx } from './audio.js';
import { initRender, canvas, width, height, render } from './render.js';
import { initModals, updateHUD, showToast } from './ui.js';
import { recalcPlayerStats, playerBasicAttack, castSkill, findNearestMonster } from './combat.js';

initModals();
initRender();

const keys = {};
window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (e.code === 'Space') { e.preventDefault(); playerBasicAttack(); }
    if (k === '1') castSkill('whirlwind');
    if (k === '2') castSkill('fireball');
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
    
    render(0); 
    updateHUD(); // 每幀更新 UI，確保狀態最新
    requestAnimationFrame(gameLoop);
}

let spawnTimer = 0;
function updateGame(dt) {
    // 移動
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

    if (player.attackTimer > 0) player.attackTimer -= dt;
    
    // 技能冷卻回復與魔力回復
    for (const k of Object.keys(player.skillCooldowns)) {
        if (player.skillCooldowns[k] > 0) player.skillCooldowns[k] = Math.max(0, player.skillCooldowns[k] - dt);
    }
    player.mp = Math.min(player.maxMp, player.mp + (3 + state.stats.int * 0.5) * dt);
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.01 * dt);

    // 怪物 AI 與戰鬥
    monsters.forEach(m => {
        if (!m.dead) {
            const d = Math.hypot(m.x - player.x, m.y - player.y);
            // 追擊
            if (d < 300 && d > 30) {
                m.x += ((player.x - m.x) / d) * m.speed * dt;
                m.y += ((player.y - m.y) / d) * m.speed * dt;
            } 
            // 攻擊玩家
            else if (d <= m.radius + player.radius + 10) {
                if (!m.atkCd || m.atkCd <= 0) {
                    m.atkCd = 1.2;
                    const reduce = player.def / (player.def + m.atk * 2 + 50);
                    const dmg = Math.max(1, Math.floor(m.atk * (1 - reduce)));
                    player.hp -= dmg;
                    floatingTexts.push({ x: player.x, y: player.y - 20, text: `-${dmg}`, color: '#f43f5e', size: 16, life: 0.9 });
                    if (player.hp <= 0) {
                        player.hp = player.maxHp; 
                        player.x = 600; player.y = 600; 
                        player.targetX = null; player.targetY = null; // 清空尋路目標，避免死後靈魂繼續走
                        showToast('你被擊敗了，已傳送回村莊！', 'text-rose-400');
                    }
                }
            }
            if (m.atkCd > 0) m.atkCd -= dt;
        }
    });
    // 清理死亡怪物
    for (let i = monsters.length - 1; i >= 0; i--) {
        if (monsters[i].dead) {
            monsters.splice(i, 1);
        }
    }
    // 自動戰鬥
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

    // 投射物更新
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) projectiles.splice(i, 1);
    }

    // 隨機生成怪物 (簡化版)
    spawnTimer += dt;
    if (spawnTimer > 2 && monsters.length < 15) {
        spawnTimer = 0;
        const z = ZONES.meadow;
        monsters.push({ 
            uid: Date.now(), name: '史萊姆', lv: 1, 
            x: z.xMin + Math.random() * 1000, y: z.yMin + Math.random() * 1000, 
            radius: 18, color: '#4ade80', speed: 50, hp: 55, maxHp: 55, atk: 10, def: 2, exp: 20, gold: 10, dead: false 
        });
    }
}

window.onload = () => {
    recalcPlayerStats(true); 
    updateHUD();
    showToast('歡迎來到《幻境傳說》模組化版！', 'text-amber-300');
    requestAnimationFrame(gameLoop);
};
