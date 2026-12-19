// 記錄進入地城前的座標
let preDungeonPos = { x: 600, y: 600 };

function renderDungeon() {
    document.getElementById('dungeon-max').textContent = dungeonState?.maxFloor || 1;
    document.getElementById('dungeon-current').textContent = dungeonState?.floor || 1;
}

function enterDungeon() {
    if (!dungeonState) dungeonState = { floor: 1, maxFloor: 1, inDungeon: false };
    
    if (!dungeonState.inDungeon) {
        preDungeonPos = { x: player.x, y: player.y };
        dungeonState.inDungeon = true;
        dungeonState.floor = 1;
    }
    closeAllModals();
    spawnDungeonFloor();
}

function resetDungeon() {
    if (!dungeonState) return;
    dungeonState.inDungeon = false;
    dungeonState.floor = 1;
    
    player.x = preDungeonPos.x;
    player.y = preDungeonPos.y;
    currentZone = getZoneAt(player.x, player.y);
    
    monsters.length = 0;
    maintainMonsters();
    
    closeAllModals();
    showToast('已離開無盡地城', 'text-slate-300');
}

// 🚨 地城怪物專用繪製函數（確保有本體、眼睛、血條與首領金框）
function drawDungeonMonster(ctx, m) {
    if (m.dead) return;
    ctx.save();
    // 陰影
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y + m.radius * 0.85, m.radius * 0.85, m.radius * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // 首領光環
    if (m.boss) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius + 7 + Math.sin(Date.now() / 200) * 2, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 本體
    ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : m.color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = m.boss ? 3 : 2;
    ctx.strokeStyle = m.boss ? '#fde047' : 'rgba(15, 23, 42, 0.75)';
    ctx.stroke();

    // 眼睛
    ctx.fillStyle = '#0f172a';
    const eyeOffset = m.radius * 0.32;
    ctx.beginPath();
    ctx.arc(m.x - eyeOffset, m.y - m.radius * 0.15, m.radius * 0.13, 0, Math.PI * 2);
    ctx.arc(m.x + eyeOffset, m.y - m.radius * 0.15, m.radius * 0.13, 0, Math.PI * 2);
    ctx.fill();

    // 血條
    const barW = Math.max(44, m.radius * 2.2), barH = 5;
    const barX = m.x - barW / 2, barY = m.y - m.radius - 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = m.boss ? '#f59e0b' : '#ef4444';
    ctx.fillRect(barX, barY, barW * Math.max(0, m.hp / m.maxHp), barH);

    // 名稱與等級
    ctx.fillStyle = m.boss ? '#fde047' : '#e2e8f0';
    ctx.font = `${m.boss ? 'bold 12px' : '11px'} "Noto Sans TC"`;
    ctx.textAlign = 'center';
    ctx.fillText(`Lv.${m.lv} ${m.name}`, m.x, barY - 4);
    ctx.restore();
}

// 生成地城怪物
function spawnDungeonFloor() {
    if (!dungeonState) return;
    
    const zone = ZONES.void_abyss;
    player.x = zone.spawnX;
    player.y = zone.spawnY;
    currentZone = zone;
    player.targetX = null;
    player.targetY = null;
    monsters.length = 0;
    
    const floor = dungeonState.floor;
    const floorMult = Math.pow(1.5, floor - 1);
    const isBossFloor = floor % 10 === 0;
    
    // 生成小怪（限制在 void_abyss 區域內，且散開在玩家周圍）
    const mobCount = isBossFloor ? 5 : 12; 
    for (let i = 0; i < mobCount; i++) {
        const template = MONSTER_DB['void_stalker'];
        const angle = (Math.PI * 2 / mobCount) * i + Math.random() * 0.5;
        const dist = 180 + Math.random() * 220;
        const mx = Math.max(zone.xMin + 80, Math.min(zone.xMax - 80, player.x + Math.cos(angle) * dist));
        const my = Math.max(zone.yMin + 80, Math.min(zone.yMax - 80, player.y + Math.sin(angle) * dist));
        
        const mob = {
            uid: 'm_dungeon_' + Math.random().toString(36).slice(2, 10), 
            typeKey: 'void_stalker', 
            name: `深淵魔物 (第${floor}層)`, 
            boss: false,
            color: '#a855f7', 
            radius: 26, 
            speed: 102, 
            x: mx, 
            y: my, 
            dead: false, 
            hitFlash: 0, 
            attackTimer: 0,
            lv: state.lv + floor * 5,
            maxHp: Math.floor(template.hp * floorMult), 
            hp: Math.floor(template.hp * floorMult),
            atk: Math.floor(template.atk * floorMult), 
            def: Math.floor(template.def * floorMult),
            exp: Math.floor(template.exp * floorMult * 2), 
            gold: Math.floor(template.gold * floorMult * 2)
        };
        mob.render = (ctx) => drawDungeonMonster(ctx, mob);
        monsters.push(mob);
    }

    // 生成首領（每 10 層）
    if (isBossFloor) {
        const bossTpl = MONSTER_DB['abyss_destroyer'];
        const bx = Math.max(zone.xMin + 100, Math.min(zone.xMax - 100, player.x));
        const by = Math.max(zone.yMin + 100, Math.min(zone.yMax - 100, player.y - 260));
        const boss = {
            uid: 'boss_dungeon_' + Date.now(), 
            typeKey: 'abyss_destroyer', 
            name: `【地城首領】毀滅領主 (第${floor}層)`, 
            boss: true,
            color: '#7e22ce', 
            radius: 50, 
            speed: 82, 
            x: bx, 
            y: by, 
            dead: false, 
            hitFlash: 0, 
            attackTimer: 0,
            lv: state.lv + floor * 5,
            maxHp: Math.floor(bossTpl.hp * floorMult * 3), 
            hp: Math.floor(bossTpl.hp * floorMult * 3),
            atk: Math.floor(bossTpl.atk * floorMult * 1.5), 
            def: Math.floor(bossTpl.def * floorMult * 1.5),
            exp: Math.floor(bossTpl.exp * floorMult * 5), 
            gold: Math.floor(bossTpl.gold * floorMult * 5)
        };
        boss.render = (ctx) => drawDungeonMonster(ctx, boss);
        monsters.push(boss);
        showToast(`⚠️ 第 ${floor} 層首領出現！`, 'text-rose-400');
    } else {
        showToast(`進入無盡地城第 ${floor} 層`, 'text-purple-300');
    }
}

// 地城通關檢測
function updateDungeon(dt) {
    if (dungeonState && dungeonState.inDungeon) {
        if (monsters.length === 0) {
            dungeonState.floor++;
            if (dungeonState.floor > dungeonState.maxFloor) dungeonState.maxFloor = dungeonState.floor;
            
            const reward = 10 + dungeonState.floor * 2;
            state.crystals += reward;
            sfx.playRebirth();
            showToast(`🎉 通關！獲得 ${reward} 靈魂水晶`, 'text-amber-300');
            
            setTimeout(() => {
                if (dungeonState && dungeonState.inDungeon) spawnDungeonFloor();
            }, 1500);
        }
    }
}
