import { player, petEntity, monsters, particles, floatingTexts, groundItems } from './state.js';
import { WORLD_W, WORLD_H, ZONES } from './config.js';

export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d');
export const miniCanvas = document.getElementById('minimapCanvas');
export const miniCtx = miniCanvas.getContext('2d');

export let width = window.innerWidth, height = window.innerHeight;

export function initRender() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
}

export function resizeCanvas() {
    width = window.innerWidth; height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function render(screenShake) {
    ctx.save();
    let camX = Math.max(0, Math.min(WORLD_W - width, player.x - width / 2));
    let camY = Math.max(0, Math.min(WORLD_H - height, player.y - height / 2));
    
    // 確保玩家在邊緣時，畫面不會露出去
    if (width > WORLD_W) camX = (WORLD_W - width) / 2;
    if (height > WORLD_H) camY = (WORLD_H - height) / 2;

    if (screenShake > 0) {
        camX += (Math.random() - 0.5) * screenShake * 2;
        camY += (Math.random() - 0.5) * screenShake * 2;
    }

    // 背景底色
    ctx.fillStyle = '#0f172a'; 
    ctx.fillRect(0, 0, width, height);
    
    ctx.translate(-camX, -camY);

    // 動態繪製地圖與網格 (解決黑屏問題)
    Object.values(ZONES).forEach(zone => {
        ctx.fillStyle = zone.bg;
        ctx.fillRect(zone.xMin, zone.yMin, zone.xMax - zone.xMin, zone.yMax - zone.yMin);
        
        // 畫網格線
        ctx.strokeStyle = zone.grid || '#26493b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = zone.xMin; x <= zone.xMax; x += 80) {
            ctx.moveTo(x, zone.yMin); ctx.lineTo(x, zone.yMax);
        }
        for (let y = zone.yMin; y <= zone.yMax; y += 80) {
            ctx.moveTo(zone.xMin, y); ctx.lineTo(zone.xMax, y);
        }
        ctx.stroke();
    });

    // Y軸排序繪製
    const renderList = [
        { y: player.y, draw: () => drawPlayer() },
        ...monsters.filter(m => !m.dead).map(m => ({ y: m.y, draw: () => drawMonster(m) })),
        { y: petEntity.y, draw: () => drawPet() }
    ];
    renderList.sort((a, b) => a.y - b.y);
    renderList.forEach(entry => entry.draw());

    // 掉落物
    groundItems.forEach(g => {
        ctx.fillStyle = '#fbbf24'; 
        ctx.beginPath(); ctx.arc(g.x, g.y, 8, 0, Math.PI * 2); ctx.fill();
    });

    // 粒子與文字
    particles.forEach(pt => { 
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); 
        ctx.fillStyle = pt.color; 
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill(); 
    });
    ctx.globalAlpha = 1;
    
    floatingTexts.forEach(ft => {
        ctx.globalAlpha = Math.min(1, ft.life * 1.4); 
        ctx.fillStyle = ft.color; 
        ctx.font = `bold ${ft.size}px "Noto Sans TC"`; 
        ctx.textAlign = 'center'; 
        ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1; 
    ctx.restore();

    renderMinimap();
}

function drawPlayer() {
    // 揮砍特效
    if (player.swingAnim > 0) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, 48, player.facing - 1.1, player.facing + 1.1);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 6;
        ctx.stroke();
    }
    // 角色本體
    ctx.fillStyle = '#3b82f6'; 
    ctx.beginPath(); ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
    // 武器方向
    ctx.beginPath();
    ctx.moveTo(player.x + Math.cos(player.facing) * 14, player.y + Math.sin(player.facing) * 14);
    ctx.lineTo(player.x + Math.cos(player.facing) * 30, player.y + Math.sin(player.facing) * 30);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();
}

function drawMonster(m) {
    // 陰影
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(m.x, m.y + m.radius * 0.8, m.radius * 0.8, m.radius * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    // 怪物本體
    ctx.fillStyle = m.hitFlash > 0 ? '#fff' : m.color; 
    ctx.beginPath(); ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
    // 血條
    const hpW = Math.max(44, m.radius * 2.2);
    ctx.fillStyle = 'rgba(15,23,42,0.8)'; ctx.fillRect(m.x - hpW / 2, m.y - m.radius - 12, hpW, 5);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(m.x - hpW / 2, m.y - m.radius - 12, hpW * Math.max(0, m.hp / m.maxHp), 5);
    // 名字
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px "Noto Sans TC"'; ctx.textAlign = 'center';
    ctx.fillText(`Lv.${m.lv} ${m.name}`, m.x, m.y - m.radius - 16);
}

function drawPet() {
    ctx.fillStyle = 'rgba(15,23,42,0.75)'; 
    ctx.beginPath(); ctx.arc(petEntity.x, petEntity.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2; ctx.stroke();
}

function renderMinimap() {
    miniCtx.clearRect(0, 0, miniCanvas.width, miniCanvas.height);
    Object.values(ZONES).forEach(z => {
        miniCtx.fillStyle = z.bg || '#0f172a';
        miniCtx.fillRect((z.xMin / WORLD_W) * miniCanvas.width, (z.yMin / WORLD_H) * miniCanvas.height, ((z.xMax - z.xMin) / WORLD_W) * miniCanvas.width, ((z.yMax - z.yMin) / WORLD_H) * miniCanvas.height);
    });
    miniCtx.fillStyle = '#38bdf8'; 
    miniCtx.beginPath();
    miniCtx.arc((player.x / WORLD_W) * miniCanvas.width, (player.y / WORLD_H) * miniCanvas.height, 3.5, 0, Math.PI * 2); 
    miniCtx.fill();
}
