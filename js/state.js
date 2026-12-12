// ================= 遊戲狀態變數 =================
let state = defaultSaveState();
const player = {
    x: 600, y: 600, radius: 18, hp: 100, maxHp: 100, mp: 50, maxMp: 50, 
    atk: 15, def: 5, crit: 0.05, critDmg: 1.85, lifesteal: 0, speed: 220,
    facing: 0, attackTimer: 0, attackCooldown: 0.55, swingAnim: 0, windStepTimer: 0, levelUpBeamTimer: 0,
    autoBattle: false, autoSkill: false, autoLoot: false, targetX: null, targetY: null, justRespawned: false,
    skillCooldowns: { whirlwind: 0, fireball: 0, heal_light: 0, wind_step: 0 }
};

const petEntity = { x: 565, y: 620, attackTimer: 0, healTimer: 0 };
let currentZone = ZONES.village, monsters = [], projectiles = [], groundItems = [], particles = [], floatingTexts = [], screenShake = 0;

// ================= 輔助函數 =================
function triggerScreenShake(intensity = 5) { screenShake = Math.max(screenShake, intensity); }

function canEnter(x, y) { 
    const zone = getZoneAt(x, y); 
    return state.lv >= (zone.minLv || 1); 
}

function getZoneAt(x, y) {
    for (const z of Object.values(ZONES)) { 
        if (x >= z.xMin && x < z.xMax && y >= z.yMin && y < z.yMax) return z; 
    }
    return ZONES.village;
}

function getExpRequired(lv) { 
    return Math.floor(60 * Math.pow(lv, 1.38)); 
}

// ================= 預設存檔結構 =================
function defaultSaveState() {
    return {
        version: SAVE_VERSION, lastSaveTime: Date.now(), lv: 1, exp: 0, gold: 100, crystals: 0, rebirthCount: 0, statPoints: 0, skillPoints: 1,
        stats: { str: 5, agi: 5, vit: 5, int: 5 },
        skills: { whirlwind: 1, fireball: 0, heal_light: 0, wind_step: 0, passive_might: 0, passive_wisdom: 0 },
        rebirthTalents: { rb_atk: 0, rb_hp: 0, rb_exp: 0, rb_gold: 0, rb_crit_dmg: 0, rb_haste: 0 },
        soulRelics: [], endlessBlessings: { might: 0, vitality: 0, fortune: 0, wisdom: 0 }, soulCosmetics: [], activeSoulCosmetic: null,
        equipped: {
            weapon: { id: 'starter_sword', name: '見習生鐵劍', slot: 'weapon', rarity: 'common', atk: 6, hp: 0, crit: 0, plus: 0, affix: null, setId: null },
            armor: { id: 'starter_cloth', name: '粗布冒險衣', slot: 'armor', rarity: 'common', atk: 0, hp: 35, crit: 0, plus: 0, affix: null, setId: null },
            accessory: null
        },
        bag: [], 
        pets: [{ uid: 'pet_init_1', typeId: 'fire_dragon', lv: 1, exp: 0 }], 
        activePetUid: 'pet_init_1',
        daily: { date: new Date().toDateString(), kills: 0, forges: 0, bosses: 0, claimed: [] },
        ach: { killTotal: 0, maxLv: 1, rebirthTotal: 0, claimed: [] },
        dungeon: { maxFloor: 1 }
    };
}

// ================= 存檔防呆與清理 =================
function clampSaveNumber(value, fallback, min = 0, max = 1000000000) { 
    const n = Number(value); 
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback; 
}

function sanitizeEquipment(item, expectedSlot = null) {
    if (!item || typeof item !== 'object' || !['weapon', 'armor', 'accessory'].includes(item.slot) || !RARITIES[item.rarity]) return null;
    if (expectedSlot && item.slot !== expectedSlot) return null;
    const safeName = String(item.name || '未知裝備').replace(/[<>"'`]/g, '').slice(0, 60) || '未知裝備';
    return {
        id: String(item.id || ('eq_' + Math.random().toString(36).slice(2, 10))).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48),
        name: safeName, slot: item.slot, rarity: item.rarity,
        atk: clampSaveNumber(item.atk, 0, 0, 100000000), 
        hp: clampSaveNumber(item.hp, 0, 0, 100000000),
        crit: clampSaveNumber(item.crit, 0, 0, 0.85), 
        plus: Math.floor(clampSaveNumber(item.plus, 0, 0, 999)),
        affix: item.affix || null, 
        setId: item.setId || null
    };
}

function deepMergeSave(parsed) {
    const def = defaultSaveState();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return def;
    
    const rebirthCount = Math.floor(clampSaveNumber(parsed.rebirthCount, 0, 0, 10000));
    const maxSkillLv = 10 + rebirthCount * 5;
    
    const cleanStats = {}; 
    for (const k of Object.keys(def.stats)) cleanStats[k] = Math.floor(clampSaveNumber(parsed.stats?.[k], def.stats[k], 5, 10000000));
    
    const cleanSkills = {}; 
    for (const k of Object.keys(def.skills)) cleanSkills[k] = Math.floor(clampSaveNumber(parsed.skills?.[k], def.skills[k], 0, maxSkillLv));
    
    const talentCaps = Object.fromEntries(REBIRTH_TALENTS.map(t => [t.id, t.maxLv]));
    const cleanTalents = {}; 
    for (const k of Object.keys(def.rebirthTalents)) cleanTalents[k] = Math.floor(clampSaveNumber(parsed.rebirthTalents?.[k], def.rebirthTalents[k], 0, talentCaps[k] || 0));
    
    const soulRelics = Array.isArray(parsed.soulRelics) ? [...new Set(parsed.soulRelics.filter(id => SOUL_RELICS.some(r => r.id === id)))] : [];
    const endlessBlessings = {}; 
    for (const b of ENDLESS_BLESSINGS) endlessBlessings[b.id] = Math.floor(clampSaveNumber(parsed.endlessBlessings?.[b.id], 0, 0, 1000000000000));
    
    const soulCosmetics = Array.isArray(parsed.soulCosmetics) ? [...new Set(parsed.soulCosmetics.filter(id => SOUL_COSMETICS.some(c => c.id === id)))] : [];
    const activeSoulCosmetic = soulCosmetics.includes(parsed.activeSoulCosmetic) ? parsed.activeSoulCosmetic : null;

    const rawPets = Array.isArray(parsed.pets) ? parsed.pets : def.pets;
    const validPets = rawPets.filter(p => p && p.uid && PET_TYPES.some(t => t.id === p.typeId)).slice(0, MAX_PETS).map(p => ({
        uid: String(p.uid).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48), typeId: p.typeId,
        lv: Math.floor(clampSaveNumber(p.lv, 1, 1, 100000)), exp: clampSaveNumber(p.exp, 0, 0, 1000000000)
    })).filter(p => p.uid);
    
    const equippedSource = parsed.equipped && typeof parsed.equipped === 'object' ? parsed.equipped : {};
    const equipped = {
        weapon: sanitizeEquipment(equippedSource.weapon, 'weapon') || def.equipped.weapon,
        armor: sanitizeEquipment(equippedSource.armor, 'armor') || def.equipped.armor,
        accessory: sanitizeEquipment(equippedSource.accessory, 'accessory')
    };
    
    const bag = (Array.isArray(parsed.bag) ? parsed.bag : []).map(item => sanitizeEquipment(item)).filter(Boolean).slice(0, 30);
    const wantedPetUid = String(parsed.activePetUid || '');
    const activePetUid = validPets.some(p => p.uid === wantedPetUid) ? wantedPetUid : (validPets[0]?.uid || null);

    // 每日任務與成就校正
    let daily = def.daily;
    if (parsed.daily && typeof parsed.daily === 'object') {
        daily = {
            date: parsed.daily.date === new Date().toDateString() ? parsed.daily.date : new Date().toDateString(),
            kills: Math.floor(clampSaveNumber(parsed.daily.kills, 0)),
            forges: Math.floor(clampSaveNumber(parsed.daily.forges, 0)),
            bosses: Math.floor(clampSaveNumber(parsed.daily.bosses, 0)),
            claimed: Array.isArray(parsed.daily.claimed) ? parsed.daily.claimed : []
        };
        if (daily.date !== new Date().toDateString()) {
            daily = { date: new Date().toDateString(), kills: 0, forges: 0, bosses: 0, claimed: [] };
        }
    }

    let ach = def.ach;
    if (parsed.ach && typeof parsed.ach === 'object') {
        ach = {
            killTotal: Math.floor(clampSaveNumber(parsed.ach.killTotal, 0)),
            maxLv: Math.floor(clampSaveNumber(parsed.ach.maxLv, 1)),
            rebirthTotal: Math.floor(clampSaveNumber(parsed.ach.rebirthTotal, 0)),
            claimed: Array.isArray(parsed.ach.claimed) ? parsed.ach.claimed : []
        };
    }

    return {
        version: SAVE_VERSION, lastSaveTime: clampSaveNumber(parsed.lastSaveTime, Date.now(), 0, Date.now()), 
        lv: Math.floor(clampSaveNumber(parsed.lv, def.lv, 1, 100000)), exp: clampSaveNumber(parsed.exp, def.exp, 0, 1000000000000), 
        gold: clampSaveNumber(parsed.gold, def.gold, 0, 1000000000000), crystals: clampSaveNumber(parsed.crystals, def.crystals, 0, 1000000000), 
        rebirthCount, statPoints: Math.floor(clampSaveNumber(parsed.statPoints, def.statPoints, 0, 1000000000)), skillPoints: Math.floor(clampSaveNumber(parsed.skillPoints, def.skillPoints, 0, 1000000000)),
        stats: cleanStats, skills: cleanSkills, rebirthTalents: cleanTalents, soulRelics, endlessBlessings, soulCosmetics, activeSoulCosmetic, equipped, bag, 
        pets: validPets.length > 0 ? validPets : def.pets, activePetUid,
        daily, ach, dungeon: { maxFloor: Math.floor(clampSaveNumber(parsed.dungeon?.maxFloor, 1)) }
    };
}

// ================= 存檔與讀檔邏輯 =================
function saveGame(showMsg = false) {
    try {
        state.lastSaveTime = Date.now();
        state.daily = dailyState; // 從全域變數同步
        state.ach = achState;     // 從全域變數同步
        state.dungeon = { maxFloor: dungeonState.maxFloor }; // 從全域變數同步

        const previous = localStorage.getItem(SAVE_KEY);
        if (previous) { 
            try { JSON.parse(previous); localStorage.setItem(SAVE_BACKUP_KEY, previous); } catch (_) {} 
        }
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        if (showMsg) showToast('遊戲進度已儲存！', 'text-emerald-300');
        return true;
    } catch (e) {
        if (showMsg) showToast('存檔失敗：儲存空間可能不足。', 'text-rose-400');
        return false;
    }
}

function loadGame() {
    let raw = null;
    try {
        raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            state = deepMergeSave(parsed);
            
            // 同步新系統的狀態到全域
            dailyState = state.daily;
            achState = state.ach;
            dungeonState.maxFloor = state.dungeon?.maxFloor || 1;
            dungeonState.floor = dungeonState.maxFloor;

            const now = Date.now();
            const offlineSec = Math.max(0, Math.floor((now - state.lastSaveTime) / 1000));
            if (offlineSec >= 60) {
                const cappedSec = Math.min(offlineSec, 8 * 3600);
                const expGain = Math.floor(cappedSec * (3 + state.lv * 1.5) * (1 + state.rebirthCount * 0.4));
                const goldGain = Math.floor(cappedSec * (2 + state.lv) * (1 + state.rebirthCount * 0.3));
                gainExp(expGain); state.gold += goldGain;
                const mins = Math.floor(cappedSec / 60);
                document.getElementById('offline-duration-text').textContent = `你離線修行了 ${mins} 分鐘，獲得經驗與金幣：`;
                document.getElementById('offline-exp-val').textContent = `+${expGain.toLocaleString()} EXP`;
                document.getElementById('offline-gold-val').textContent = `+${goldGain.toLocaleString()} 金幣`;
                openModal('modal-offline');
            }
            saveGame(false);
            return;
        }
    } catch (e) {
        try {
            const backup = localStorage.getItem(SAVE_BACKUP_KEY);
            if (backup) { 
                state = deepMergeSave(JSON.parse(backup)); 
                dailyState = state.daily;
                achState = state.ach;
                dungeonState.maxFloor = state.dungeon?.maxFloor || 1;
                showToast('主要存檔無法讀取，已載入最近一次備份。', 'text-amber-300'); 
                saveGame(false); 
            } else { 
                state = defaultSaveState(); 
            }
        } catch (_) { 
            state = defaultSaveState(); 
        }
    }
}

window.addEventListener('beforeunload', () => saveGame(false));

// ================= 屬性計算 (包含套裝與詞綴) =================
function recalcPlayerStats(fullRestore = false) {
    const { str, agi, vit, int } = state.stats;
    const rbMult = 1 + state.rebirthCount * 0.25;
    const mightMult = 1 + (state.skills.passive_might || 0) * 0.08;
    
    let eqAtk = 0, eqHp = 0, eqCrit = 0;
    let setCounts = { dragon: 0, star: 0, creator: 0 };
    let hasAffix = [];

    // 收集裝備基礎屬性與套裝件數
    for (const slot of ['weapon', 'armor', 'accessory']) {
        const it = state.equipped[slot];
        if (it) {
            eqAtk += it.atk || 0; 
            eqHp += it.hp || 0; 
            eqCrit += it.crit || 0;
            if (it.setId && setCounts[it.setId] !== undefined) setCounts[it.setId]++;
            if (it.affix) hasAffix.push(it.affix);
        }
    }

    // 計算套裝效果
    let setAtkBonus = 0, setHpBonus = 0, setCritBonus = 0, setSpdBonus = 0, setCritDmg = 0, setAllStats = 0;
    for (let setId in SET_DEFINITIONS) {
        let count = setCounts[setId];
        let def = SET_DEFINITIONS[setId];
        if (count >= 2 && def.bonuses[2]) { setAtkBonus += def.bonuses[2].atk || 0; setHpBonus += def.bonuses[2].hp || 0; setSpdBonus += def.bonuses[2].spd || 0; setAllStats += def.bonuses[2].allStats || 0; }
        if (count >= 3 && def.bonuses[3]) { setAtkBonus += def.bonuses[3].atk || 0; setHpBonus += def.bonuses[3].hp || 0; setSpdBonus += def.bonuses[3].spd || 0; setAllStats += def.bonuses[3].allStats || 0; }
        if (count >= 4 && def.bonuses[4]) { setCritBonus += def.bonuses[4].crit || 0; setCritDmg += def.bonuses[4].critDmg || 0; setAllStats += def.bonuses[4].allStats || 0; }
    }

    let baseAtk = 10 + state.lv * 3 + str * 4 + int * 1.5 + eqAtk;
    let baseHp = 80 + state.lv * 22 + vit * 18 + eqHp;
    
    // 套裝全局屬性加成
    baseAtk *= (1 + setAtkBonus + setAllStats);
    baseHp *= (1 + setHpBonus + setAllStats);

    player.atk = Math.floor(baseAtk * rbMult * mightMult);
    player.maxHp = Math.floor(baseHp * rbMult);
    player.maxMp = Math.floor((40 + state.lv * 6 + int * 10) * rbMult);
    player.def = Math.floor((3 + state.lv * 1.5 + vit * 1.5 + agi * 1.2) * rbMult);
    player.crit = Math.min(0.85, 0.05 + agi * 0.004 + eqCrit + setCritBonus);
    player.critDmg = 1.85 + setCritDmg + (state.rebirthTalents.rb_crit_dmg || 0) * 0.04;
    player.speed = Math.min(560, Math.floor(215 + agi * 2.5 + setSpdBonus));
    player.lifesteal = 0;

    // 詞綴效果
    hasAffix.forEach(a => {
        if (a === 'atk_pct') player.atk = Math.floor(player.atk * 1.05);
        if (a === 'hp_pct') player.maxHp = Math.floor(player.maxHp * 1.05);
        if (a === 'crit_dmg') player.critDmg += 0.1;
        if (a === 'spd') player.speed += 20;
        if (a === 'lifesteal') player.lifesteal += 0.02;
    });

    if (fullRestore) { player.hp = player.maxHp; player.mp = player.maxMp; }
    else { player.hp = Math.min(player.hp, player.maxHp); player.mp = Math.min(player.mp, player.maxMp); }
}

// ================= 裝備隨機生成 =================
function generateRandomEquipment(lv, isBoss = false) {
    const roll = Math.random(); 
    let rarity = 'common';
    if (isBoss) rarity = roll < 0.35 ? 'legendary' : (roll < 0.8 ? 'epic' : 'rare');
    else { 
        if (roll < 0.05) rarity = 'legendary'; 
        else if (roll < 0.18) rarity = 'epic'; 
        else if (roll < 0.48) rarity = 'rare'; 
    }
    
    const rInfo = RARITIES[rarity], tpl = EQUIP_TEMPLATES[Math.floor(Math.random() * EQUIP_TEMPLATES.length)];
    const baseName = tpl.names[Math.floor(Math.random() * tpl.names.length)];
    const prefix = EQUIP_PREFIXES[Math.min(EQUIP_PREFIXES.length - 1, Math.floor(lv / 10))];
    const scale = (1 + lv * 0.28) * rInfo.mult;

    // 隨機詞綴 (稀有以上才有機率)
    let affix = null;
    if (rarity !== 'common' && Math.random() < 0.4) {
        affix = EQUIP_AFFIXES[Math.floor(Math.random() * EQUIP_AFFIXES.length)].id;
    }
    
    // 隨機套裝 (史詩以上才有機率)
    let setId = null;
    if ((rarity === 'epic' || rarity === 'legendary') && Math.random() < 0.3) {
        const sets = Object.keys(SET_DEFINITIONS);
        setId = sets[Math.floor(Math.random() * sets.length)];
    }

    let finalName = `${prefix}${baseName}`;
    if (setId) finalName = `【${SET_DEFINITIONS[setId].name}】${finalName}`;

    return { 
        id: 'eq_' + Math.random().toString(36).slice(2, 10), 
        name: finalName, slot: tpl.slot, rarity: rarity, lv: Math.max(1, Math.floor(lv)),
        atk: tpl.baseAtk ? Math.max(1, Math.floor(tpl.baseAtk * scale)) : 0, 
        hp: tpl.baseHp ? Math.max(5, Math.floor(tpl.baseHp * scale)) : 0,
        crit: tpl.baseCrit ? Number(Math.min(0.35, tpl.baseCrit * rInfo.mult).toFixed(2)) : 0, 
        plus: 0, affix: affix, setId: setId
    };
}
