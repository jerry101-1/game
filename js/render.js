// ================= 畫布與渲染核心 =================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimapCanvas');
const miniCtx = miniCanvas.getContext('2d');

let width = window.innerWidth;
let height = window.innerHeight;

// 處理視窗縮放與高 DPI 螢幕
function resizeCanvas() {
    width = window.innerWidth; 
    height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr; 
    canvas.height = height * dpr;
    canvas.style.width = width + 'px'; 
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

// 只繪製視口內看得到的背景與網格 (大幅節省效能)
function drawVisibleWorldBackground(camX, camY) {
    const viewRight = camX + width, viewBottom = camY + height;
    for (const zone of Object.values(ZONES)) {
        if (zone.xMax < camX || zone.xMin > viewRight || zone.yMax < camY || zone.yMin > viewBottom) continue;
        
        // 區域底色
        ctx.fillStyle = zone.bg;
        ctx.fillRect(zone.xMin, zone.yMin, zone.xMax - zone.xMin, zone.yMax - zone.yMin);
        
        // 繪製網格
        ctx.strokeStyle = zone.grid; 
        ctx.lineWidth = 1;
        ctx.beginPath();
        const firstX = Math.max(zone.xMin, Math.ceil(Math.max(zone.xMin, camX) / 80) * 80);
        const lastX = Math.min(zone.xMax, viewRight);
        for (let x = firstX; x <= lastX; x += 80) { 
            ctx.moveTo(x, Math.max(zone.yMin, camY)); 
            ctx.lineTo(x, Math.min(zone.yMax, viewBottom)); 
        }
        const firstY = Math.max(zone.yMin, Math.ceil(Math.max(zone.yMin, camY) / 80) * 80);
        const lastY = Math.min(zone.yMax, viewBottom);
        for (let y = firstY; y <= lastY; y += 80) { 
            ctx.moveTo(Math.max(zone.xMin, camX), y); 
            ctx.lineTo(Math.min(zone.xMax, viewRight), y); 
        }
        ctx.stroke();
        
        // 區域浮水印文字
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'; 
        ctx.font = 'bold 40px "Noto Sans TC"'; 
        ctx.textAlign = 'center';
        ctx.fillText(`${zone.name} (${zone.lvRange})`, (zone.xMin + zone.xMax) / 2, (zone.yMin + zone.yMax) / 2);
    }
}

// 繪製玩家
function renderPlayer(ctx) {
    // 升級金色光柱特效
    if (player.levelUpBeamTimer > 0) {
        const alpha = Math.min(0.6, player.levelUpBeamTimer * 0.5);
        const grad = ctx.createLinearGradient(player.x, player.y - 180, player.x, player.y + 20);
        grad.addColorStop(0, 'rgba(253, 224, 71, 0)'); 
        grad.addColorStop(1, `rgba(253, 224, 71, ${alpha})`);
        ctx.fillStyle = grad; 
        ctx.fillRect(player.x - 28, player.y - 180, 56, 200);
    }
    
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; 
    ctx.beginPath(); 
    ctx.ellipse(player.x, player.y + 15, 16, 7, 0, 0, Math.PI * 2); 
    ctx.fill();

    // 靈魂外觀光環
    const soulAura = SOUL_COSMETICS.find(c => c.id === state.activeSoulCosmetic);
    if (soulAura) { 
        ctx.save(); 
        ctx.globalAlpha = 0.72; 
        ctx.strokeStyle = soulAura.color; 
        ctx.lineWidth = 3; 
        ctx.shadowColor = soulAura.color; 
        ctx.shadowBlur = 16; 
        ctx.beginPath(); 
        ctx.arc(player.x, player.y, player.radius + 9 + Math.sin(Date.now() / 260) * 2, 0, Math.PI * 2); 
        ctx.stroke(); 
        ctx.restore(); 
    }

    // 揮砍特效弧線
    if (player.swingAnim > 0) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)'; 
        ctx.lineWidth = 6; 
        ctx.beginPath();
        ctx.arc(player.x, player.y, 48, player.facing - 0.9, player.facing + 0.9); 
        ctx.stroke();
    }
    
    // 角色本體
    ctx.fillStyle = player.windStepTimer > 0 ? '#38bdf8' : '#3b82f6'; 
    ctx.beginPath(); 
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2); 
    ctx.fill();
    ctx.lineWidth = 3; 
    ctx.strokeStyle = '#ffffff'; 
    ctx.stroke();
    
    // 武器方向指示
    ctx.strokeStyle = '#fbbf24'; 
    ctx.lineWidth = 4; 
    ctx.beginPath();
    ctx.moveTo(player.x + Math.cos(player.facing) * 14, player.y + Math.sin(player.facing) * 14);
    ctx.lineTo(player.x + Math.cos(player.facing) * 30, player.y + Math.sin(player.facing) * 30); 
    ctx.stroke();
}

// 繪製寵物 (包含自動拾取的淡黃色虛線)
function renderPetEntity(ctx) {
    const activePet = state.pets.find(p => p.uid === state.activePetUid);
    if (!activePet) return;
    const pInfo = PET_TYPES.find(t => t.id === activePet.typeId);
    if (!pInfo) return;
    
    const bob = Math.sin(performance.now() * 0.006) * 4;
    
    // 🚨 自動拾取範圍：淡黃色虛線
    if (player.autoLoot) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]); // 虛線效果
        ctx.beginPath();
        ctx.arc(player.x, player.y, MAGNET_RANGE, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    
    // 寵物本體
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'; 
    ctx.beginPath(); 
    ctx.arc(petEntity.x, petEntity.y + bob, 14, 0, Math.PI * 2); 
    ctx.fill();
    ctx.strokeStyle = pInfo.color; 
    ctx.lineWidth = 2; 
    ctx.stroke();
    
    ctx.font = '16px sans-serif'; 
    ctx.textAlign = 'center'; 
    ctx.textBaseline = 'middle';
    ctx.fillText(pInfo.icon, petEntity.x, petEntity.y + bob);
    ctx.textBaseline = 'alphabetic'; // 重置基線避免影響傷害數字
}

// 主渲染函數
function render() {
    ctx.save();
    
    // 計算相機位置 (鎖定邊界與震動偏移)
    let camX = Math.max(0, Math.min(WORLD_W - width, player.x - width / 2));
    let camY = Math.max(0, Math.min(WORLD_H - height, player.y - height / 2));
    if (screenShake > 0) { 
        camX += (Math.random() - 0.5) * screenShake * 2; 
        camY += (Math.random() - 0.5) * screenShake * 2; 
    }
    
    // 清空背景
    ctx.fillStyle = '#0f172a'; 
    ctx.fillRect(0, 0, width, height);
    
    // 移動畫布到相機中心
    ctx.translate(-camX, -camY);
    
    // 1. 繪製視口背景
    drawVisibleWorldBackground(camX, camY);

    // 2. 繪製村莊建築
    for (const obj of VILLAGE_OBJECTS) {
        if (obj.x < camX - 100 || obj.x > camX + width + 100 || obj.y < camY - 100 || obj.y > camY + height + 100) continue;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'; 
        ctx.beginPath(); 
        ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2); 
        ctx.fill();
        ctx.strokeStyle = obj.color; 
        ctx.lineWidth = 3; 
        ctx.stroke();
        ctx.font = '26px sans-serif'; 
        ctx.textAlign = 'center'; 
        ctx.textBaseline = 'middle';
        ctx.fillText(obj.icon, obj.x, obj.y); 
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#f8fafc'; 
        ctx.font = 'bold 12px "Noto Sans TC"'; 
        ctx.fillText(obj.name, obj.x, obj.y + obj.radius + 16);
    }

    // 3. 繪製尋路點
    if (player.targetX !== null && player.targetY !== null) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; 
        ctx.lineWidth = 2; 
        ctx.beginPath(); 
        ctx.arc(player.targetX, player.targetY, 10, 0, Math.PI * 2); 
        ctx.stroke();
    }

    // 4. 繪製地面掉落物
    for (const g of groundItems) {
        if (g.x < camX - 50 || g.x > camX + width + 50 || g.y < camY - 50 || g.y > camY + height + 50) continue;
        const rColor = g.item.rarity === 'legendary' ? '#fbbf24' : (g.item.rarity === 'epic' ? '#c084fc' : (g.item.rarity === 'rare' ? '#38bdf8' : '#e2e8f0'));
        ctx.fillStyle = rColor; 
        ctx.beginPath(); 
        ctx.arc(g.x, g.y, 8, 0, Math.PI * 2); 
        ctx.fill();
        ctx.font = 'bold 11px "Noto Sans TC"'; 
        ctx.textAlign = 'center'; 
        ctx.fillText(g.item.name, g.x, g.y - 12);
    }

    // 5. Y 軸景深排序繪製 (玩家、寵物、怪物)
    const renderList = [
        { y: player.y, draw: () => renderPlayer(ctx) }, 
        { y: petEntity.y, draw: () => renderPetEntity(ctx) },
        ...monsters.filter(m => !m.dead).map(m => ({ y: m.y, draw: () => m.render(ctx) }))
    ];
    renderList.sort((a, b) => a.y - b.y);
    for (const entry of renderList) entry.draw();

    // 6. 繪製投射物與粒子
    for (const p of projectiles) { 
        ctx.fillStyle = p.color; 
        ctx.beginPath(); 
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); 
        ctx.fill(); 
    }
    
    for (const pt of particles) { 
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); 
        ctx.fillStyle = pt.color; 
        ctx.beginPath(); 
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); 
        ctx.fill(); 
    }
    ctx.globalAlpha = 1;

    // 7. 繪製浮動文字 (傷害、補血等)
    for (const ft of floatingTexts) {
        ctx.globalAlpha = Math.min(1, ft.life * 1.4); 
        ctx.fillStyle = ft.color; 
        ctx.font = `bold ${ft.size}px "Noto Sans TC"`; 
        ctx.textAlign = 'center'; 
        ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1; 
    
    ctx.restore();
    
    // 繪製小地圖
    renderMinimap();
}

// 小地圖渲染
function renderMinimap() {
    const mw = miniCanvas.width, mh = miniCanvas.height; 
    miniCtx.clearRect(0, 0, mw, mh);
    
    // 繪製區域色塊
    for (const z of Object.values(ZONES)) {
        miniCtx.fillStyle = z.bg;
        miniCtx.fillRect((z.xMin / WORLD_W) * mw, (z.yMin / WORLD_H) * mh, ((z.xMax - z.xMin) / WORLD_W) * mw, ((z.yMax - z.yMin) / WORLD_H) * mh);
    }
    
    // 繪製怪物點
    for (const m of monsters) {
        if (m.dead) continue;
        miniCtx.fillStyle = m.boss ? '#fde047' : '#ef4444';
        miniCtx.fillRect((m.x / WORLD_W) * mw - 1.5, (m.y / WORLD_H) * mh - 1.5, m.boss ? 4 : 2.5, m.boss ? 4 : 2.5);
    }
    
    // 繪製玩家點
    miniCtx.fillStyle = '#38bdf8'; 
    miniCtx.beginPath(); 
    miniCtx.arc((player.x / WORLD_W) * mw, (player.y / WORLD_H) * mh, 3.5, 0, Math.PI * 2); 
    miniCtx.fill();
}
