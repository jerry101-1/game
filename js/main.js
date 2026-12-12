// ================= 輸入控制與監聽 =================
const keys = {};

function clearMovementKeys() { 
    Object.keys(keys).forEach(k => { keys[k] = false; }); 
}

// 判斷當前是否阻擋鍵盤輸入 (例如彈窗打開時)
function gameInputBlocked() {
    const backdrop = document.getElementById('modal-backdrop');
    const active = document.activeElement;
    const typing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
    return (backdrop && !backdrop.classList.contains('hidden')) || typing;
}

window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (gameInputBlocked()) { clearMovementKeys(); return; }
    
    keys[k] = true;
    if (e.code === 'Space') { 
        e.preventDefault(); 
        if (!e.repeat) playerBasicAttack(); 
    }
    else if (!e.repeat && k === '1') castSkill('whirlwind');
    else if (!e.repeat && k === '2') castSkill('fireball');
    else if (!e.repeat && k === '3') castSkill('heal_light');
    else if (!e.repeat && k === '4') castSkill('wind_step');
    else if (!e.repeat && k === 'f') triggerInteraction();
    else if (!e.repeat && k === 'escape') closeAllModals();
});

window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
window.addEventListener('blur', clearMovementKeys);

// 點擊畫布移動
canvas.addEventListener('pointerdown', e => {
    sfx.init();
    if (gameInputBlocked()) return;
    
    const rect = canvas.getBoundingClientRect(), clickX = e.clientX - rect.left, clickY = e.clientY - rect.top;
    const camX = Math.max(0, Math.min(WORLD_W - width, player.x - width / 2)), camY = Math.max(0, Math.min(WORLD_H - height, player.y - height / 2));
    player.targetX = Math.max(20, Math.min(WORLD_W - 20, clickX + camX));
    player.targetY = Math.max(20, Math.min(WORLD_H - 20, clickY + camY));
});

// 點擊小地圖移動
miniCanvas.addEventListener('pointerdown', e => {
    if (gameInputBlocked()) return;
    const rect = miniCanvas.getBoundingClientRect(), rx = (e.clientX - rect.left) / rect.width, ry = (e.clientY - rect.top) / rect.height;
    player.targetX = Math.max(20, Math.min(WORLD_W - 20, rx * WORLD_W));
    player.targetY = Math.max(20, Math.min(WORLD_H - 20, ry * WORLD_H));
});

// ================= 村莊互動邏輯 =================
let nearbyVillageAction = null;
function checkVillageProximity() {
    const promptEl = document.getElementById('interact-prompt'), textEl = document.getElementById('interact-text');
    let found = null;
    for (const obj of VILLAGE_OBJECTS) { 
        if (Math.hypot(player.x - obj.x, player.y - obj.y) <= obj.radius + 32) { found = obj; break; } 
    }
    if (found) { 
        nearbyVillageAction = found.action; 
        textEl.textContent = `按 F 或點擊與【${found.name}】互動`; 
        promptEl.classList.remove('hidden'); 
    } else { 
        nearbyVillageAction = null; 
        promptEl.classList.add('hidden'); 
    }
}

function triggerInteraction() {
    if (!nearbyVillageAction) return;
    if (nearbyVillageAction === 'heal') { 
        recalcPlayerStats(true); 
        sfx.playHeal(); 
        spawnParticles(player.x, player.y, '#38bdf8', 25); 
        showToast('⛲ 生命治療泉水已為你補滿生命與魔力！', 'text-sky-300'); 
    }
    else if (nearbyVillageAction === 'rebirth') openModal('modal-rebirth');
    else if (nearbyVillageAction === 'shop') openModal('modal-shop');
    else if (nearbyVillageAction === 'pets') openModal('modal-pets');
}

// ================= 怪物生成邏輯 =================
let spawnTimer = 0;
function maintainMonsters() {
    monsters = monsters.filter(m => !m.dead);
    for (const zone of Object.values(ZONES)) {
        if (!zone.monsterTypes || zone.monsterTypes.length === 0) continue;
        const zoneMonsters = monsters.filter(m => m.x >= zone.xMin && m.x < zone.xMax && m.y >= zone.yMin && m.y < zone.yMax);
        
        // 每個區域維持 12 隻怪
        if (zoneMonsters.length < 12) {
            const hasBoss = zoneMonsters.some(m => m.boss);
            const normalTypes = zone.monsterTypes.filter(k => !MONSTER_DB[k].boss);
            const bossTypes = zone.monsterTypes.filter(k => MONSTER_DB[k].boss);
            const pickType = (!hasBoss && bossTypes.length > 0 && Math.random() < 0.25) ? bossTypes[0] : normalTypes[Math.floor(Math.random() * normalTypes.length)];
            
            for (let attempt = 0; attempt < 5; attempt++) {
                const sx = zone.xMin + 90 + Math.random() * (zone.xMax - zone.xMin - 180);
                const sy = zone.yMin + 90 + Math.random() * (zone.yMax - zone.yMin - 180);
                const crowded = monsters.some(other => Math.hypot(other.x - sx, other.y - sy) < 65);
                if (!crowded) { 
                    // 需要 Monster 類別，但因為我們拆檔了，這裡用簡單的物件模擬原本的類別
                    const template = MONSTER_DB[pickType];
                    const bonusLv = Math.min(state.rebirthCount * 5, 60);
                    const effectiveLv = template.lv + bonusLv;
                    const lvRatio = effectiveLv / Math.max(1, template.lv);
                    const scale = Math.pow(lvRatio, 1.15) * (1 + state.rebirthCount * 0.25);
                    
                    monsters.push({
                        uid: 'm_' + Math.random().toString(36).slice(2, 10), 
                        typeKey: pickType, name: template.name, boss: template.boss,
                        color: template.color, radius: template.radius, speed: template.speed, x: sx, y: sy,
                        dead: false, hitFlash: 0, attackTimer: 0,
                        lv: effectiveLv, maxHp: Math.floor(template.hp * scale), hp: Math.floor(template.hp * scale),
                        atk: Math.floor(template.atk * scale), def: Math.floor(template.def * scale),
                        exp: Math.floor(template.exp * scale), gold: Math.floor(template.gold * scale),
                        // 給怪物加上繪製方法
                        render: function(ctx) {
                            if (this.dead) return;
                            ctx.save();
                            ctx.fillStyle = 'rgba(0,0,0,0.35)'; 
                            ctx.beginPath(); 
                            ctx.ellipse(this.x, this.y + this.radius * 0.85, this.radius * 0.85, this.radius * 0.35, 0, 0, Math.PI * 2); 
                            ctx.fill();
                            ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : this.color; 
                            ctx.beginPath(); 
                            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); 
                            ctx.fill();
                            ctx.lineWidth = this.boss ? 3 : 2; 
                            ctx.strokeStyle = this.boss ? '#fde047' : 'rgba(15, 23, 42, 0.7)'; 
                            ctx.stroke();
                            ctx.fillStyle = '#0f172a'; 
                            const eyeOffset = this.radius * 0.32;
                            ctx.beginPath(); 
                            ctx.arc(this.x - eyeOffset, this.y - this.radius * 0.15, this.radius * 0.13, 0, Math.PI * 2); 
                            ctx.arc(this.x + eyeOffset, this.y - this.radius * 0.15, this.radius * 0.13, 0, Math.PI * 2); 
                            ctx.fill();
                            const barW = Math.max(44, this.radius * 2.2), barH = 5, barX = this.x - barW / 2, barY = this.y - this.radius - 12;
                            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; 
                            ctx.fillRect(barX, barY, barW, barH);
                            ctx.fillStyle = this.boss ? '#f59e0b' : '#ef4444'; 
                            ctx.fillRect(barX, barY, barW * Math.max(0, this.hp / this.maxHp), barH);
                            ctx.fillStyle = this.boss ? '#fde047' : '#e2e8f0'; 
                            ctx.font = `${this.boss ? 'bold 12px' : '11px'} "Noto Sans TC"`; 
                            ctx.textAlign = 'center';
                            ctx.fillText(`Lv.${this.lv} ${this.name}`, this.x, barY - 4);
                            ctx.restore();
                        }
                    }); 
                    break; 
                }
            }
        }
    }
}

// ================= 核心更新迴圈 =================
function update(dt) {
    player.justRespawned = false;
    currentZone = getZoneAt(player.x, player.y);
    
    // 基礎冷卻回復
    if (player.attackTimer > 0) player.attackTimer -= dt;
    if (player.swingAnim > 0) player.swingAnim -= dt;
    if (player.levelUpBeamTimer > 0) player.levelUpBeamTimer -= dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 25);
    if (player.windStepTimer > 0) { player.windStepTimer -= dt; if (player.windStepTimer <= 0) recalcPlayerStats(false); }
    for (const k of Object.keys(player.skillCooldowns)) if (player.skillCooldowns[k] > 0) player.skillCooldowns[k] = Math.max(0, player.skillCooldowns[k] - dt);
    
    // 魔力與村莊回血
    const mpRegen = (3 + state.stats.int * 0.6) * (1 + (state.skills.passive_wisdom || 0) * 0.08);
    player.mp = Math.min(player.maxMp, player.mp + mpRegen * dt);
    if (currentZone.id === 'village') player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.15 * dt);

    // 玩家移動 (WASD)
    let moveX = 0, moveY = 0;
    if (keys['w'] || keys['arrowup']) moveY -= 1; 
    if (keys['s'] || keys['arrowdown']) moveY += 1;
    if (keys['a'] || keys['arrowleft']) moveX -= 1; 
    if (keys['d'] || keys['arrowright']) moveX += 1;

    if (moveX !== 0 || moveY !== 0) {
        player.targetX = null; player.targetY = null;
        const len = Math.hypot(moveX, moveY); moveX /= len; moveY /= len;
        const nextX = player.x + moveX * player.speed * dt, nextY = player.y + moveY * player.speed * dt;
        if (canEnter(nextX, nextY)) { player.x = nextX; player.y = nextY; }
        else { // 碰到空氣牆滑行
            if (canEnter(nextX, player.y)) player.x = nextX;
            if (canEnter(player.x, nextY)) player.y = nextY;
        }
        player.facing = Math.atan2(moveY, moveX);
    } else if (player.autoBattle) {
        // 自動戰鬥 AI
        const nearest = findNearestMonster(AUTO_BATTLE_RANGE, true, true);
        if (nearest) {
            const dx = nearest.x - player.x, dy = nearest.y - player.y, dist = Math.hypot(dx, dy);
            player.facing = Math.atan2(dy, dx);
            if (dist - nearest.radius > ATTACK_RANGE * 0.85 && dist > 0) {
                const step = Math.min(player.speed * dt, Math.max(0, dist - ATTACK_RANGE * 0.75));
                const zone = currentZone;
                const nextX = Math.max(zone.xMin + player.radius, Math.min(zone.xMax - player.radius, player.x + (dx / dist) * step));
                const nextY = Math.max(zone.yMin + player.radius, Math.min(zone.yMax - player.radius, player.y + (dy / dist) * step));
                if (canEnter(nextX, nextY)) { player.x = nextX; player.y = nextY; }
            } else { 
                playerBasicAttack(); 
                tryAutoCastSkills(); 
            }
        }
    } else if (player.targetX !== null && player.targetY !== null) {
        // 滑鼠尋路
        const dx = player.targetX - player.x, dy = player.targetY - player.y, dist = Math.hypot(dx, dy);
        if (dist > 8) {
            const nextX = player.x + (dx / dist) * player.speed * dt, nextY = player.y + (dy / dist) * player.speed * dt;
            if (canEnter(nextX, nextY)) { player.x = nextX; player.y = nextY; player.facing = Math.atan2(dy, dx); }
            else { player.targetX = null; player.targetY = null; } // 撞牆停止尋路
        } else { player.targetX = null; player.targetY = null; }
    }

    // 手動靠近自動物攻
    if (!player.autoBattle && findNearestMonster(ATTACK_RANGE)) { 
        playerBasicAttack(); 
        tryAutoCastSkills(); 
    }
    
    // 邊界限制
    player.x = Math.max(24, Math.min(WORLD_W - 24, player.x)); 
    player.y = Math.max(24, Math.min(WORLD_H - 24, player.y));

    // 寵物跟隨與攻擊
    const activePet = state.pets.find(p => p.uid === state.activePetUid);
    if (activePet) {
        const pInfo = PET_TYPES.find(t => t.id === activePet.typeId);
        const followX = player.x - Math.cos(player.facing) * 38, followY = player.y - Math.sin(player.facing) * 38;
        petEntity.x += (followX - petEntity.x) * Math.min(1, dt * 6); 
        petEntity.y += (followY - petEntity.y) * Math.min(1, dt * 6);
        petEntity.attackTimer -= dt; petEntity.healTimer -= dt;
        
        if (pInfo && pInfo.atkRatio > 0 && petEntity.attackTimer <= 0) {
            const target = findNearestMonster(280);
            if (target) {
                petEntity.attackTimer = 1.25; 
                const ang = Math.atan2(target.y - petEntity.y, target.x - petEntity.x);
                projectiles.push({ x: petEntity.x, y: petEntity.y, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420, dmg: Math.max(1, Math.floor(player.atk * pInfo.atkRatio)), target: target, life: 1.0, color: pInfo.color });
            }
        }
        if (pInfo && pInfo.healRatio > 0 && petEntity.healTimer <= 0 && player.hp < player.maxHp * 0.85) {
            petEntity.healTimer = 5.0; 
            const healAmt = Math.max(5, Math.floor(player.maxHp * pInfo.healRatio));
            player.hp = Math.min(player.maxHp, player.hp + healAmt); 
            spawnFloatingText(player.x, player.y - 28, `+${healAmt}`, '#34d399', 14);
        }
    }

    // 怪物生成與更新
    spawnTimer += dt;
    if (spawnTimer >= 1.0) { 
        spawnTimer = 0; 
        if (!dungeonState.inDungeon) maintainMonsters(); // 如果在地城就不野外生怪
    }
    
    for (const m of monsters) {
        if (m.dead) continue;
        if (m.hitFlash > 0) m.hitFlash -= dt;
        if (m.attackTimer > 0) m.attackTimer -= dt;
        if (player.justRespawned) continue;
        
        const playerZone = getZoneAt(player.x, player.y);
        if (playerZone.id === 'village' || playerZone.id !== getZoneAt(m.x, m.y).id) continue;
        
        const dx = player.x - m.x, dy = player.y - m.y, dist = Math.hypot(dx, dy);
        const aggroRange = m.boss ? 420 : 300, attackReach = m.radius + player.radius + 14;
        
        if (dist < aggroRange && dist > attackReach) {
            const step = Math.min(m.speed * dt, Math.max(0, dist - attackReach));
            m.x += (dx / dist) * step; 
            m.y += (dy / dist) * step;
        } else if (dist <= attackReach && m.attackTimer <= 0) {
            m.attackTimer = 1.1;
            const reduce = player.def / (player.def + m.atk * 2 + 50);
            const dmg = Math.max(1, Math.floor(m.atk * (1 - reduce)));
            player.hp = Math.max(0, player.hp - dmg);
            spawnFloatingText(player.x, player.y - 24, `-${dmg}`, '#f43f5e', 16);
            triggerScreenShake(m.boss ? 7 : 3);
            if (player.hp <= 0) { handlePlayerDeath(); break; }
        }
    }
    
    // 清理死亡怪物
    for (let i = monsters.length - 1; i >= 0; i--) if (monsters[i].dead) monsters.splice(i, 1);

    // 投射物更新
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i]; p.life -= dt;
        if (p.target && !p.target.dead) {
            const ang = Math.atan2(p.target.y - p.y, p.target.x - p.x), spd = Math.hypot(p.vx, p.vy);
            p.vx = Math.cos(ang) * spd; 
            p.vy = Math.sin(ang) * spd;
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        let hit = false;
        for (const m of monsters) {
            if (!m.dead && Math.hypot(m.x - p.x, m.y - p.y) <= m.radius + 12) {
                const isCrit = Math.random() < player.crit; 
                dealDamageToMonster(m, p.dmg * (isCrit ? 1.6 : 1), isCrit, p.color, 18); 
                hit = true; break;
            }
        }
        if (hit || p.life <= 0) projectiles.splice(i, 1);
    }

    // 地面掉落物 (磁吸與拾取)
    for (let i = groundItems.length - 1; i >= 0; i--) {
        const g = groundItems[i]; g.life -= dt;
        const dx = player.x - g.x, dy = player.y - g.y, dist = Math.hypot(dx, dy);
        if (player.autoLoot && activePet && dist < MAGNET_RANGE && dist > 10) { 
            g.x += (dx / dist) * 320 * dt; 
            g.y += (dy / dist) * 320 * dt; 
        }
        if (dist <= player.radius + 20 && state.bag.length < 30) {
            state.bag.push(g.item); sfx.playLoot(); showToast(`獲得裝備：【${g.item.name}】`, 'text-amber-300'); groundItems.splice(i, 1); continue;
        }
        if (g.life <= 0) groundItems.splice(i, 1);
    }

    // 粒子與文字特效更新
    for (let i = particles.length - 1; i >= 0; i--) { 
        const pt = particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; 
        if (pt.life <= 0) particles.splice(i, 1); 
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) { 
        const ft = floatingTexts[i]; ft.y -= 32 * dt; ft.life -= dt; 
        if (ft.life <= 0) floatingTexts.splice(i, 1); 
    }

    // 觸發地城檢測
    updateDungeon(dt);

    // 村莊互動提示檢測
    checkVillageProximity();
}

// ================= 主迴圈與啟動 =================
let lastTime = 0, hudTimer = 0;

function gameLoop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    
    // 更新與渲染
    if (dt > 0) update(dt);
    render();
    
    // UI 節流更新 (每 0.15 秒更新一次 UI 就好，避免卡頓)
    hudTimer += dt;
    if (hudTimer >= HUD_UPDATE_INTERVAL) { 
        hudTimer = 0; 
        updateHUD(); 
    }
    
    requestAnimationFrame(gameLoop);
}

window.onload = function () {
    // 1. 初始化畫布
    resizeCanvas();
    
    // 2. 讀取存檔 (這會將 state, dailyState, achState 等數據載入)
    loadGame();
    
    // 3. 初始化 UI 狀態
    initSkillHotbar();
    updateAutoBattleUI();
    player.autoSkill = false; updateAutoSkillUI();
    player.autoLoot = false; updateAutoLootUI();
    
    // 4. 生成初始怪物
    if (!dungeonState.inDungeon) maintainMonsters();
    
    // 5. 設定自動存檔 (每 30 秒)
    setInterval(() => saveGame(false), 30000);
    
    // 6. 開始遊戲迴圈
    lastTime = performance.now(); 
    requestAnimationFrame(gameLoop);
    
    // 提示玩家
    showToast('歡迎來到《幻境傳說 v3.3》！', 'text-amber-300');
    updateHUD();
};
