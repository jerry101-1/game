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
    
    monsters = [];
    maintainMonsters();
    
    closeAllModals();
    showToast('已離開無盡地城', 'text-slate-300');
}

function spawnDungeonFloor() {
    if (!dungeonState) return;
    
    const zone = ZONES.void_abyss;
    player.x = zone.spawnX;
    player.y = zone.spawnY;
    currentZone = zone;
    monsters = [];
    
    const floor = dungeonState.floor;
    const floorMult = Math.pow(1.5, floor - 1);
    const isBossFloor = floor % 10 === 0;
    
    // 生成小怪
    const mobCount = isBossFloor ? 5 : 12; 
    for (let i = 0; i < mobCount; i++) {
        const template = MONSTER_DB['void_stalker'];
        const mx = player.x + (Math.random() - 0.5) * 800;
        const my = player.y + (Math.random() - 0.5) * 800;
        
        monsters.push({
            uid: 'm_dungeon_' + Math.random().toString(36).slice(2, 10), 
            typeKey: 'void_stalker', 
            name: `深淵魔物 (第${floor}層)`, 
            boss: false,
            color: '#a855f7', 
            radius: 26, 
            speed: 102, 
            x: mx, y: my, dead: false, hitFlash: 0, attackTimer: 0,
            lv: state.lv + floor * 5,
            maxHp: Math.floor(template.hp * floorMult), hp: Math.floor(template.hp * floorMult),
            atk: Math.floor(template.atk * floorMult), def: Math.floor(template.def * floorMult),
            exp: Math.floor(template.exp * floorMult * 2), gold: Math.floor(template.gold * floorMult * 2),
            render: function(ctx) { /* 防止報錯，交由 main.js 統一處理或複製 main.js 的 render */ }
        });
    }

    // 生成首領
    if (isBossFloor) {
        const bossTpl = MONSTER_DB['abyss_destroyer'];
        monsters.push({
            uid: 'boss_dungeon_' + Date.now(), typeKey: 'abyss_destroyer', name: `【地城首領】毀滅領主 (第${floor}層)`, boss: true,
            color: '#7e22ce', radius: 50, speed: 82, x: player.x, y: player.y - 400, dead: false, hitFlash: 0, attackTimer: 0,
            lv: state.lv + floor * 5,
            maxHp: Math.floor(bossTpl.hp * floorMult * 3), hp: Math.floor(bossTpl.hp * floorMult * 3),
            atk: Math.floor(bossTpl.atk * floorMult * 1.5), def: Math.floor(bossTpl.def * floorMult * 1.5),
            exp: Math.floor(bossTpl.exp * floorMult * 5), gold: Math.floor(bossTpl.gold * floorMult * 5),
            render: function(ctx) { /* 同上 */ }
        });
        showToast(`⚠️ 第 ${floor} 層首領出現！`, 'text-rose-400');
    } else {
        showToast(`進入無盡地城第 ${floor} 層`, 'text-purple-300');
    }
}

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
