// --- 常數定義 ---
export const WORLD_W = 4800, WORLD_H = 3600, ZONE_SIZE = 1200;
export const ATTACK_RANGE = 82, MAGNET_RANGE = 260, MAX_PARTICLES = 400, MAX_PETS = 12;
export const SAVE_KEY = 'fantasy_rpg_save_v4', SAVE_VERSION = 4;

// --- 地圖區域 ---
export const ZONES = {
    village: { id: 'village', name: '晨曦安全村莊', lvRange: '安全區', minLv: 1, xMin: 0, xMax: 1200, yMin: 0, yMax: 1200, bg: '#1e3a2f', grid: '#26493b', spawnX: 600, spawnY: 600, monsterTypes: [] },
    meadow: { id: 'meadow', name: '微風青青草原', lvRange: 'Lv.1 - 8', minLv: 1, xMin: 1200, xMax: 2400, yMin: 0, yMax: 1200, bg: '#1a3826', grid: '#214730', spawnX: 1450, spawnY: 600, monsterTypes: ['slime', 'wild_boar', 'wolf_king'] },
    forest: { id: 'forest', name: '幽暗迷霧森林', lvRange: 'Lv.8 - 18', minLv: 8, xMin: 2400, xMax: 3600, yMin: 0, yMax: 1200, bg: '#172033', grid: '#1e2942', spawnX: 2650, spawnY: 600, monsterTypes: ['forest_goblin', 'shadow_treant'] },
    // 如果你還有其他區域，請繼續補齊...
};

// --- 怪物資料庫 ---
export const MONSTER_DB = {
    slime: { name: '綠寶史萊姆', lv: 1, hp: 55, atk: 9, def: 2, exp: 18, gold: 10, color: '#4ade80', radius: 18, speed: 55, boss: false },
    wild_boar: { name: '草原狂野豬', lv: 4, hp: 130, atk: 18, def: 5, exp: 40, gold: 24, color: '#a3e635', radius: 21, speed: 80, boss: false },
    wolf_king: { name: '【首領】草原巨狼王', lv: 7, hp: 480, atk: 36, def: 12, exp: 170, gold: 120, color: '#10b981', radius: 34, speed: 68, boss: true },
    // ... (請把你之前的怪物都貼過來)
};

// --- 技能與天賦 ---
export const SKILL_DB = [
    { id: 'whirlwind', name: '旋風斬', type: 'active', key: '1', icon: 'fa-hurricane', color: '#f59e0b', cd: 3.5, mp: 12, desc: '範圍傷害' },
    { id: 'fireball', name: '爆裂火球術', type: 'active', key: '2', icon: 'fa-fire', color: '#ef4444', cd: 4.5, mp: 18, desc: '單體高傷' },
    { id: 'heal_light', name: '聖光治癒', type: 'active', key: '3', icon: 'fa-hand-holding-heart', color: '#10b981', cd: 8.0, mp: 22, desc: '恢復生命' },
    { id: 'wind_step', name: '疾風幻影步', type: 'active', key: '4', icon: 'fa-wind', color: '#38bdf8', cd: 7.0, mp: 15, desc: '提升攻速' }
];

export const REBIRTH_TALENTS = [
    { id: 'rb_atk', name: '神力覺醒', maxLv: 100, costBase: 1, desc: '增加最終攻擊力' },
    { id: 'rb_hp', name: '不朽體魄', maxLv: 100, costBase: 1, desc: '增加最大生命' },
    { id: 'rb_exp', name: '賢者智慧', maxLv: 100, costBase: 2, desc: '增加經驗獲取' },
    { id: 'rb_gold', name: '貪婪之手', maxLv: 100, costBase: 2, desc: '增加金幣獲取' },
    { id: 'rb_crit_dmg', name: '毀滅暴擊', maxLv: 100, costBase: 3, desc: '增加暴擊傷害' },
    { id: 'rb_haste', name: '時間掌控', maxLv: 50, costBase: 4, desc: '減少技能冷卻' }
];

// --- 稀有度與裝備 ---
export const RARITIES = {
    common: { name: '普通', class: 'rarity-common', mult: 1.0, sell: 15 },
    rare: { name: '稀有', class: 'rarity-rare', mult: 1.45, sell: 45 },
    epic: { name: '史詩', class: 'rarity-epic', mult: 2.1, sell: 120 },
    legendary: { name: '傳說', class: 'rarity-legendary', mult: 3.1, sell: 350 }
};

// ⚠️ 這是剛剛報錯缺少的變數
export const EQUIP_PREFIXES = ['精良的', '鋒利的', '守護者', '疾風', '烈焰', '龍魂', '神聖', '星界', '創世'];

export const EQUIP_TEMPLATES = [
    { slot: 'weapon', names: ['長劍', '戰斧', '魔導杖', '雙刃'], baseAtk: 8, baseHp: 0, baseCrit: 0.02 },
    { slot: 'armor', names: ['鎖子甲', '秘銀胸甲', '法師長袍', '龍鱗戰甲'], baseAtk: 0, baseHp: 50, baseCrit: 0 },
    { slot: 'accessory', names: ['力量戒指', '生命護符', '暴擊吊墜', '賢者徽章'], baseAtk: 4, baseHp: 25, baseCrit: 0.03 }
];

// ⚠️ 這是 ui.js 和 combat.js 需要但缺失的變數
export const PET_TYPES = [
    { id: 'fire_dragon', name: '赤焰小火龍', role: '攻擊型', color: '#f97316', icon: '🐉', desc: '噴吐火球協助攻擊敵人，每級提供 +4 攻擊力與 +0.5% 暴擊率。', atkRatio: 0.7, healRatio: 0, bonus: { atk: 4, hp: 0, crit: 0.005, spd: 0 } },
    { id: 'heal_fairy', name: '翡翠治癒精靈', role: '輔助型', color: '#34d399', icon: '🧚', desc: '定期為主人恢復生命值，每級提供 +28 最大生命值。', atkRatio: 0.2, healRatio: 0.08, bonus: { atk: 1, hp: 28, crit: 0, spd: 1 } },
    { id: 'thunder_wolf', name: '疾風雷電狼', role: '暴擊型', color: '#38bdf8', icon: '🐺', desc: '高速撕咬目標，每級提供 +1.5% 暴擊率與 +3 移動速度。', atkRatio: 0.55, healRatio: 0, bonus: { atk: 2, hp: 0, crit: 0.015, spd: 3 } }
];
