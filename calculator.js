import { skyrimEnchantments } from './enchantments.js';
import {
    skillMultiplierFromS,
    resolveSkillAndPotion,
    computeMagnitude
} from './enchanting-math.js';

document.addEventListener('DOMContentLoaded', () => {
    const db = skyrimEnchantments;
    if (!db?.weapon?.length || !db?.apparel?.length) {
        console.error('skyrimEnchantments data is missing or invalid.');
        return;
    }

    const elements = {
        calcType: document.getElementById('calc-type'),
        enchantmentSelect: document.getElementById('enchantment-select'),
        skillDisplay: document.getElementById('skill-display'),
        enchantingSkill: document.getElementById('enchanting-skill'),
        potionMagnitude: document.getElementById('potion-magnitude'),
        soulGem: document.getElementById('soul-gem'),
        soulGemGroup: document.querySelector('#soul-gem')?.closest('.form-group'),
        enchanterRank: document.getElementById('enchanter-rank'),

        perkInsightful: document.getElementById('perk-insightful'),
        perkCorpus: document.getElementById('perk-corpus'),
        perkFire: document.getElementById('perk-fire'),
        perkFrost: document.getElementById('perk-frost'),
        perkStorm: document.getElementById('perk-storm'),

        destFire: document.getElementById('dest-fire'),
        destFrost: document.getElementById('dest-frost'),
        destShock: document.getElementById('dest-shock'),

        effectSeeker: document.getElementById('effect-seeker'),
        effectAhzidal: document.getElementById('effect-ahzidal'),
        unofficialPatch: document.getElementById('unofficial-patch'),

        netMagnitude: document.getElementById('net-magnitude'),
        netMagnitudeLabel: document.getElementById('net-magnitude-label'),
        resultFixedWrap: document.getElementById('result-fixed-wrap'),
        netMagnitudeFixed: document.getElementById('net-magnitude-fixed'),
        netMagnitudeFixedHint: document.getElementById('net-magnitude-fixed-hint'),
        breakdownGrid: document.getElementById('breakdown-grid'),
        destructionPerksSection: document.getElementById('destruction-perks')
    };

    function setupEventListeners() {
        const inputs = Object.values(elements).filter(
            (el) => el && (el.tagName === 'INPUT' || el.tagName === 'SELECT')
        );

        inputs.forEach((input) => {
            input.addEventListener('input', updateCalculation);
        });

        elements.enchantingSkill.addEventListener('input', (e) => {
            elements.skillDisplay.textContent = e.target.value;
        });

        elements.calcType.addEventListener('change', (e) => {
            populateEnchantmentsDropdown(e.target.value);
            updateUIForType(e.target.value);
            updateCalculation();
        });

        elements.enchantmentSelect.addEventListener('change', () => {
            updateCalculation();
        });
    }

    function populateEnchantmentsDropdown(type) {
        const list = type === 'weapon' ? db.weapon : db.apparel;
        elements.enchantmentSelect.innerHTML = '';
        list.forEach((ench, index) => {
            const option = document.createElement('option');
            option.value = String(index);
            option.textContent = `${ench.name} (Base: ${ench.base})`;
            elements.enchantmentSelect.appendChild(option);
        });
    }

    function updateUIForType(type) {
        if (type === 'weapon') {
            elements.destructionPerksSection.style.display = 'flex';
            if (elements.soulGemGroup) {
                elements.soulGemGroup.querySelector('label')?.setAttribute(
                    'title',
                    'Soul size affects weapon charges, not maximum effect magnitude (UESP).'
                );
            }
        } else {
            elements.destructionPerksSection.style.display = 'none';
            if (elements.soulGemGroup) {
                elements.soulGemGroup.querySelector('label')?.removeAttribute('title');
            }
        }
    }

    function getSelectedEnchantment() {
        const type = elements.calcType.value;
        const list = type === 'weapon' ? db.weapon : db.apparel;
        const index = parseInt(elements.enchantmentSelect.value, 10);
        return list[Number.isFinite(index) ? index : 0] || list[0];
    }

    function disableIrrelevantPerks(ench) {
        const allPerks = [
            'perk-insightful',
            'perk-corpus',
            'perk-fire',
            'perk-frost',
            'perk-storm',
            'dest-fire',
            'dest-frost',
            'dest-shock'
        ];
        allPerks.forEach((p) => {
            const el = document.getElementById(p);
            if (el) {
                const label = el.closest('label');
                if (ench.perks.includes(p)) {
                    el.disabled = false;
                    if (label) label.style.opacity = '1';
                } else {
                    el.disabled = true;
                    el.checked = false;
                    if (label) label.style.opacity = '0.3';
                }
            }
        });
    }

    function appendBreakdownRow(fragment, name, value) {
        const row = document.createElement('div');
        row.className = 'breakdown-row';
        const left = document.createElement('span');
        left.textContent = name;
        const right = document.createElement('span');
        right.className = 'breakdown-value';
        right.textContent = value;
        row.appendChild(left);
        row.appendChild(right);
        fragment.appendChild(row);
    }

    function updateCalculation() {
        const type = elements.calcType.value;
        const ench = getSelectedEnchantment();
        if (!ench) return;

        disableIrrelevantPerks(ench);

        const baseMag = ench.base;
        const baseSkill = parseFloat(elements.enchantingSkill.value) || 0;
        const potionMag = parseFloat(elements.potionMagnitude.value) || 0;
        const soulGem = parseFloat(elements.soulGem.value) || 1.0;
        const enchanterRank = parseFloat(elements.enchanterRank.value) || 0;
        const hasUnofficialPatch = elements.unofficialPatch.checked;
        const hasAhzidal = elements.effectAhzidal.checked;
        const hasSeeker = elements.effectSeeker.checked;

        const { skillForMultiplier, potionMultiplier } = resolveSkillAndPotion({
            baseSkill,
            potionMag,
            hasAhzidal,
            hasUnofficialPatch
        });
        const skillMultiplier = skillMultiplierFromS(skillForMultiplier);

        let specificPerkModifier = 0;
        if (ench.perks.includes('perk-insightful') && elements.perkInsightful.checked) specificPerkModifier += 0.25;
        if (ench.perks.includes('perk-corpus') && elements.perkCorpus.checked) specificPerkModifier += 0.25;
        if (ench.perks.includes('perk-fire') && elements.perkFire.checked) specificPerkModifier += 0.25;
        if (ench.perks.includes('perk-frost') && elements.perkFrost.checked) specificPerkModifier += 0.25;
        if (ench.perks.includes('perk-storm') && elements.perkStorm.checked) specificPerkModifier += 0.25;

        const multSoul = soulGem;
        const multEnchanter = 1 + enchanterRank;
        const multSpecific = 1 + specificPerkModifier;
        const multSeeker = 1 + (hasSeeker ? 0.1 : 0);

        let destructPerkModifier = 0;
        if (type === 'weapon') {
            if (ench.perks.includes('dest-fire') && elements.destFire.checked) destructPerkModifier += 0.5;
            if (ench.perks.includes('dest-frost') && elements.destFrost.checked) destructPerkModifier += 0.5;
            if (ench.perks.includes('dest-shock') && elements.destShock.checked) destructPerkModifier += 0.5;
        }
        const multDestruction = 1 + destructPerkModifier;

        const fragment = document.createDocumentFragment();

        appendBreakdownRow(fragment, ench.baseLabel || 'Base Magnitude', String(baseMag));

        if (type === 'apparel') {
            appendBreakdownRow(fragment, 'Soul Gem Ext.', `${multSoul}x`);
        } else {
            appendBreakdownRow(
                fragment,
                'Soul gem (max magnitude)',
                '— (affects charges only)'
            );
        }

        appendBreakdownRow(fragment, 'Skill Multiplier', `${skillMultiplier.toFixed(4)}x`);

        if (hasUnofficialPatch && potionMag > 0) {
            appendBreakdownRow(fragment, 'Potion Mod', `${potionMultiplier}x`);
        } else if (!hasUnofficialPatch && potionMag > 0) {
            appendBreakdownRow(fragment, 'Fortify Enchanting', 'In effective skill (vanilla)');
        }

        appendBreakdownRow(fragment, 'Enchanter Perk', `${multEnchanter}x`);
        if (multSpecific > 1) appendBreakdownRow(fragment, 'Specific Perks', `${multSpecific}x`);
        if (multSeeker > 1) appendBreakdownRow(fragment, 'Seeker of Sorc.', `${multSeeker}x`);

        const result = computeMagnitude({
            itemType: type,
            baseMag,
            soulMult: multSoul,
            skillMultiplier,
            potionMultiplier,
            enchanterMult: multEnchanter,
            specificMult: multSpecific,
            seekerMult: multSeeker,
            destructionMult: multDestruction
        });

        if (type === 'weapon' && multDestruction > 1 && result.preDestruction != null) {
            appendBreakdownRow(fragment, 'Pre-Destruction', String(result.preDestruction));
            appendBreakdownRow(fragment, 'Destruction', `${multDestruction}x`);
        }

        const fixed = ench.fixedSecondary;
        if (fixed) {
            appendBreakdownRow(
                fragment,
                `${fixed.label} (fixed)`,
                `+${fixed.percent}% (does not scale with skill/soul/perks)`
            );
        }

        const formattedMagnitude = result.net;

        const totalRow = document.createElement('div');
        totalRow.className = 'breakdown-row total';
        totalRow.style.marginTop = '10px';
        totalRow.style.paddingTop = '10px';
        totalRow.style.borderTop = '1px solid rgba(255,255,255,0.2)';
        const totalLeft = document.createElement('span');
        totalLeft.textContent = fixed ? 'School line (floor)' : 'Final Output (Floor)';
        const totalRight = document.createElement('span');
        totalRight.className = 'breakdown-value';
        totalRight.textContent = String(formattedMagnitude);
        totalRow.appendChild(totalLeft);
        totalRow.appendChild(totalRight);
        fragment.appendChild(totalRow);

        elements.netMagnitude.textContent = String(formattedMagnitude);
        if (elements.netMagnitudeLabel) {
            elements.netMagnitudeLabel.textContent = fixed
                ? 'Fortify school (scaled magnitude)'
                : 'Net Magnitude';
        }
        if (elements.resultFixedWrap && elements.netMagnitudeFixed && elements.netMagnitudeFixedHint) {
            if (fixed) {
                elements.resultFixedWrap.hidden = false;
                elements.netMagnitudeFixed.textContent = `+${fixed.percent}% ${fixed.label}`;
                elements.netMagnitudeFixedHint.textContent =
                    'Second effect on this enchant; magnitude fixed (UESP)';
            } else {
                elements.resultFixedWrap.hidden = true;
                elements.netMagnitudeFixed.textContent = '';
                elements.netMagnitudeFixedHint.textContent = '';
            }
        }

        elements.netMagnitude.style.transform = 'scale(1.1)';
        elements.netMagnitude.style.color = '#fff';
        setTimeout(() => {
            elements.netMagnitude.style.transform = 'scale(1)';
            elements.netMagnitude.style.color = '';
        }, 150);

        elements.breakdownGrid.replaceChildren(fragment);
    }

    populateEnchantmentsDropdown('apparel');
    updateUIForType('apparel');
    setupEventListeners();
    updateCalculation();
});
