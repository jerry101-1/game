import { state, player } from './state.js';
import { SKILL_DB, REBIRTH_TALENTS, ZONES, PET_TYPES } from './config.js';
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
    `;
}

window.closeModal = (id) => document.getElementById(id).classList.add('hidden');
window.openModal = (id) => {
    document.getElementById(id).classList.remove('hidden');
    if (id === 'modal-skills') renderSkills();
    if (id === 'modal-rebirth') renderRebirth();
};

window.upgradeParagon = () => {
    if (state.skillPoints < 10) return showToast('技能點不足 10 點！', 'text-rose-400');
    state.skillPoints -= 10;
    state.paragonLevel = (state.paragonLevel || 0) + 1;
    sfx.playRebirth();
    recalcPlayerStats(false);
    renderSkills(); updateHUD();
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
    state.skillPoints -= up;
    state.skills[id] += up;
    sfx.playLoot(); recalcPlayerStats(false); renderSkills(); updateHUD();
};

window.upgradeTalentMax = (id) => {
    const t = REBIRTH_TALENTS.find(x => x.id === id);
    let curLv = state.rebirthTalents[id] || 0;
    while (curLv < t.maxLv) {
        const cost = t.costBase + Math.floor(curLv / 3);
        if (state.crystals >= cost) {
            state.crystals -= cost; state.rebirthTalents[id]++; curLv++;
        } else break;
    }
    sfx.playLoot(); recalcPlayerStats(false); renderRebirth(); updateHUD();
};

function renderSkills() {
    document.getElementById('skill-free-pts').textContent = state.skillPoints;
    document.getElementById('skills-list').innerHTML = SKILL_DB.map(s => {
        const lv = state.skills[s.id] || 0, maxLv = 10 + state.rebirthCount * 5;
        return `<div class="bg-slate-800 p-3 rounded-xl flex justify-between items-center">
            <div><div class="font-bold text-sm">${s.name} <span class="text-xs text-amber-300">Lv.${lv}/${maxLv}</span></div></div>
            <div class="flex gap-2">
                <button onclick="window.upgradeSkillMax('${s.id}')" class="px-3 py-1 bg-amber-500 text-slate-900 text-xs font-bold rounded-lg">MAX</button>
            </div>
        </div>`;
    }).join('');
}

function renderRebirth() {
    document.getElementById('rebirth-talents-list').innerHTML = REBIRTH_TALENTS.map(t => {
        const lv = state.rebirthTalents[t.id] || 0;
        return `<div class="bg-slate-800 p-3 rounded-xl flex justify-between items-center">
            <div><div class="font-bold text-sm text-purple-300">${t.name} <span class="text-xs text-white">Lv.${lv}/${t.maxLv}</span></div></div>
            <div class="flex gap-2">
                <button onclick="window.upgradeTalentMax('${t.id}')" class="px-3 py-1 bg-amber-500 text-slate-900 text-xs font-bold rounded-lg">MAX</button>
            </div>
        </div>`;
    }).join('');
}

// 生成底部技能快捷欄
export function initSkillHotbar() {
    const hb = document.getElementById('skill-hotbar');
    if (!hb) return;
    hb.innerHTML = '';
    // 篩選出主動技能並生成按鈕
    SKILL_DB.filter(s => s.type === 'active').forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 flex flex-col items-center justify-center relative overflow-hidden active:scale-95 transition';
        // 點擊按鈕時，觸發 castSkill
        btn.onclick = () => window.castSkill(s.id);
        btn.innerHTML = `
            <i class="fa-solid ${s.icon} text-lg" style="color: ${s.color}"></i>
            <span class="text-[10px] text-slate-400 font-bold mt-0.5">${s.key}</span>
            <div id="cd-${s.id}" class="cd-overlay" style="height: 0%"></div>
        `;
        hb.appendChild(btn);
    });
}
