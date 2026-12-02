import { SAVE_KEY, SAVE_VERSION, RARITIES } from './config.js';

export function defaultSaveState() {
    return {
        version: SAVE_VERSION, lastSaveTime: Date.now(), lv: 1, exp: 0, gold: 100, crystals: 0,
        rebirthCount: 0, paragonLevel: 0, statPoints: 0, skillPoints: 1,
        stats: { str: 5, agi: 5, vit: 5, int: 5 },
        skills: { whirlwind: 1, fireball: 0, heal_light: 0, wind_step: 0, passive_might: 0, passive_wisdom: 0 },
        rebirthTalents: { rb_atk: 0, rb_hp: 0, rb_exp: 0, rb_gold: 0, rb_crit_dmg: 0, rb_haste: 0 },
        equipped: {
            weapon: { id: 'starter_sword', name: '見習生鐵劍', slot: 'weapon', rarity: 'common', atk: 6, hp: 0, crit: 0, plus: 0 },
            armor: { id: 'starter_cloth', name: '粗布冒險衣', slot: 'armor', rarity: 'common', atk: 0, hp: 35, crit: 0, plus: 0 },
            accessory: null
        },
        bag: [], pets: [{ uid: 'pet_init_1', typeId: 'fire_dragon', lv: 1, exp: 0 }], activePetUid: 'pet_init_1'
    };
}

export let state = defaultSaveState();
export const player = { x: 600, y: 600, radius: 18, hp: 100, maxHp: 100, mp: 50, maxMp: 50, atk: 15, def: 5, crit: 0.05, speed: 220, facing: 0, attackTimer: 0, attackCooldown: 0.55, autoBattle: false, autoSkill: true, autoLoot: true, targetX: null, targetY: null, skillCooldowns: {} };
export const petEntity = { x: 565, y: 620, attackTimer: 0, healTimer: 0 };

export let monsters = [], projectiles = [], groundItems = [], particles = [], floatingTexts = [];
export let currentZone = null, screenShake = 0;

export function setState(newState) { state = newState; }
export function saveGame(showToastCb) {
    try {
        state.lastSaveTime = Date.now();
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        if (showToastCb) showToastCb('遊戲進度已儲存！');
    } catch (e) { console.error(e); }
}

// 這裡簡化了一些邏輯，你可以把原本的 deepMergeSave 搬過來
