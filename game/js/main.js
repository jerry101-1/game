import { state, player, monsters, projectiles, floatingTexts, particles, groundItems, currentZone } from './state.js';
import { WORLD_W, WORLD_H, ZONES, MAGNET_RANGE, MONSTER_DB } from './config.js';
import { sfx } from './audio.js';
import { initRender, canvas, miniCanvas, width, height, render } from './render.js';
import { initModals, updateHUD, showToast } from './ui.js';
import { recalcPlayerStats, playerBasicAttack, castSkill, getZoneAt, findNearestMonster } from './combat.js';

// 初始化介面
initModals();
initRender();

// 按鍵監聽
const keys = {};
window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (e.code === 'Space') { e.preventDefault(); playerBasicAttack(); }
    if (k === '1') castSkill('whirlwind');
    if (k === '2') castSkill('fireball');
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

// 遊戲主迴圈
let lastTime = 0;
function gameLoop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (dt > 0) updateGame(dt);
    render(0); // 省略震動
    requestAnimationFrame(gameLoop);
}

// 核心更新邏輯
function updateGame(dt) {
    // 移動邏輯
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

    // 攻擊冷卻
    if (player.attackTimer > 0) player.attackTimer -= dt;

    // 怪物 AI
    monsters.forEach(m => {
        if (!m.dead) {
            const d = Math.hypot(m.x - player.x, m.y - player.y);
            if (d < 300 && d > 30) {
                m.x += ((player.x - m.x) / d) * m.speed * dt;
                m.y += ((player.y - m.y) / d) * m.speed * dt;
            }
        }
    });

    // 自動攻擊
    if (player.autoBattle) {
        const t = findNearestMonster();
        if (t) playerBasicAttack();
    }

    // 隨機生成怪物
    if (monsters.length < 20 && Math.random() < 0.05) {
        const z = ZONES.meadow;
        monsters.push({ uid: Date.now(), name: '史萊姆', lv: 1, x: z.xMin + Math.random() * 1000, y: z.yMin + Math.random() * 1000, radius: 18, color: '#4ade80', speed: 50, hp: 55, maxHp: 55, def: 2, dead: false });
    }
}

// 啟動遊戲
window.onload = () => {
    // 防呆：如果沒載入存檔就直接玩
    recalcPlayerStats(true); 
    player.x = 600; player.y = 600;
    updateHUD();
    showToast('歡迎來到《幻境傳說》模組化版！', 'text-amber-300');
    requestAnimationFrame(gameLoop);
};
