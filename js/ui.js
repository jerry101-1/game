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
    if(document.getElementById('ui-paragon')) document.getElementById('ui-paragon').textContent = `巔峰 ${state.paragonLevel || 0}`;
}

export function initModals() {
    document.getElementById('modal-container').innerHTML = `
        <!-- 屬性彈窗 -->
        <div id="modal-stats" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-md rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-emerald-400 mb-4">角色屬性</h2>
                <div class="flex justify-between items-center mb-4"><span class="text-sm">可用點數：<strong id="stat-free-pts" class="text-emerald-400 text-lg">0</strong></span></div>
                <div class="space-y-2" id="stat-alloc-list"></div>
                <button onclick="window.closeModal('modal-stats')" class="w-full py-2 bg-slate-700 rounded-lg mt-4">關閉</button>
            </div>
        </div>
        <!-- 技能彈窗 -->
        <div id="modal-skills" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-sky-400 mb-4">技能樹 <span class="text-xs ml-2 bg-sky-950 px-2 py-1 rounded">可用: <span id="skill-free-pts">0</span></span></h2>
                <div class="space-y-2 mb-4" id="skills-list"></div>
                <button onclick="window.upgradeParagon()" class="w-full py-2 bg-gradient-to-r from-rose-600 to-red-600 text-white font-bold rounded-lg mb-2">🔥 巔峰突破 (消耗 10 技能點，永久+1%全屬性)</button>
                <button onclick="window.closeModal('modal-skills')" class="w-full py-2 bg-slate-700 rounded-lg">關閉</button>
            </div>
        </div>
        <!-- 轉生彈窗 -->
        <div id="modal-rebirth" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-purple-400 mb-4">輪迴轉生祭壇</h2>
                <div class="space-y-2 mb-4" id="rebirth-talents-list"></div>
                <button onclick="window.closeModal('modal-rebirth')" class="w-full py-2 bg-slate-700 rounded-lg mt-2">關閉</button>
            </div>
        </div>
        <!-- 裝備彈窗 -->
        <div id="modal-bag" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-amber-400 mb-4">裝備背包</h2>
                <button onclick="window.forgeAllEquip()" class="w-full py-2 bg-purple-700 text-white font-bold rounded-lg mb-4">🔨 一鍵全身強化 MAX</button>
                <button onclick="window.closeModal('modal-bag')" class="w-full py-2 bg-slate-700 rounded-lg">關閉</button>
            </div>
        </div>
        <!-- 商店/傳送彈窗 -->
        <div id="modal-shop" class="hidden fixed inset-0 bg-black/70 z-40 flex items-center justify-center p-4">
            <div class="glass-panel w-full max-w-xl rounded-2xl p-5 shadow-2xl">
                <h2 class="text-lg font-bold text-yellow-300 mb-4">快速傳送陣</h2>
                <div class="grid grid-cols-2 gap-2 mb-4" id="teleport-list"></div>
                <button onclick="window.closeModal('modal-shop')" class="w-full py-2 bg-slate-700 rounded-lg">關閉</button>
            </div>
        </div>
        <!-- 寵物彈窗 -->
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
                    cost += c; count++;
                } else break;
            }
        }
    });
    if (count > 0) {
        sfx.playSlash(); recalcPlayerStats(false); updateHUD();
        showToast(`🔨 全身強化 ${count} 次，消耗 ${cost.toLocaleString()} 金幣`, 'text-emerald-400');
    } else showToast('金幣不足或已滿級', 'text-slate-400');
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

window.teleportTo = (zoneId) => {
    const z = ZONES[zoneId];
    if (state.lv < z.minLv) return showToast(`等級不足！需 Lv.${z.minLv}`, 'text-rose-400');
    player.x = z.spawnX; player.y = z.spawnY; player.targetX = null; player.targetY = null;
    window.closeModal
