// ================= 基礎 UI 與 Toast =================
function showToast(msg, colorClass = 'text-white') {
    const container = document.getElementById('toast-container'), el = document.createElement('div');
    el.className = `glass-panel px-3.5 py-1.5 rounded-full text-xs font-bold shadow-lg ${colorClass} transition-opacity duration-300 pointer-events-auto`;
    el.textContent = msg; container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 2200);
}

function openModal(modalId) {
    closeAllModals(); 
    document.getElementById('modal-backdrop').classList.remove('hidden');
    const m = document.getElementById(modalId); 
    if (m) m.classList.remove('hidden');
    
    // 根據打開的視窗，渲染對應內容
    if (modalId === 'modal-stats') renderStatsModal();
    else if (modalId === 'modal-bag') renderBagModal();
    else if (modalId === 'modal-skills') renderSkillsModal();
    else if (modalId === 'modal-pets') renderPetsModal();
    else if (modalId === 'modal-rebirth') renderRebirthModal();
    else if (modalId === 'modal-shop') renderShopModal();
    else if (modalId === 'modal-daily') renderDaily();
    else if (modalId === 'modal-dungeon') renderDungeon();
}

function closeAllModals() {
    document.getElementById('modal-backdrop').classList.add('hidden');
    ['modal-offline', 'modal-stats', 'modal-bag', 'modal-skills', 'modal-pets', 'modal-rebirth', 'modal-shop', 'modal-daily', 'modal-dungeon'].forEach(id => { 
        const el = document.getElementById(id); 
        if (el) el.classList.add('hidden'); 
    });
}

// ================= 自動模式開關 UI =================
function updateAutoBattleUI() {
    const btn = document.getElementById('btn-auto-battle'), txt = document.getElementById('auto-battle-text');
    txt.textContent = `自動戰鬥: ${player.autoBattle ? '開' : '關'}`;
    btn.className = player.autoBattle ? 'px-2 py-1 rounded bg-rose-900/70 hover:bg-rose-800 border border-rose-500/60 text-rose-200 font-medium transition flex items-center gap-1' : 'px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-medium transition flex items-center gap-1';
}
function toggleAutoBattle() { player.autoBattle = !player.autoBattle; updateAutoBattleUI(); }

function updateAutoSkillUI() {
    const btn = document.getElementById('btn-auto-skill'), txt = document.getElementById('auto-skill-text');
    txt.textContent = `自動技能: ${player.autoSkill ? '開' : '關'}`;
    btn.className = player.autoSkill ? 'px-2 py-1 rounded bg-emerald-950/60 hover:bg-slate-700 border border-emerald-500/60 text-emerald-300 font-medium transition flex items-center gap-1' : 'px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-400 font-medium transition flex items-center gap-1';
}
function toggleAutoSkill() { player.autoSkill = !player.autoSkill; updateAutoSkillUI(); }

function updateAutoLootUI() {
    const btn = document.getElementById('btn-auto-loot'), txt = document.getElementById('auto-loot-text');
    txt.textContent = `自動拾取: ${player.autoLoot ? '開' : '關'}`;
    btn.className = player.autoLoot ? 'px-2 py-1 rounded bg-amber-950/60 hover:bg-slate-700 border border-amber-500/60 text-amber-300 font-medium transition flex items-center gap-1' : 'px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-400 font-medium transition flex items-center gap-1';
}
function toggleAutoLoot() { player.autoLoot = !player.autoLoot; updateAutoLootUI(); }

// ================= 屬性面板 =================
function renderStatsModal() {
    document.getElementById('stat-free-pts').textContent = state.statPoints;
    const defs = [
        { key: 'str', name: '力量 (STR)', desc: '大幅提升物理與技能攻擊力', color: 'text-rose-400' },
        { key: 'agi', name: '敏捷 (AGI)', desc: '提升暴擊率、防禦與移動速度', color: 'text-emerald-400' },
        { key: 'vit', name: '體力 (VIT)', desc: '大幅提升最大生命值與防禦力', color: 'text-amber-400' },
        { key: 'int', name: '智力 (INT)', desc: '提升最大魔力、回魔與攻擊力', color: 'text-sky-400' }
    ];
    document.getElementById('stat-alloc-list').innerHTML = defs.map(d => `
        <div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
            <div>
                <div class="font-bold text-sm ${d.color}">${d.name}: <span class="text-white">${state.stats[d.key]}</span></div>
                <div class="text-[11px] text-slate-400">${d.desc}</div>
            </div>
            <div class="flex gap-1">
                <button onclick="addStat('${d.key}', 1)" ${state.statPoints < 1 ? 'disabled' : ''} class="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-white text-xs font-bold rounded">+1</button>
                <button onclick="addStat('${d.key}', 5)" ${state.statPoints < 1 ? 'disabled' : ''} class="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-30 text-white text-xs font-bold rounded">+5</button>
                <button onclick="addStat('${d.key}', 'all')" ${state.statPoints < 1 ? 'disabled' : ''} class="px-2 py-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-30 text-white text-xs font-bold rounded">全點</button>
            </div>
        </div>
    `).join('');
    document.getElementById('stat-summary').innerHTML = `
        <div>攻擊力：<strong class="text-amber-300">${player.atk.toLocaleString()}</strong></div>
        <div>防禦力：<strong class="text-sky-300">${player.def.toLocaleString()}</strong></div>
        <div>暴擊率：<strong class="text-rose-300">${Math.round(player.crit * 100)}%</strong></div>
        <div>暴擊傷害：<strong class="text-orange-300">${Math.round(player.critDmg * 100)}%</strong></div>
        <div>移動速度：<strong class="text-emerald-300">${player.speed}</strong></div>
        <div>吸血比例：<strong class="text-red-300">${Math.round(player.lifesteal * 100)}%</strong></div>
    `;
}

function addStat(key, amount) {
    if (state.statPoints <= 0) return;
    const pts = amount === 'all' ? state.statPoints : Math.min(state.statPoints, amount);
    if (pts <= 0) return;
    state.stats[key] += pts; 
    state.statPoints -= pts;
    recalcPlayerStats(false); 
    renderStatsModal();
}

function resetStats() {
    if (state.gold < 500) { showToast('金幣不足 500！', 'text-rose-400'); return; }
    state.gold -= 500;
    const baseFloor = Math.min(state.stats.str, state.stats.agi, state.stats.vit, state.stats.int, 5 + (state.rebirthCount || 0) * 2);
    const totalAllocated = (state.stats.str - baseFloor) + (state.stats.agi - baseFloor) + (state.stats.vit - baseFloor) + (state.stats.int - baseFloor);
    state.stats = { str: baseFloor, agi: baseFloor, vit: baseFloor, int: baseFloor };
    state.statPoints += Math.max(0, totalAllocated);
    recalcPlayerStats(false); 
    renderStatsModal(); 
    showToast('屬性點數已重置！', 'text-emerald-300');
}

// ================= 裝備面板 (包含詞綴與套裝) =================
function calcEquipScore(it) { if (!it) return 0; return (it.atk || 0) * 3 + (it.hp || 0) * 0.4 + (it.crit || 0) * 400; }

function renderBagModal() {
    const slotNames = { weapon: '武器欄位', armor: '防具欄位', accessory: '飾品欄位' };
    document.getElementById('equipped-slots').innerHTML = ['weapon', 'armor', 'accessory'].map(slot => {
        const item = state.equipped[slot];
        if (!item) return `<div class="bg-slate-900/70 border border-dashed border-slate-700 rounded-xl p-2.5 text-xs text-slate-500 flex flex-col items-center justify-center min-h-[96px]"><span>${slotNames[slot]}</span><span class="mt-1">未裝備</span></div>`;
        const r = RARITIES[item.rarity], plusLv = item.plus || 0, forgeCost = 5 + plusLv * 5;
        return `<div class="bg-slate-800/90 border-2 ${r.class} rounded-xl p-2.5 text-xs flex flex-col justify-between">
            <div>
                <div class="flex justify-between items-center">
                    <span class="text-[10px] text-slate-400">${slotNames[slot]}</span>
                    ${plusLv > 0 ? `<span class="text-[10px] font-bold text-purple-300 bg-purple-950 px-1.5 rounded">+${plusLv}</span>` : ''}
                </div>
                <div class="font-bold truncate mt-0.5">${item.name}${plusLv > 0 ? ` +${plusLv}` : ''}</div>
                <div class="text-[11px] text-slate-300 mt-1 space-y-0.5">
                    ${item.atk ? `<div>攻擊 +${item.atk}</div>` : ''}
                    ${item.hp ? `<div>生命 +${item.hp}</div>` : ''}
                    ${item.crit ? `<div>暴擊 +${Math.round(item.crit * 100)}%</div>` : ''}
                    ${item.affix ? `<div class="text-emerald-400 font-bold">【詞綴】${EQUIP_AFFIXES.find(a=>a.id===item.affix).desc}</div>` : ''}
                    ${item.setId ? `<div class="text-orange-400 font-bold">【套裝】${SET_DEFINITIONS[item.setId].name}</div>` : ''}
                </div>
            </div>
            <button onclick="forgeEquip('${slot}')" class="mt-2 w-full py-1 bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-xs font-bold rounded border border-purple-700/50 transition">
                <i class="fa-solid fa-hammer mr-1"></i>強化 (${forgeCost} 金幣)
            </button>
        </div>`;
    }).join('');

    document.getElementById('bag-count').textContent = state.bag.length;
    const grid = document.getElementById('bag-grid');
    if (state.bag.length === 0) { grid.innerHTML = `<div class="col-span-full py-12 text-center text-slate-500 text-sm">背包空空如也，快去野外擊殺怪物獲取裝備吧！</div>`; return; }
    
    grid.innerHTML = state.bag.map((item, idx) => {
        const r = RARITIES[item.rarity], curEq = state.equipped[item.slot];
        const isBetter = calcEquipScore(item) > calcEquipScore(curEq), plusLv = item.plus || 0;
        return `<div class="bg-slate-800/90 border ${r.class} rounded-xl p-2.5 text-xs flex flex-col justify-between">
            <div>
                <div class="flex justify-between items-start">
                    <span class="font-bold">${item.name}${plusLv > 0 ? ` +${plusLv}` : ''}</span>
                    ${isBetter ? '<span class="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 rounded">▲提升</span>' : ''}
                </div>
                <div class="text-[10px] text-slate-400 mb-1">Lv.${item.lv || 1} · ${r.name}</div>
                <div class="text-[11px] text-slate-200 space-y-0.5">
                    ${item.atk ? `<div>攻擊 +${item.atk}</div>` : ''}
                    ${item.hp ? `<div>生命 +${item.hp}</div>` : ''}
                    ${item.crit ? `<div>暴擊 +${Math.round(item.crit * 100)}%</div>` : ''}
                    ${item.affix ? `<div class="text-emerald-400 font-bold">【詞綴】${EQUIP_AFFIXES.find(a=>a.id===item.affix).desc}</div>` : ''}
                    ${item.setId ? `<div class="text-orange-400 font-bold">【套裝】${SET_DEFINITIONS[item.setId].name}</div>` : ''}
                </div>
            </div>
            <div class="flex gap-1.5 mt-2 pt-1.5 border-t border-slate-700/60">
                <button onclick="equipItem(${idx})" class="flex-1 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded font-bold transition">裝備</button>
                <button onclick="sellItem(${idx})" class="px-2 py-1 bg-slate-700 hover:bg-rose-600 text-slate-200 rounded transition">賣出</button>
            </div>
        </div>`;
    }).join('');
}

function forgeEquip(slot) {
    const item = state.equipped[slot]; if (!item) return;
    const plusLv = item.plus || 0, cost = 5 + plusLv * 5;
    if (state.gold < cost) { showToast(`金幣不足 ${cost}！`, 'text-rose-400'); return; }
    state.gold -= cost; 
    item.plus = plusLv + 1;
    if (item.atk > 0) item.atk += Math.max(1, Math.floor(item.atk * 0.1));
    if (item.hp > 0) item.hp += Math.max(5, Math.floor(item.hp * 0.1));
    if (item.crit > 0) item.crit = Number((item.crit + 0.002).toFixed(3));
    
    dailyState.forges++; // 任務統計
    
    sfx.playSlash(); 
    recalcPlayerStats(false); 
    renderBagModal();
    showToast(`強化成功！${item.name} 提升至 +${item.plus}`, 'text-emerald-400');
}

function equipItem(idx) {
    const item = state.bag[idx]; if (!item) return;
    const old = state.equipped[item.slot]; 
    state.equipped[item.slot] = item; 
    state.bag.splice(idx, 1); 
    if (old) state.bag.push(old);
    sfx.playLoot(); 
    recalcPlayerStats(false); 
    renderBagModal(); 
    showToast(`已裝備【${item.name}】`, 'text-sky-300');
}

function sellItem(idx) {
    const item = state.bag[idx]; if (!item) return;
    const price = Math.floor((item.atk + item.hp * 0.5) * (1 + (item.plus || 0) * 0.2) + 10);
    state.gold += price; 
    state.bag.splice(idx, 1); 
    sfx.playLoot(); 
    renderBagModal();
    showToast(`已出售，獲得 ${price} 金幣`, 'text-amber-300');
}

function equipBestAll() {
    let count = 0;
    ['weapon', 'armor', 'accessory'].forEach(slot => {
        let bestIdx = -1, bestScore = calcEquipScore(state.equipped[slot]);
        state.bag.forEach((item, idx) => {
            if (item.slot === slot) { const sc = calcEquipScore(item); if (sc > bestScore) { bestScore = sc; bestIdx = idx; } }
        });
        if (bestIdx !== -1) { equipItem(bestIdx); count++; }
    });
    if (count === 0) showToast('目前身上的裝備已是最佳！', 'text-slate-400');
}

function sellWeakEquipment() {
    let count = 0, goldEarned = 0;
    for (let i = state.bag.length - 1; i >= 0; i--) {
        const item = state.bag[i], curEq = state.equipped[item.slot];
        if (calcEquipScore(item) <= calcEquipScore(curEq)) {
            goldEarned += Math.floor((item.atk + item.hp * 0.5) * (1 + (item.plus || 0) * 0.2) + 10);
            state.bag.splice(i, 1); count++;
        }
    }
    if (count > 0) { state.gold += goldEarned; sfx.playLoot(); renderBagModal(); showToast(`已出售 ${count} 件弱裝，獲得 ${goldEarned} 金幣`, 'text-sky-300'); }
    else showToast('背包中沒有弱於當前裝備的物品', 'text-slate-400');
}

function sellTrashEquipment() {
    let count = 0, goldEarned = 0;
    for (let i = state.bag.length - 1; i >= 0; i--) {
        const item = state.bag[i];
        if (item.rarity === 'common' || item.rarity === 'rare') { goldEarned += RARITIES[item.rarity].sell; state.bag.splice(i, 1); count++; }
    }
    if (count > 0) { state.gold += goldEarned; sfx.playLoot(); renderBagModal(); showToast(`已出售 ${count} 件藍白裝，獲得 ${goldEarned} 金幣`, 'text-amber-300'); }
    else showToast('沒有可出售的普通或稀有裝備', 'text-slate-400');
}

// ================= 技能面板 =================
function renderSkillsModal() {
    const maxLv = getMaxSkillLv();
    document.getElementById('skill-free-pts').textContent = state.skillPoints;
    document.getElementById('skill-cap-label').textContent = `Lv.${maxLv}`;
    document.getElementById('skills-list').innerHTML = SKILL_DB.map(s => {
        const lv = state.skills[s.id] || 0, canUp = state.skillPoints > 0 && lv < maxLv;
        return `<div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-slate-900 border border-slate-600 flex items-center justify-center"><i class="fa-solid ${s.icon}" style="color: ${s.color}"></i></div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-bold text-sm text-white">${s.name}</span>
                        <span class="text-xs px-1.5 py-0.5 rounded bg-slate-700 text-amber-300">Lv.${lv}/${maxLv}</span>
                    </div>
                    <p class="text-[11px] text-slate-400 mt-0.5">${s.desc}</p>
                </div>
            </div>
            <div class="flex gap-1.5 shrink-0">
                <button onclick="upgradeSkill('${s.id}')" ${!canUp ? 'disabled' : ''} class="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-30 text-white text-xs font-bold rounded-lg">${lv === 0 ? '學習' : '升級'}</button>
                <button onclick="upgradeSkillMax('${s.id}')" ${!canUp ? 'disabled' : ''} class="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-30 text-slate-900 text-xs font-black rounded-lg">MAX</button>
            </div>
        </div>`;
    }).join('');
}

function getMaxSkillLv() { return 10 + (state.rebirthCount || 0) * 5; }

function upgradeSkill(skillId) {
    const maxLv = getMaxSkillLv(), curLv = state.skills[skillId] || 0;
    if (state.skillPoints <= 0 || curLv >= maxLv) return;
    state.skillPoints--; state.skills[skillId] = curLv + 1; 
    sfx.playLoot(); recalcPlayerStats(false); renderSkillsModal(); initSkillHotbar();
}

function upgradeSkillMax(skillId) {
    const maxLv = getMaxSkillLv(), curLv = state.skills[skillId] || 0;
    if (state.skillPoints <= 0 || curLv >= maxLv) return;
    const upAmount = Math.min(state.skillPoints, maxLv - curLv);
    state.skillPoints -= upAmount;
    state.skills[skillId] = curLv + upAmount;
    sfx.playLoot(); recalcPlayerStats(false); renderSkillsModal(); initSkillHotbar();
}

function convertSkillPoints() {
    if (state.skillPoints < 5) { showToast('需要 5 點技能點才能昇華！', 'text-rose-400'); return; }
    const times = Math.floor(state.skillPoints / 5);
    state.skillPoints -= times * 5; state.crystals += times;
    state.stats.str += times * 2; state.stats.agi += times * 2; state.stats.vit += times * 2; state.stats.int += times * 2;
    sfx.playRebirth(); recalcPlayerStats(false); renderSkillsModal(); showToast(`✨ 昇華成功！獲得 ${times} 水晶與全屬性 +${times * 2}`, 'text-purple-300');
}

// ================= 寵物面板 =================
function renderPetsModal() {
    document.getElementById('pet-count').textContent = state.pets.length;
    document.getElementById('pets-list').innerHTML = state.pets.map((pet, idx) => {
        const pInfo = PET_TYPES.find(t => t.id === pet.typeId), isActive = pet.uid === state.activePetUid;
        return `<div class="bg-slate-800/80 p-3 rounded-xl border ${isActive ? 'border-pink-500' : 'border-slate-700'} flex justify-between items-center">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-xl">${pInfo.icon}</div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-bold text-sm text-white">${pInfo.name}</span>
                        <span class="text-xs text-pink-300 bg-pink-950/50 px-1.5 py-0.5 rounded">Lv.${pet.lv}</span>
                    </div>
                    <p class="text-[11px] text-slate-400 mt-0.5">${pInfo.desc}</p>
                </div>
            </div>
            <div class="flex flex-col gap-1 shrink-0">
                <button onclick="selectActivePet('${pet.uid}')" class="px-3 py-1 rounded-lg text-xs font-bold ${isActive ? 'bg-pink-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}">${isActive ? '出戰中' : '出戰'}</button>
                ${!isActive ? `<button onclick="releasePet(${idx})" class="text-[10px] text-rose-400 hover:underline mt-1">放生(+100金)</button>` : ''}
            </div>
        </div>`;
    }).join('');
}

function selectActivePet(uid) { state.activePetUid = uid; recalcPlayerStats(false); renderPetsModal(); sfx.playLoot(); }
function releasePet(idx) { if (state.pets[idx].uid === state.activePetUid) return; state.pets.splice(idx, 1); state.gold += 100; renderPetsModal(); }
function hatchPetEgg() {
    if (state.pets.length >= MAX_PETS) { showToast(`寵物已滿 (${MAX_PETS}隻)！`, 'text-rose-400'); return; }
    if (state.gold < 300) { showToast('金幣不足 300！', 'text-rose-400'); return; }
    state.gold -= 300; sfx.playLoot();
    const pick = PET_TYPES[Math.floor(Math.random() * PET_TYPES.length)];
    state.pets.push({ uid: 'pet_' + Date.now(), typeId: pick.id, lv: 1, exp: 0 });
    renderPetsModal(); showToast(`🎉 成功孵化出【${pick.name}】！`, 'text-pink-300');
}

// ================= 轉生面板 =================
function renderRebirthModal() {
    document.getElementById('rb-count').textContent = `${state.rebirthCount} 次`;
    document.getElementById('rb-bonus').textContent = `+${state.rebirthCount * 25}% 全屬性`;
    const canRebirth = state.lv >= 10, crystals = canRebirth ? Math.floor((state.lv - 8) * 1.5) : 0;
    document.getElementById('rb-preview').textContent = canRebirth ? `預計獲得 ${crystals} 靈魂水晶` : '需達到 Lv.10';
    document.getElementById('btn-do-rebirth').disabled = !canRebirth;

    // 1. 基礎天賦
    document.getElementById('rebirth-talents-list').innerHTML = REBIRTH_TALENTS.map(t => {
        const curLv = state.rebirthTalents[t.id] || 0, cost = t.costBase + Math.floor(curLv / 3);
        const canBuy = state.crystals >= cost && curLv < t.maxLv;
        return `<div class="bg-slate-800/80 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
            <div><div class="font-bold text-xs text-purple-300">${t.name} <span class="text-white">(Lv.${curLv}/${t.maxLv})</span></div><div class="text-[11px] text-slate-400 mt-0.5">${t.desc}</div></div>
            <div class="flex gap-1.5 shrink-0 ml-2">
                <button onclick="upgradeRebirthTalent('${t.id}', ${cost})" ${!canBuy ? 'disabled' : ''} class="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 text-white text-xs font-bold rounded-lg shadow"><i class="fa-solid fa-gem mr-1"></i>${cost}</button>
                <button onclick="upgradeRebirthTalentMax('${t.id}')" ${curLv >= t.maxLv || state.crystals < (t.costBase + Math.floor(curLv/3)) ? 'disabled' : ''} class="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-30 text-slate-900 text-xs font-black rounded-lg shadow">MAX</button>
            </div>
        </div>`;
    }).join('');

    // 2. 遠古遺物 (加上 || [] 防呆)
    const relicList = document.getElementById('soul-relics-list');
    if(relicList) relicList.innerHTML = SOUL_RELICS.map(r => {
        const owned = (state.soulRelics || []).includes(r.id);
        return `<div class="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700 flex justify-between items-center">
            <div><div class="font-bold text-xs ${owned ? 'text-emerald-400' : 'text-slate-300'}">${r.icon} ${r.name}</div><div class="text-[10px] text-slate-400 mt-0.5">${r.desc}</div></div>
            <button onclick="buySoulRelic('${r.id}')" ${owned ? 'disabled' : ''} class="px-2.5 py-1 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-30 text-white text-xs font-bold rounded shrink-0 ml-2">${owned ? '已收藏' : `${r.cost} 💎`}</button>
        </div>`;
    }).join('');

    // 3. 無盡祝福
    const endlessList = document.getElementById('endless-blessings-list');
    if(endlessList) endlessList.innerHTML = ENDLESS_BLESSINGS.map(b => {
        const lv = state.endlessBlessings[b.id] || 0, cost = 10 + lv * 3;
        return `<div class="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700 flex justify-between items-center">
            <div><div class="font-bold text-xs text-amber-300">${b.icon} ${b.name} <span class="text-white">Lv.${lv}</span></div><div class="text-[10px] text-slate-400 mt-0.5">${b.desc}</div></div>
            <button onclick="upgradeEndlessBlessing('${b.id}')" ${state.crystals < cost ? 'disabled' : ''} class="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-30 text-white text-xs font-bold rounded shrink-0 ml-2">${cost} 💎</button>
        </div>`;
    }).join('');

    // 4. 靈魂外觀 (加上 || [] 防呆)
    const cosmeticList = document.getElementById('soul-cosmetics-list');
    if(cosmeticList) cosmeticList.innerHTML = SOUL_COSMETICS.map(c => {
        const owned = (state.soulCosmetics || []).includes(c.id), active = state.activeSoulCosmetic === c.id;
        return `<div class="bg-slate-800/80 p-2 rounded-lg border ${active ? 'border-pink-500 shadow-[0_0_10px_rgba(244,114,182,0.3)]' : 'border-slate-700'} flex flex-col items-center gap-1 relative overflow-hidden">
            <div class="text-xl">${c.icon}</div>
            <div class="text-[11px] font-bold text-center ${owned ? 'text-pink-300' : 'text-slate-300'}">${c.name}</div>
            <div class="text-[9px] text-emerald-400 font-bold text-center">${c.desc}</div>
            <button onclick="buyOrEquipCosmetic('${c.id}')" class="w-full mt-1 py-1 ${owned ? (active ? 'bg-pink-600' : 'bg-slate-600 hover:bg-slate-500') : 'bg-fuchsia-700 hover:bg-fuchsia-600'} text-white text-[10px] font-bold rounded transition">
                ${active ? '使用中' : (owned ? '裝備' : `${c.cost} 💎`)}
            </button>
        </div>`;
    }).join('');
}

// 確保購買時，如果陣列不存在則初始化
function buySoulRelic(id) {
    const r = SOUL_RELICS.find(x => x.id === id);
    if (!r) return;
    if (!state.soulRelics) state.soulRelics = []; // 防呆
    if (state.soulRelics.includes(id) || state.crystals < r.cost) return;
    
    state.crystals -= r.cost; state.soulRelics.push(id);
    sfx.playRebirth(); recalcPlayerStats(false); renderRebirthModal(); showToast(`獲得遠古遺物：${r.name}`, 'text-cyan-300');
}

// 確保購買/裝備外觀時，重新計算屬性
function buyOrEquipCosmetic(id) {
    const c = SOUL_COSMETICS.find(x => x.id === id);
    if (!c) return;
    if (!state.soulCosmetics) state.soulCosmetics = []; // 防呆

    if (!state.soulCosmetics.includes(id)) {
        if (state.crystals < c.cost) return showToast('靈魂水晶不足！', 'text-rose-400');
        state.crystals -= c.cost; state.soulCosmetics.push(id);
        showToast(`解鎖外觀：${c.name}`, 'text-pink-300');
    }
    state.activeSoulCosmetic = id;
    sfx.playLoot(); 
    recalcPlayerStats(false); // 立即套用屬性
    renderRebirthModal();
}

// 確保購買/裝備外觀時，重新計算屬性
function buyOrEquipCosmetic(id) {
    const c = SOUL_COSMETICS.find(x => x.id === id);
    if (!c) return;
    if (!state.soulCosmetics.includes(id)) {
        if (state.crystals < c.cost) return showToast('靈魂水晶不足！', 'text-rose-400');
        state.crystals -= c.cost; state.soulCosmetics.push(id);
        showToast(`解鎖外觀：${c.name}`, 'text-pink-300');
    }
    state.activeSoulCosmetic = id;
    sfx.playLoot(); 
    recalcPlayerStats(false); // 立即套用屬性
    renderRebirthModal();
}

function upgradeRebirthTalent(id, cost) {
    if (state.crystals < cost) return;
    state.crystals -= cost; state.rebirthTalents[id]++;
    sfx.playLoot(); recalcPlayerStats(false); renderRebirthModal();
}

function upgradeRebirthTalentMax(id) {
    const t = REBIRTH_TALENTS.find(x => x.id === id);
    let curLv = state.rebirthTalents[id] || 0, upgraded = false;
    while (curLv < t.maxLv) {
        const cost = t.costBase + Math.floor(curLv / 3);
        if (state.crystals >= cost) { state.crystals -= cost; state.rebirthTalents[id]++; curLv++; upgraded = true; } else break;
    }
    if (upgraded) { sfx.playLoot(); recalcPlayerStats(false); renderRebirthModal(); }
}

function buySoulRelic(id) {
    const r = SOUL_RELICS.find(x => x.id === id);
    if (!r || state.soulRelics.includes(id) || state.crystals < r.cost) return;
    state.crystals -= r.cost; state.soulRelics.push(id);
    sfx.playRebirth(); recalcPlayerStats(false); renderRebirthModal(); showToast(`獲得遠古遺物：${r.name}`, 'text-cyan-300');
}

function upgradeEndlessBlessing(id) {
    const lv = state.endlessBlessings[id] || 0, cost = 10 + lv * 3;
    if (state.crystals < cost) return;
    state.crystals -= cost; state.endlessBlessings[id] = lv + 1;
    sfx.playRebirth(); recalcPlayerStats(false); renderRebirthModal();
}

function buyOrEquipCosmetic(id) {
    const c = SOUL_COSMETICS.find(x => x.id === id);
    if (!c) return;
    if (!state.soulCosmetics.includes(id)) {
        if (state.crystals < c.cost) return;
        state.crystals -= c.cost; state.soulCosmetics.push(id);
        showToast(`解鎖外觀：${c.name}`, 'text-pink-300');
    }
    state.activeSoulCosmetic = id;
    sfx.playLoot(); renderRebirthModal();
}

function performRebirth() {
    if (state.lv < 10) return;
    const crystals = Math.floor((state.lv - 8) * 1.5);
    state.crystals += crystals; state.rebirthCount++; state.lv = 1; state.exp = 0;
    state.stats = { str: 5, agi: 5, vit: 5, int: 5 }; state.statPoints = 5 + state.rebirthCount * 3;
    
    player.x = ZONES.village.spawnX; player.y = ZONES.village.spawnY;
    recalcPlayerStats(true); renderRebirthModal(); saveGame(false);
    sfx.playRebirth(); triggerScreenShake(10); spawnParticles(player.x, player.y, '#c084fc', 50);
    showToast(`✨ 轉生成功！獲得 ${crystals} 顆靈魂水晶！`, 'text-purple-300');
}

// ================= 商店與傳送面板 =================
function renderShopModal() {
    document.getElementById('teleport-list').innerHTML = Object.values(ZONES).map(z => {
        const locked = state.lv < z.minLv;
        return `<button onclick="teleportTo('${z.id}')" class="p-2.5 rounded-xl bg-slate-800 border border-slate-600 text-left transition ${locked ? 'opacity-50 cursor-not-allowed border-rose-900/50' : 'hover:bg-slate-700'}">
            <div class="font-bold text-xs ${locked ? 'text-slate-400' : 'text-white'}">${z.name}</div>
            <div class="text-[10px] mt-0.5 ${locked ? 'text-rose-400 font-bold' : 'text-emerald-400'}">${locked ? `🔒 需 Lv.${z.minLv}` : z.lvRange}</div>
        </button>`;
    }).join('');
}

function teleportTo(zoneId) {
    const z = ZONES[zoneId]; if (!z) return;
    if (state.lv < z.minLv) { showToast(`等級不足！需要達到 Lv.${z.minLv} 才能進入【${z.name}】`, 'text-rose-400'); return; }
    player.x = z.spawnX; player.y = z.spawnY; player.targetX = null; player.targetY = null;
    petEntity.x = player.x - 30; petEntity.y = player.y;
    closeAllModals(); sfx.playHeal(); spawnParticles(player.x, player.y, '#38bdf8', 30);
    showToast(`已傳送至【${z.name}】`, 'text-sky-300');
}

function buyPotion() {
    if (state.gold < 50) { showToast('金幣不足 50！', 'text-rose-400'); return; }
    state.gold -= 50; recalcPlayerStats(true); sfx.playHeal(); showToast('生命與魔力已全滿！', 'text-emerald-400');
}

function buyMysteryBox() {
    if (state.gold < 250) { showToast('金幣不足 250！', 'text-rose-400'); return; }
    if (state.bag.length >= 30) { showToast('背包已滿！', 'text-rose-400'); return; }
    state.gold -= 250;
    const roll = Math.random(), rarity = roll < 0.2 ? 'legendary' : (roll < 0.6 ? 'epic' : 'rare');
    const rInfo = RARITIES[rarity], tpl = EQUIP_TEMPLATES[Math.floor(Math.random() * EQUIP_TEMPLATES.length)];
    const baseName = tpl.names[Math.floor(Math.random() * tpl.names.length)];
    const prefix = EQUIP_PREFIXES[Math.min(EQUIP_PREFIXES.length - 1, Math.floor(state.lv / 10))];
    const scale = (1 + state.lv * 0.28) * rInfo.mult;
    const eq = { id: 'eq_' + Math.random().toString(36).slice(2, 10), name: `${prefix}${baseName}`, slot: tpl.slot, rarity: rarity, lv: state.lv,
        atk: tpl.baseAtk ? Math.max(1, Math.floor(tpl.baseAtk * scale)) : 0, hp: tpl.baseHp ? Math.max(5, Math.floor(tpl.baseHp * scale)) : 0,
        crit: tpl.baseCrit ? Number(Math.min(0.35, tpl.baseCrit * rInfo.mult).toFixed(2)) : 0, plus: 0, affix: null, setId: null };
    state.bag.push(eq); sfx.playLoot(); showToast(`🎁 開出【${rInfo.name}】${eq.name}！`, rInfo.class.split(' ')[1]);
}

function hardResetGame() {
    if (!confirm('確定要清除所有存檔並重新開始嗎？此操作無法復原！')) return;
    localStorage.removeItem(SAVE_KEY); localStorage.removeItem(SAVE_BACKUP_KEY); state = defaultSaveState();
    monsters = []; projectiles = []; groundItems = []; particles = []; floatingTexts = [];
    player.autoBattle = false; player.autoSkill = false; player.autoLoot = false;
    player.targetX = null; player.targetY = null; player.windStepTimer = 0; player.attackTimer = 0;
    Object.keys(player.skillCooldowns).forEach(k => player.skillCooldowns[k] = 0);
    petEntity.x = 565; petEntity.y = 620; petEntity.attackTimer = 0; petEntity.healTimer = 0;
    player.x = ZONES.village.spawnX; player.y = ZONES.village.spawnY;
    recalcPlayerStats(true); updateAutoBattleUI(); updateAutoSkillUI(); updateAutoLootUI(); closeAllModals(); maintainMonsters();
    showToast('已重置存檔，開始全新冒險！', 'text-amber-300');
}

// ================= 每日任務與成就面板 =================
function renderDaily() {
    document.getElementById('daily-list').innerHTML = DAILY_TASKS.map(t => {
        let prog = t.id === 'kill' ? dailyState.kills : t.id === 'forge' ? dailyState.forges : dailyState.bosses;
        let done = prog >= t.target;
        let claimed = dailyState.claimed.includes(t.id);
        return `<div class="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
            <div>
                <div class="font-bold text-xs ${done ? 'text-teal-300' : 'text-slate-300'}">${t.name} (${Math.min(prog, t.target)}/${t.target})</div>
                <div class="text-[10px] text-slate-400 mt-0.5">獎勵: ${t.reward.crystals} 水晶, ${t.reward.gold} 金幣</div>
            </div>
            <button onclick="claimDaily('${t.id}')" ${!done || claimed ? 'disabled' : ''} class="px-2.5 py-1 bg-teal-600 disabled:opacity-30 text-white text-xs rounded">${claimed ? '已領取' : '領取'}</button>
        </div>`;
    }).join('');

    document.getElementById('ach-list').innerHTML = ACHIEVEMENTS.map(a => {
        let prog = a.id === 'a_kill_1000' ? achState.killTotal : a.id === 'a_level_50' ? achState.maxLv : achState.rebirthTotal;
        let done = prog >= a.target;
        let claimed = achState.claimed.includes(a.id);
        return `<div class="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
            <div>
                <div class="font-bold text-xs ${done ? 'text-purple-300' : 'text-slate-300'}">${a.name}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">${a.desc} (${Math.min(prog, a.target)}/${a.target})</div>
            </div>
            <button onclick="claimAch('${a.id}')" ${!done || claimed ? 'disabled' : ''} class="px-2.5 py-1 bg-purple-600 disabled:opacity-30 text-white text-xs rounded">${claimed ? '已領取' : '領取'}</button>
        </div>`;
    }).join('');
}

function claimDaily(id) {
    const t = DAILY_TASKS.find(x => x.id === id);
    if (!t || dailyState.claimed.includes(id)) return;
    dailyState.claimed.push(id);
    state.crystals += t.reward.crystals; state.gold += t.reward.gold;
    sfx.playLoot(); renderDaily(); showToast('任務獎勵已領取！', 'text-teal-300');
}

function claimAch(id) {
    const a = ACHIEVEMENTS.find(x => x.id === id);
    if (!a || achState.claimed.includes(id)) return;
    achState.claimed.push(id);
    state.crystals += a.reward.crystals;
    sfx.playRebirth(); renderDaily(); showToast('成就達成！獲得獎勵', 'text-purple-300');
}

function checkAchievements() {
    if (state.lv > achState.maxLv) achState.maxLv = state.lv;
    if (state.rebirthCount > achState.rebirthTotal) achState.rebirthTotal = state.rebirthCount;
}

// ================= HUD 更新與技能快捷欄 =================
function updateHUD() {
    document.getElementById('ui-lv').textContent = state.lv;
    document.getElementById('ui-rebirth').textContent = `${state.rebirthCount}轉`;
    document.getElementById('ui-zone-name').textContent = currentZone.name;
    document.getElementById('ui-hp-text').textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    document.getElementById('ui-hp-bar').style.width = `${Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100))}%`;
    document.getElementById('ui-mp-text').textContent = `${Math.ceil(player.mp)} / ${player.maxMp}`;
    document.getElementById('ui-mp-bar').style.width = `${Math.max(0, Math.min(100, (player.mp / player.maxMp) * 100))}%`;
    const reqExp = getExpRequired(state.lv);
    document.getElementById('ui-exp-text').textContent = `${state.exp.toLocaleString()} / ${reqExp.toLocaleString()}`;
    document.getElementById('ui-exp-bar').style.width = `${Math.min(100, (state.exp / reqExp) * 100)}%`;
    document.getElementById('ui-gold').textContent = state.gold.toLocaleString();
    document.getElementById('ui-crystals').textContent = state.crystals.toLocaleString();
    const bStat = document.getElementById('badge-stat-pts');
    if (state.statPoints > 0) { bStat.textContent = state.statPoints; bStat.classList.remove('hidden'); } else bStat.classList.add('hidden');
    const bSkill = document.getElementById('badge-skill-pts');
    if (state.skillPoints > 0) { bSkill.textContent = state.skillPoints; bSkill.classList.remove('hidden'); } else bSkill.classList.add('hidden');
    
    SKILL_DB.filter(s => s.type === 'active').forEach(s => {
        const el = document.getElementById(`cd-${s.id}`);
        if (el) el.style.height = `${(player.skillCooldowns[s.id] / (s.cd * Math.max(0.35, 1 - state.rebirthTalents.rb_haste * 0.005))) * 100}%`;
    });
}

function initSkillHotbar() {
    const hb = document.getElementById('skill-hotbar'); hb.innerHTML = '';
    SKILL_DB.filter(s => s.type === 'active').forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 flex flex-col items-center justify-center relative overflow-hidden active:scale-95 transition';
        btn.onclick = () => castSkill(s.id);
        btn.innerHTML = `<i class="fa-solid ${s.icon} text-lg" style="color: ${s.color}"></i><span class="text-[10px] text-slate-400 font-bold mt-0.5">${s.key}</span><div id="cd-${s.id}" class="cd-overlay" style="height: 0%"></div>`;
        hb.appendChild(btn);
    });
}
