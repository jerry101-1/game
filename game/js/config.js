export const WORLD_W = 4800, WORLD_H = 3600, ZONE_SIZE = 1200;
export const ATTACK_RANGE = 82, MAGNET_RANGE = 260, MAX_PARTICLES = 400, MAX_PETS = 12;
export const SAVE_KEY = 'fantasy_rpg_save_v4', SAVE_VERSION = 4;

export const ZONES = {
    village: { id: 'village', name: '晨曦安全村莊', lvRange: '安全區', minLv: 1, xMin: 0, xMax: 1200, yMin: 0, yMax: 1200, bg: '#1e3a2f', grid: '#26493b', spawnX: 600, spawnY: 600, monsterTypes: [] },
    meadow: { id: 'meadow', name: '微風青青草原', lvRange: 'Lv.1 - 8', minLv: 1, xMin: 1200, xMax: 2400, yMin: 0, yMax: 1200, bg: '#1a3826', grid: '#214730', spawnX: 1450, spawnY: 600, monsterTypes: ['slime', 'wild_boar', 'wolf_king'] },
    forest: { id: 'forest', name: '幽暗迷霧森林', lvRange: 'Lv.8 - 18', minLv: 8, xMin: 2400, xMax: 3600, yMin: 0, yMax: 1200, bg: '#172033', grid: '#1e2942', spawnX: 2650, spawnY: 600, monsterTypes: ['forest_goblin', 'shadow_treant', 'treant_lord'] },
    // ... (為了篇幅，你可以把之前的 12 個區域貼過來)
};

export const MONSTER_DB = {
    slime: { name: '綠寶史萊姆', lv: 1, hp: 55, atk: 9, def: 2, exp: 18, gold: 10, color: '#4ade80', radius: 18, speed: 55, boss: false },
    // ... (把之前的怪物庫貼過來)
};

export const SKILL_DB = [
    { id: 'whirlwind', name: '旋風斬', type: 'active', key: '1', icon: 'fa-hurricane', color: '#f59e0b', cd: 3.5, mp: 12, desc: '範圍傷害' },
    // ... (其他技能)
];

export const REBIRTH_TALENTS = [
    { id: 'rb_atk', name: '神力覺醒', maxLv: 100, costBase: 1, desc: '增加最終攻擊力' },
    // ... (其他天賦)
];

export const RARITIES = {
    common: { name: '普通', class: 'rarity-common', mult: 1.0, sell: 15 },
    rare: { name: '稀有', class: 'rarity-rare', mult: 1.45, sell: 45 },
    epic: { name: '史詩', class: 'rarity-epic', mult: 2.1, sell: 120 },
    legendary: { name: '傳說', class: 'rarity-legendary', mult: 3.1, sell: 350 }
};

export const EQUIP_TEMPLATES = [
    { slot: 'weapon', names: ['長劍', '戰斧'], baseAtk: 8, baseHp: 0, baseCrit: 0.02 },
    // ...
];
