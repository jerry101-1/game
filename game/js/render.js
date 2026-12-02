import { player, petEntity, monsters, particles, floatingTexts, groundItems, currentZone } from './state.js';
import { WORLD_W, WORLD_H, ZONES, RARITIES } from './config.js';

export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d');
export const miniCanvas = document.getElementById('minimapCanvas');
export const miniCtx = miniCanvas.getContext('2d');

export let width = window.innerWidth, height = window.innerHeight;
const bgCacheCanvas = document.createElement('canvas');
bgCacheCanvas.width = WORLD_W; bgCacheCanvas.height = WORLD_H;
const bgCacheCtx = bgCacheCanvas.getContext('2d');

export function initRender() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    buildWorldBackgroundCache();
}

export function resizeCanvas() {
    width = window.innerWidth; height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function buildWorldBackgroundCache() {
    Object.values(ZONES).forEach(zone => {
        bgCacheCtx.fillStyle = zone.bg;
        bgCacheCtx.fillRect(zone.xMin, zone.yMin, zone.xMax - zone.xMin, zone.yMax - zone.yMin);
        bgCacheCtx.strokeStyle = zone.grid;
        for (let x = zone.xMin; x <= zone.xMax; x += 80) { bgCacheCtx.beginPath(); bgCacheCtx.moveTo(x, zone.yMin); bgCacheCtx.lineTo(x, zone.yMax); bgCacheCtx.stroke(); }
        for (let y = zone.yMin; y <= zone.yMax; y += 80) { bgCacheCtx.beginPath(); bgCacheCtx.moveTo(zone.xMin, y); bgCacheCtx.lineTo(zone.xMax, y); bgCacheCtx.stroke(); }
    });
}

export function render(screenShake) {
    ctx.save();
    let camX = Math.max(0, Math.min(WORLD_W - width, player.x - width / 2));
    let camY = Math.max(0, Math.min(WORLD_H - height, player.y - height / 2));
    if (screenShake > 0) {
        camX += (Math.random() - 0.5) * screenShake * 2;
        camY += (Math.random() - 0.5) * screenShake * 2;
    }

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, width, height);
    ctx.translate(-camX, -camY);
    ctx.drawImage(bgCacheCanvas, 0, 0);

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
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(g.x, g.y, 8, 0, Math.PI * 2); ctx.fill();
    });

    // 粒子與文字
    particles.forEach(pt => { ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    floatingTexts.forEach(ft => {
        ctx.globalAlpha = Math.min(1, ft.life * 1.4); ctx.fillStyle = ft.color; ctx.font = `bold ${ft.size}px "Noto Sans TC"`; ctx.textAlign = 'center'; ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1; ctx.restore();

    renderMinimap();
}

function drawPlayer() {
    ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
}

function drawMonster(m) {
    ctx.fillStyle = m.color; ctx.beginPath(); ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2); ctx.fill();
    const hpW = Math.max(44, m.radius * 2.2);
    ctx.fillStyle = 'rgba(15,23,42,0.8)'; ctx.fillRect(m.x - hpW / 2, m.y - m.radius - 12, hpW, 5);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(m.x - hpW / 2, m.y - m.radius - 12, hpW * Math.max(0, m.hp / m.maxHp), 5);
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`Lv.${m.lv} ${m.name}`, m.x, m.y - m.radius - 16);
}

function drawPet() {
    ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.beginPath(); ctx.arc(petEntity.x, petEntity.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f472b6'; ctx.stroke();
}

function renderMinimap() {
    miniCtx.clearRect(0, 0, miniCanvas.width, miniCanvas.height);
    Object.values(ZONES).forEach(z => {
        miniCtx.fillStyle = z.bg;
        miniCtx.fillRect((z.xMin / WORLD_W) * miniCanvas.width, (z.yMin / WORLD_H) * miniCanvas.height, ((z.xMax - z.xMin) / WORLD_W) * miniCanvas.width, ((z.yMax - z.yMin) / WORLD_H) * miniCanvas.height);
    });
    miniCtx.fillStyle = '#38bdf8'; miniCtx.beginPath();
    miniCtx.arc((player.x / WORLD_W) * miniCanvas.width, (player.y / WORLD_H) * miniCanvas.height, 3.5, 0, Math.PI * 2); miniCtx.fill();
}
