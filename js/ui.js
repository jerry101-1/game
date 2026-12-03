import { state, player } from './state.js';
import { SKILL_DB, REBIRTH_TALENTS, ZONES, PET_TYPES, RARITIES } from './config.js';
import { recalcPlayerStats } from './combat.js';
import { sfx } from './audio.js';

export function showToast(msg, colorClass = 'text-white') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `glass-panel px-3.5 py-1.5 rounded-full text-xs font-bold shadow-lg ${colorClass} transition-opacity duration-300`;
    el.textContent = msg; container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 2200);
}

export function updateHUD() {
    document.getElementById('ui-lv').textContent = state.lv;
    document.getElementById('ui-hp-text').textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    document.getElementById('ui-hp-bar').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById('ui-mp-text').textContent = `${Math.ceil(player.mp)} / ${player.maxMp}`;
    document.getElementById('ui-mp-bar').style.width = `${Math.max(0, (player.mp / player.maxMp) * 100)}%`;
    
    const reqExp = Math.floor(60 * Math.pow(state.lv, 1.38));
    document.getElementById('ui-exp-text').textContent = `${state.exp} / ${reqExp}`;
    document.getElementById('ui-exp-bar').style.width = `${Math.min(100, (state.exp / reqExp) * 100)}%`;
    
    document.getElementById('ui-gold').textContent = state.gold.toLocaleString();
    document.getElementById('ui-crystals').textContent = state.crystals.toLocaleString();
}

export function initModals() {
    document.getElementById('modal-container').innerHTML = `
        <div id="modal-stats" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-md rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-emerald-400 mb-4">角色屬性</h2>
                <div class="flex justify-between items-center mb-4"><span class="text-sm">可用點數：<strong id="stat-free-pts" class="text-emerald-400 text-lg">0</strong></span></div>
                <div class="space-y-2" id="stat-alloc-list"></div>
                <button onclick="window.closeModal('modal-stats')" class="w-full py-2 bg-slate-700 rounded-lg mt-4">關閉</button>
            </div>
        </div>
        <div id="modal-skills" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-sky-400 mb-4">技能樹 <span class="text-xs ml-2 bg-sky-950 px-2 py-1 rounded">可用: <span id="skill-free-pts">0</span></span></h2>
                <div class="space-y-2 mb-4" id="skills-list"></div>
                <button onclick="window.upgradeParagon()" class="w-full py-2 bg-gradient-to-r from-rose-600 to-red-600 text-white font-bold rounded-lg mb-2">🔥 巔峰突破 (消耗 10 技能點，永久+1%全屬性)</button>
                <button onclick="window.closeModal('modal-skills')" class="w-full py-2 bg-slate-700 rounded-lg">關閉</button>
            </div>
        </div>
        <div id="modal-rebirth" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-purple-400 mb-4">輪迴轉生祭壇</h2>
                <div class="space-y-2 mb-4" id="rebirth-talents-list"></div>
                <button onclick="window.closeModal('modal-rebirth')" class="w-full py-2 bg-slate-700 rounded-lg mt-2">關閉</button>
            </div>
        </div>
        <!-- 完美還原的裝備欄 -->
        <div id="modal-bag" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-2xl rounded-2xl p-5 shadow-2xl max-h-[88vh] flex flex-col">
                <div class="flex justify-between items-center pb-3 border-b border-slate-700">
                    <h2 class="text-lg font-bold text-amber-400"><i class="fa-solid fa-shield-halved mr-2"></i>裝備欄與冒險背包 (<span id="bag-count">0</span>/30)</h2>
                    <button onclick="window.closeModal('modal-bag')" class="text-slate-400 hover:text-white text-xl"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="grid grid-cols-3 gap-2.5 my-3" id="equipped-slots"></div>
                <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
                    <span class="text-xs text-slate-400">點擊可穿戴或比較屬性</span>
                    <div class="flex gap-1.5">
                        <button onclick="window.forgeAllEquip()" class="text-xs px-2.5 py-1 rounded bg-purple-700 hover:bg-purple-600 text-white font-bold shadow">🔨 全身強化 MAX</button>
                        <button onclick="window.sellTrashEquipment()" class="text-xs px-2.5 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold shadow">出售藍白裝</button>
                    </div>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto pr-1 flex-1 min-h-[200px]" id="bag-grid"></div>
            </div>
        </div>
        <div id="modal-shop" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-yellow-300 mb-4">快速傳送陣</h2>
                <div class="grid grid-cols-2 gap-2 mb-4" id="teleport-list"></div>
                <button onclick="window.closeModal('modal-shop')" class="w-full py-2 bg-slate-700 rounded-lg">關閉</button>
            </div>
        </div>
        <div id="modal-pets" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-pink-400 mb-4">幻獸寵物</h2>
                <div class="space-y-2 mb-4" id="pets-list"></div>
                <button onclick="window.closeModal('modal-pets')" class="w-full py-2 bg-slate-700 rounded-lg">關閉</button>
            </div>
        </div>
    `;
}

window.closeModal = (id) => document.getElementById(id).classList.add('hidden');
window.openModal = (id) => {
    document.getElementById(id).classList.remove('hidden');
    if (id === 'modal-skills') renderSkills();
    if (id === 'modal-rebirth') renderRebirth();
    if (id === 'modal-stats') renderStats();
    if (id === 'modal-shop') renderShop();
    if (id === 'modal-pets') renderPets();
    if (id === 'modal-bag') renderBag();
};

window.addStat = (key, amt) => {
    if(state.statPoints < amt) return;
    state.stats[key] += amt; state.statPoints -= amt;
    recalcPlayerStats(false); renderStats(); updateHUD();
};

window.upgradeParagon = () => {
    if (state.skillPoints < 10) return showToast('技能點不足 10 點！', 'text-rose-400');
    state.skillPoints -= 10; state.paragonLevel = (state.paragonLevel || 0) + 1;
    sfx.playRebirth(); recalcPlayerStats(false); renderSkills(); updateHUD();
    showToast(`🔥 巔峰突破成功！目前 Lv.${state.paragonLevel}`, 'text-rose-300');
};

window.upgradeSkillMax = (id) => {
    const maxLv = 10 + state.rebirthCount * 5;
    const curLv = state.skills[id] || 0;
    if (state.skillPoints <= 0 || curLv >= maxLv) return;
    const up = Math.min(state.skillPoints, maxLv - curLv);
    state.skillPoints -= up; state.skills[id] += up;
    sfx.playLoot(); recalcPlayerStats(false); renderSkills(); updateHUD();
};

window.upgradeTalentMax = (id) => {
    const t = REBIRTH_TALENTS.find(x => x.id === id);
    let curLv = state.rebirthTalents[id] || 0;
    while (curLv < t.maxLv) {
        const cost = t.costBase + Math.floor(curLv / 3);
        if (state.crystals >= cost) { state.crystals -= cost; state.rebirthTalents[id]++; curLv++; } else break;
    }
    sfx.playLoot(); recalcPlayerStats(false); renderRebirth(); updateHUD();
};

window.forgeAllEquip = () => {
    let cost = 0, count = 0;
    ['weapon', 'armor', 'accessory'].forEach(slot => {
        const item = state.equipped[slot];
        if (item) {
            for (let i = 0; i < 100; i++) {
                const c = 5 + (item.plus || 0) * 5;
                if (state.gold >= c) {
                    state.gold -= c; item.plus = (item.plus || 0) + 1;
                    if(item.atk) item.atk += Math.max(1, Math.floor(item.atk * 0.1));
                    if(item.hp) item.hp += Math.max(5, Math.floor(item.hp * 0.1));
                    cost += c; count++;
                } else break;
            }
        }
    });
    if (count > 0) {
        sfx.playSlash(); recalcPlayerStats(false); updateHUD(); renderBag();
        showToast(`🔨 強化 ${count} 次，消耗 ${cost.toLocaleString()} 金幣`, 'text-emerald-400');
    } else showToast('金幣不足或已滿級', 'text-slate-400');
};

window.equipItem = (idx) => {
    const item = state.bag[idx]; if(!item) return;
    const old = state.equipped[item.slot]; state.equipped[item.slot] = item; state.bag.splice(idx, 1);
    if(old) state.bag.push(old);
    sfx.playLoot(); recalcPlayerStats(false); renderBag(); updateHUD();
};

window.sellItem = (idx) => {
    const item = state.bag[idx]; if(!item) return;
    state.gold += 50; state.bag.splice(idx, 1);
    sfx.playLoot(); renderBag(); updateHUD();
};

window.sellTrashEquipment = () => {
    let count = 0;
    for (let i = state.bag.length - 1; i >= 0; i--) {
        if (state.bag[i].rarity === 'common' || state.bag[i].rarity === 'rare') { state.bag.splice(i, 1); state.gold += 20; count++; }
    }
    renderBag(); updateHUD(); showToast(`已出售 ${count} 件裝備`, 'text-amber-300');
};

window.teleportTo = (zoneId) => {
    const z = ZONES[zoneId];
    if (state.lv < z.minLv) return showToast(`等級不足！需 Lv.${z.minLv}`, 'text-rose-400');
    player.x = z.spawnX; player.y = z.spawnY; player.targetX = null; player.targetY = null;
    window.closeModal('modal-shop'); sfx.playHeal(); showToast(`已傳送至【${z.name}】`, 'text-sky-300');
};

function renderStats() {
    document.getElementById('stat-free-pts').textContent = state.statPoints;
    const defs = [{ key: 'str', name: '力量', color: 'text-rose-400' }, { key: 'agi', name: '敏捷', color: 'text-emerald-400' }, { key: 'vit', name: '體力', color: 'text-amber-400' }, { key: 'int', name: '智力', color: 'text-sky-400' }];
    document.getElementById('stat-alloc-list').innerHTML = defs.map(d => `
        <div class="bg-slate-800 p-2 rounded flex justify-between items-center">
            <div class="font-bold text-sm ${d.color}">${d.name}: <span class="text-white">${state.stats[d.key]}</span></div>
            <div class="flex gap-1">
                <button onclick="window.addStat('${d.key}', 1)" ${state.statPoints<1?'disabled':''} class="px-2 py-1 bg-emerald-600 rounded text-xs">+1</button>
                <button onclick="window.addStat('${d.key}', 'all')" ${state.statPoints<1?'disabled':''} class="px-2 py-1 bg-amber-600 rounded text-xs">全點</button>
            </div>
        </div>`).join('');
}

function renderBag() {
    document.getElementById('bag-count').textContent = state.bag.length;
    const slotNames = { weapon: '主手武器', armor: '身體防具', accessory: '魔法飾品' };
    document.getElementById('equipped-slots').innerHTML = ['weapon', 'armor', 'accessory'].map(slot => {
        const item = state.equipped[slot];
        if (!item) return `<div class="bg-slate-900/70 border border-dashed border-slate-700 rounded-xl p-2 text-xs text-slate-500 text-center">${slotNames[slot]}<br>未裝備</div>`;
        return `<div class="bg-slate-800/90 border-2 border-amber-500/50 rounded-xl p-2 text-xs">
            <div class="text-[10px] text-slate-400">${slotNames[slot]}</div>
            <div class="font-bold truncate">${item.name} +${item.plus||0}</div>
            <div class="text-[11px] text-slate-300 mt-1">攻+${item.atk||0} 血+${item.hp||0}</div>
        </div>`;
    }).join('');

    document.getElementById('bag-grid').innerHTML = state.bag.length === 0 
        ? `<div class="col-span-full text-center text-slate-500 py-8 text-sm">背包空空如也</div>`
        : state.bag.map((item, idx) => `
            <div class="bg-slate-800 border border-slate-600 rounded-xl p-2 text-xs flex flex-col justify-between">
                <div>
                    <div class="font-bold text-white truncate">${item.name}</div>
                    <div class="text-[11px] text-amber-300 mt-1">攻+${item.atk||0} 血+${item.hp||0}</div>
                </div>
                <div class="flex gap-1 mt-2">
                    <button onclick="window.equipItem(${idx})" class="flex-1 py-1 bg-sky-600 text-white rounded">裝備</button>
                    <button onclick="window.sellItem(${idx})" class="px-2 py-1 bg-rose-600 text-white rounded">賣</button>
                </div>
            </div>`).join('');
}

function renderSkills() {
    document.getElementById('skill-free-pts').textContent = state.skillPoints;
    document.getElementById('skills-list').innerHTML = SKILL_DB.map(s => {
        const lv = state.skills[s.id] || 0, maxLv = 10 + state.rebirthCount * 5;
        return `<div class="bg-slate-800 p-3 rounded-xl flex justify-between items-center">
            <div><div class="font-bold text-sm">${s.name} <span class="text-xs text-amber-300">Lv.${lv}/${maxLv}</span></div></div>
            <button onclick="window.upgradeSkillMax('${s.id}')" class="px-3 py-1 bg-amber-500 text-slate-900 text-xs font-bold rounded-lg">MAX</button>
        </div>`;
    }).join('');
}

function renderRebirth() {
    document.getElementById('rebirth-talents-list').innerHTML = REBIRTH_TALENTS.map(t => {
        const lv = state.rebirthTalents[t.id] || 0;
        return `<div class="bg-slate-800 p-3 rounded-xl flex justify-between items-center">
            <div><div class="font-bold text-sm text-purple-300">${t.name} <span class="text-xs text-white">Lv.${lv}/${t.maxLv}</span></div></div>
            <button onclick="window.upgradeTalentMax('${t.id}')" class="px-3 py-1 bg-amber-500 text-slate-900 text-xs font-bold rounded-lg">MAX</button>
        </div>`;
    }).join('');
}

function renderShop() {
    document.getElementById('teleport-list').innerHTML = Object.values(ZONES).map(z => {
        const locked = state.lv < z.minLv;
        return `<button onclick="window.teleportTo('${z.id}')" class="p-2 rounded-xl bg-slate-800 border text-left ${locked?'opacity-50 border-rose-900':'hover:bg-slate-700 border-slate-600'}">
            <div class="font-bold text-xs ${locked?'text-slate-400':'text-white'}">${z.name}</div>
            <div class="text-[10px] ${locked?'text-rose-400':'text-emerald-400'}">${locked?'🔒 需 Lv.'+z.minLv:z.lvRange}</div>
        </button>`;
    }).join('');
}

function renderPets() {
    document.getElementById('pets-list').innerHTML = state.pets.map(p => {
        const info = PET_TYPES.find(t => t.id === p.typeId);
        return `<div class="bg-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div class="font-bold text-sm text-pink-300">${info.icon} ${info.name} Lv.${p.lv}</div>
            <button class="px-3 py-1 bg-pink-600 text-white text-xs rounded">出戰</button>
        </div>`;
    }).join('');
}

export function initSkillHotbar() {
    const hb = document.getElementById('skill-hotbar'); hb.innerHTML = '';
    SKILL_DB.filter(s => s.type === 'active').forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'w-12 h-12 rounded-xl bg-slate-800 border-2 border-slate-600 flex flex-col items-center justify-center relative';
        btn.onclick = () => window.castSkill(s.id);
        btn.innerHTML = `<i class="fa-solid ${s.icon} text-lg" style="color: ${s.color}"></i><span class="text-[10px] text-slate-400 font-bold mt-0.5">${s.key}</span>`;
        hb.appendChild(btn);
    });
}
