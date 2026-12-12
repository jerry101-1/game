// ================= 無盡地城核心邏輯 =================

// 記錄進入地城前的座標，以便離開時恢復
let preDungeonPos = { x: 600, y: 600 };

// 渲染地城面板 (由 ui.js 呼叫)
function renderDungeon() {
    document.getElementById('dungeon-max').textContent = dungeonState.maxFloor;
    document.getElementById('dungeon-current').textContent = dungeonState.floor;
}

// 進入地城
function enterDungeon() {
    if (!dungeonState.inDungeon) {
        // 記錄當前位置
        preDungeonPos = { x: player.x, y: player.y };
        dungeonState.inDungeon = true;
        dungeonState.floor = 1;
        dungeonState.maxFloor = Math.max(dungeonState.maxFloor, 1);
    }
    closeAllModals();
    spawnDungeonFloor();
}

// 離開並重置地城進度
function resetDungeon() {
    dungeonState.inDungeon = false;
    dungeonState.floor = 1;
    
    // 傳送回原本的位置
    player.x = preDungeonPos.x;
    player.y = preDungeonPos.y;
    currentZone = getZoneAt(player.x, player.y);
    
    // 清空地城怪物並重新生成野外怪物
    monsters = [];
    maintainMonsters();
    
    closeAllModals();
    showToast('已離開無盡地城', 'text-slate-300');
}

// 生成當前層數的怪物 (每 10 層會出首領)
function spawnDungeonFloor() {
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
        });
    }

    // 生成首領
    if (isBossFloor) {
        const bossTpl = MONSTER_DB['abyss_destroyer'];
        monsters.push({
            uid: 'boss_dungeon_' + Date.now(), 
            typeKey: 'abyss_destroyer', 
            name: `【地城首領】毀滅領主 (第${floor}層)`, 
            boss: true,
            color: '#7e22ce', 
            radius: 50, 
            speed: 82, 
            x: player.x, 
            y: player.y - 400, 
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
        });
        showToast(`⚠️ 第 ${floor} 層首領出現！`, 'text-rose-400');
    } else {
        showToast(`進入無盡地城第 ${floor} 層`, 'text-purple-300');
    }
}

// 地城通關檢測 (由 main.js 的主迴圈呼叫)
function updateDungeon(dt) {
    if (dungeonState.inDungeon) {
        // 若地城內沒有任何活著的怪物，判定通關
        if (monsters.length === 0) {
            dungeonState.floor++;
            if (dungeonState.floor > dungeonState.maxFloor) {
                dungeonState.maxFloor = dungeonState.floor;
            }
            
            // 發放水晶獎勵
            const reward = 10 + dungeonState.floor * 2;
            state.crystals += reward;
            sfx.playRebirth();
            showToast(`🎉 通關！獲得 ${reward} 靈魂水晶`, 'text-amber-300');
            
            // 延遲 1.5 秒後生成下一層
            setTimeout(() => {
                if (dungeonState.inDungeon) {
                    spawnDungeonFloor();
                }
            }, 1500);
        }
    }
}
