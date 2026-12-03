export const WORLD_W = 4800, WORLD_H = 3600, ZONE_SIZE = 1200;
export const ATTACK_RANGE = 82, MAGNET_RANGE = 260, MAX_PARTICLES = 400, MAX_PETS = 12;
export const SAVE_KEY = 'fantasy_rpg_save_v4', SAVE_VERSION = 4;

export const ZONES = {
    village: { id: 'village', name: '晨曦安全村莊', lvRange: '安全區', minLv: 1, xMin: 0, xMax: 1200, yMin: 0, yMax: 1200, bg: '#1e3a2f', grid: '#26493b', spawnX: 600, spawnY: 600, monsterTypes: [] },
    meadow: { id: 'meadow', name: '微風青青草原', lvRange: 'Lv.1 - 8', minLv: 1, xMin: 1200, xMax: 2400, yMin: 0, yMax: 1200, bg: '#1a3826', grid: '#214730', spawnX: 1450, spawnY: 600, monsterTypes: ['slime', 'wild_boar', 'wolf_king'] },
    forest: { id: 'forest', name: '幽暗迷霧森林', lvRange: 'Lv.8 - 18', minLv: 8, xMin: 2400, xMax: 3600, yMin: 0, yMax: 1200, bg: '#172033', grid: '#1e2942', spawnX: 2650, spawnY: 600, monsterTypes: ['forest_goblin', 'shadow_treant', 'treant_lord'] },
    glacier: { id: 'glacier', name: '極寒永凍冰原', lvRange: 'Lv.85 - 105', minLv: 85, xMin: 3600, xMax: 4800, yMin: 0, yMax: 1200, bg: '#122c3d', grid: '#193b52', spawnX: 3850, spawnY: 600, monsterTypes: ['frost_elemental', 'ice_yeti', 'glacier_dragon'] },
    volcano: { id: 'volcano', name: '煉獄熔岩地帶', lvRange: 'Lv.18 - 35', minLv: 18, xMin: 0, xMax: 1200, yMin: 1200, yMax: 2400, bg: '#2d1518', grid: '#3d1c20', spawnX: 600, spawnY: 1450, monsterTypes: ['magma_golem', 'flame_wyvern', 'balrog_lord'] },
    void_abyss: { id: 'void_abyss', name: '虛空深淵裂隙', lvRange: 'Lv.35 - 55', minLv: 35, xMin: 1200, xMax: 2400, yMin: 1200, yMax: 2400, bg: '#221436', grid: '#2e1b47', spawnX: 1450, spawnY: 1450, monsterTypes: ['void_stalker', 'chaos_beholder', 'abyss_destroyer'] },
    celestial_temple: { id: 'celestial_temple', name: '神域永恆聖殿', lvRange: 'Lv.55 - 85', minLv: 55, xMin: 2400, xMax: 3600, yMin: 1200, yMax: 2400, bg: '#2c2514', grid: '#3b321b', spawnX: 2650, spawnY: 1450, monsterTypes: ['fallen_seraph', 'astral_colossus', 'god_king_phantom'] },
    desert_ruins: { id: 'desert_ruins', name: '黃昏沙海遺跡', lvRange: 'Lv.105 - 130', minLv: 105, xMin: 3600, xMax: 4800, yMin: 1200, yMax: 2400, bg: '#332414', grid: '#45311b', spawnX: 3850, spawnY: 1450, monsterTypes: ['dune_scorpion', 'anubis_guard', 'pharaoh_king'] },
    sunken_atlantis: { id: 'sunken_atlantis', name: '深海亞特蘭提斯', lvRange: 'Lv.130 - 155', minLv: 130, xMin: 0, xMax: 1200, yMin: 2400, yMax: 3600, bg: '#0f2933', grid: '#153845', spawnX: 600, spawnY: 2650, monsterTypes: ['abyssal_naga', 'kraken_tentacle', 'poseidon_avatar'] },
    dragon_graveyard: { id: 'dragon_graveyard', name: '遠古龍族墓地', lvRange: 'Lv.155 - 185', minLv: 155, xMin: 1200, xMax: 2400, yMin: 2400, yMax: 3600, bg: '#241c24', grid: '#332733', spawnX: 1450, spawnY: 2650, monsterTypes: ['bone_drake', 'necromancer_lich', 'undead_bahamut'] },
    chaos_nebula: { id: 'chaos_nebula', name: '星界混沌星雲', lvRange: 'Lv.185 - 215', minLv: 185, xMin: 2400, xMax: 3600, yMin: 2400, yMax: 3600, bg: '#1c1338', grid: '#271b4d', spawnX: 2650, spawnY: 2650, monsterTypes: ['star_devourer', 'nebula_titan', 'cosmic_architect'] },
    origin_throne: { id: 'origin_throne', name: '創世神話王座', lvRange: 'Lv.215+', minLv: 215, xMin: 3600, xMax: 4800, yMin: 2400, yMax: 3600, bg: '#361926', grid: '#4a2234', spawnX: 3850, spawnY: 2650, monsterTypes: ['omega_valkyrie', 'eternal_judicator', 'origin_creator'] }
};

export const MONSTER_DB = {
    slime: { name: '綠寶史萊姆', lv: 1, hp: 55, atk: 9, def: 2, exp: 18, gold: 10, color: '#4ade80', radius: 18, speed: 55, boss: false },
    wild_boar: { name: '草原狂野豬', lv: 4, hp: 130, atk: 18, def: 5, exp: 40, gold: 24, color: '#a3e635', radius: 21, speed: 80, boss: false },
    wolf_king: { name: '【首領】草原巨狼王', lv: 7, hp: 480, atk: 36, def: 12, exp: 170, gold: 120, color: '#10b981', radius: 34, speed: 68, boss: true },
    forest_goblin: { name: '森林哥布林', lv: 9, hp: 300, atk: 42, def: 15, exp: 90, gold: 50, color: '#34d399', radius: 21, speed: 75, boss: false },
    shadow_treant: { name: '暗影古樹精', lv: 13, hp: 520, atk: 62, def: 22, exp: 155, gold: 82, color: '#818cf8', radius: 24, speed: 60, boss: false },
    treant_lord: { name: '【首領】遠古樹妖王', lv: 17, hp: 1800, atk: 110, def: 38, exp: 620, gold: 380, color: '#6366f1', radius: 38, speed: 55, boss: true },
    magma_golem: { name: '熔岩巨像', lv: 20, hp: 1100, atk: 105, def: 35, exp: 310, gold: 160, color: '#fb923c', radius: 25, speed: 65, boss: false },
    flame_wyvern: { name: '烈焰雙足飛龍', lv: 26, hp: 2200, atk: 165, def: 58, exp: 580, gold: 290, color: '#ef4444', radius: 29, speed: 92, boss: false },
    balrog_lord: { name: '【首領】炎魔領主巴洛格', lv: 34, hp: 8200, atk: 290, def: 100, exp: 2600, gold: 1450, color: '#dc2626', radius: 46, speed: 78, boss: true },
    void_stalker: { name: '虛空潛行者', lv: 38, hp: 5200, atk: 340, def: 120, exp: 1350, gold: 650, color: '#a855f7', radius: 26, speed: 102, boss: false },
    chaos_beholder: { name: '混沌魔眼', lv: 46, hp: 9600, atk: 490, def: 175, exp: 2450, gold: 1150, color: '#d946ef', radius: 31, speed: 76, boss: false },
    abyss_destroyer: { name: '【首領】深淵毀滅領主', lv: 54, hp: 36000, atk: 880, def: 310, exp: 10500, gold: 5200, color: '#7e22ce', radius: 50, speed: 82, boss: true },
    fallen_seraph: { name: '墮落熾天使', lv: 58, hp: 22000, atk: 980, def: 350, exp: 5400, gold: 2500, color: '#fde047', radius: 28, speed: 105, boss: false },
    astral_colossus: { name: '星界巨神兵', lv: 68, hp: 44000, atk: 1480, def: 520, exp: 9800, gold: 4600, color: '#38bdf8', radius: 35, speed: 70, boss: false },
    god_king_phantom: { name: '【首領】創世神王幻影', lv: 80, hp: 165000, atk: 2650, def: 920, exp: 42000, gold: 21000, color: '#f59e0b', radius: 54, speed: 88, boss: true },
    frost_elemental: { name: '極寒冰霜精靈', lv: 88, hp: 92000, atk: 2400, def: 850, exp: 19500, gold: 8800, color: '#7dd3fc', radius: 27, speed: 95, boss: false },
    ice_yeti: { name: '冰原暴雪巨獸', lv: 96, hp: 175000, atk: 3450, def: 1200, exp: 34000, gold: 15000, color: '#bae6fd', radius: 36, speed: 74, boss: false },
    glacier_dragon: { name: '【首領】永凍冰霜巨龍', lv: 105, hp: 640000, atk: 6200, def: 2100, exp: 135000, gold: 64000, color: '#0284c7', radius: 56, speed: 86, boss: true },
    dune_scorpion: { name: '沙海劇毒巨蠍', lv: 112, hp: 320000, atk: 5200, def: 1850, exp: 62000, gold: 28000, color: '#fbbf24', radius: 29, speed: 104, boss: false },
    anubis_guard: { name: '阿努比斯神殿守衛', lv: 120, hp: 580000, atk: 7400, def: 2600, exp: 105000, gold: 48000, color: '#d97706', radius: 34, speed: 88, boss: false },
    pharaoh_king: { name: '【首領】不朽太陽法老王', lv: 130, hp: 2100000, atk: 13200, def: 4500, exp: 410000, gold: 195000, color: '#f59e0b', radius: 56, speed: 84, boss: true },
    abyssal_naga: { name: '深海潮汐娜迦', lv: 138, hp: 1150000, atk: 11800, def: 4100, exp: 195000, gold: 88000, color: '#2dd4bf', radius: 30, speed: 108, boss: false },
    kraken_tentacle: { name: '克拉肯深淵巨觸', lv: 146, hp: 2050000, atk: 16500, def: 5800, exp: 330000, gold: 148000, color: '#0d9488', radius: 38, speed: 72, boss: false },
    poseidon_avatar: { name: '【首領】海皇波賽頓化身', lv: 155, hp: 7500000, atk: 29500, def: 9800, exp: 1280000, gold: 590000, color: '#06b6d4', radius: 58, speed: 90, boss: true },
    bone_drake: { name: '骸骨冥界飛龍', lv: 164, hp: 4200000, atk: 26000, def: 9200, exp: 640000, gold: 285000, color: '#cbd5e1', radius: 33, speed: 102, boss: false },
    necromancer_lich: { name: '滅世巫妖大法師', lv: 174, hp: 7400000, atk: 36500, def: 12800, exp: 1080000, gold: 480000, color: '#c084fc', radius: 32, speed: 85, boss: false },
    undead_bahamut: { name: '【首領】冥龍王巴哈姆特', lv: 185, hp: 26500000, atk: 64000, def: 21500, exp: 4100000, gold: 1850000, color: '#9333ea', radius: 60, speed: 92, boss: true },
    star_devourer: { name: '吞星虛空魔獸', lv: 194, hp: 14800000, atk: 58000, def: 20000, exp: 2050000, gold: 920000, color: '#818cf8', radius: 34, speed: 112, boss: false },
    nebula_titan: { name: '星雲泰坦巨像', lv: 204, hp: 26000000, atk: 81000, def: 28000, exp: 3450000, gold: 1550000, color: '#6366f1', radius: 42, speed: 78, boss: false },
    cosmic_architect: { name: '【首領】星界構築者歐米茄', lv: 215, hp: 92000000, atk: 142000, def: 48000, exp: 13200000, gold: 5900000, color: '#4f46e5', radius: 62, speed: 94, boss: true },
    omega_valkyrie: { name: '終焉神罰女武神', lv: 225, hp: 52000000, atk: 135000, def: 46000, exp: 6800000, gold: 3100000, color: '#f472b6', radius: 34, speed: 118, boss: false },
    eternal_judicator: { name: '永恆律法裁決者', lv: 235, hp: 92000000, atk: 188000, def: 64000, exp: 11500000, gold: 5200000, color: '#fb7185', radius: 40, speed: 96, boss: false },
    origin_creator: { name: '【終極首領】原初創世神', lv: 250, hp: 320000000, atk: 330000, def: 110000, exp: 45000000, gold: 21000000, color: '#e11d48', radius: 66, speed: 98, boss: true }
};

export const SKILL_DB = [
    { id: 'whirlwind', name: '旋風斬', type: 'active', key: '1', icon: 'fa-hurricane', color: '#f59e0b', cd: 3.5, mp: 12, desc: '揮舞武器對周圍所有敵人造成 180% (+25%/級) 物理範圍傷害。' },
    { id: 'fireball', name: '爆裂火球術', type: 'active', key: '2', icon: 'fa-fire', color: '#ef4444', cd: 4.5, mp: 18, desc: '朝最近敵人發射追蹤火球，引發爆炸造成 240% (+35%/級) 魔法傷害。' },
    { id: 'heal_light', name: '聖光治癒', type: 'active', key: '3', icon: 'fa-hand-holding-heart', color: '#10b981', cd: 8.0, mp: 22, desc: '立即恢復 30% (+4%/級) 最大生命值並淨化負面狀態。' },
    { id: 'wind_step', name: '疾風幻影步', type: 'active', key: '4', icon: 'fa-wind', color: '#38bdf8', cd: 7.0, mp: 15, desc: '短時間內移動速度與攻速大幅提升 50% (+5%/級)，持續 4 秒。' },
    { id: 'passive_might', name: '狂戰士血脈 (被動)', type: 'passive', icon: 'fa-fist-raised', color: '#fb7185', desc: '永久提升基礎攻擊力 8% / 級。' },
    { id: 'passive_wisdom', name: '魔力源泉 (被動)', type: 'passive', icon: 'fa-hat-wizard', color: '#818cf8', desc: '永久提升每秒魔力回復與技能傷害 8% / 級。' }
];

export const REBIRTH_TALENTS = [
    { id: 'rb_atk', name: '神力覺醒', maxLv: 100, costBase: 1, desc: '每級永久增加 15% 最終攻擊力' },
    { id: 'rb_hp', name: '不朽體魄', maxLv: 100, costBase: 1, desc: '每級永久增加 15% 最大生命值' },
    { id: 'rb_exp', name: '賢者智慧', maxLv: 100, costBase: 2, desc: '每級永久增加 20% 經驗值獲取' },
    { id: 'rb_gold', name: '貪婪之手', maxLv: 100, costBase: 2, desc: '每級永久增加 20% 金幣與掉寶率' },
    { id: 'rb_crit_dmg', name: '毀滅暴擊', maxLv: 100, costBase: 3, desc: '每級永久增加 10% 暴擊傷害倍率' },
    { id: 'rb_haste', name: '時間掌控', maxLv: 50, costBase: 4, desc: '每級永久縮短 1% 技能冷卻與攻速間隔' }
];

export const RARITIES = {
    common: { name: '普通', class: 'rarity-common', mult: 1.0, sell: 15 },
    rare: { name: '稀有', class: 'rarity-rare', mult: 1.45, sell: 45 },
    epic: { name: '史詩', class: 'rarity-epic', mult: 2.1, sell: 120 },
    legendary: { name: '傳說', class: 'rarity-legendary', mult: 3.1, sell: 350 }
};

export const EQUIP_PREFIXES = ['精良的', '鋒利的', '守護者', '疾風', '烈焰', '龍魂', '神聖', '星界', '創世'];
export const EQUIP_TEMPLATES = [
    { slot: 'weapon', names: ['長劍', '戰斧', '魔導杖', '雙刃'], baseAtk: 8, baseHp: 0, baseCrit: 0.02 },
    { slot: 'armor', names: ['鎖子甲', '秘銀胸甲', '法師長袍', '龍鱗戰甲'], baseAtk: 0, baseHp: 50, baseCrit: 0 },
    { slot: 'accessory', names: ['力量戒指', '生命護符', '暴擊吊墜', '賢者徽章'], baseAtk: 4, baseHp: 25, baseCrit: 0.03 }
];

export const PET_TYPES = [
    { id: 'fire_dragon', name: '赤焰小火龍', role: '攻擊型', color: '#f97316', icon: '🐉', desc: '噴吐火球協助攻擊敵人，每級提供 +4 攻擊力與 +0.5% 暴擊率。', atkRatio: 0.7, healRatio: 0, bonus: { atk: 4, hp: 0, crit: 0.005, spd: 0 } },
    { id: 'heal_fairy', name: '翡翠治癒精靈', role: '輔助型', color: '#34d399', icon: '🧚', desc: '定期為主人恢復生命值，每級提供 +28 最大生命值。', atkRatio: 0.2, healRatio: 0.08, bonus: { atk: 1, hp: 28, crit: 0, spd: 1 } },
    { id: 'thunder_wolf', name: '疾風雷電狼', role: '暴擊型', color: '#38bdf8', icon: '🐺', desc: '高速撕咬目標，每級提供 +1.5% 暴擊率與 +3 移動速度。', atkRatio: 0.55, healRatio: 0, bonus: { atk: 2, hp: 0, crit: 0.015, spd: 3 } }
];
