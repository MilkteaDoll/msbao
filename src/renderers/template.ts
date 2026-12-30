import type { CharacterBasicDto } from 'maplestory-openapi/tms';
import type { Equipment, EquipmentSection } from '../services/equipment';
import { styles } from './styles';

const stats = [
  ['str', 'STR'], ['dex', 'DEX'], ['int', 'INT'], ['luk', 'LUK'],
  ['maxHp', '最大 HP'], ['attackPower', '攻擊力'], ['magicPower', '魔法攻擊力'],
  ['bossDamage', 'BOSS 傷害', '%'], ['ignoreMonsterArmor', '無視防禦率', '%'],
  ['allStat', '全屬性', '%'], ['damage', '傷害', '%'],
] as const;

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function attributes(item: Equipment) {
  type Options = Partial<Equipment['itemTotalOption']>;
  const baseOptions: Options = item.itemBaseOption;
  const sources: [string, Options][] = [
    ['flame', item.itemAddOption], ['scroll', item.itemEtcOption],
    ['star', item.itemStarforceOption], ['extra', item.itemExceptionalOption],
  ];
  const rows = stats.map(([key, label, unit = '']) => {
    const total = Number(item.itemTotalOption[key]);
    if (!total) return '';
    const base = Number(baseOptions[key]) || 0;
    const parts = sources.map(([color, values]) => {
      const value = Number(values?.[key]);
      if (!value) return '';
      return `<span class="${color}">${value > 0 ? '+' : '−'} ${Math.abs(value)}${unit}</span>`;
    }).join('');
    const breakdown = parts ? `<small>(${base}${unit}${parts})</small>` : '';
    return `<div class="stat"><label>${label}</label><div><b>${total > 0 ? '+' : ''}${total}${unit}</b>${breakdown}</div></div>`;
  }).join('');
  return rows && `<div class="stats">${rows}</div>`;
}

function potential(title: string, grade: string | null, lines: (string | null)[]) {
  const options = lines.filter((line): line is string => !!line);
  if (!options.length && !grade) return '';
  const colors: Record<string, string> = { 特殊: 'blue', 稀有: 'purple', 罕見: 'gold', 傳說: 'green' };
  const color = grade && Object.hasOwn(colors, grade) ? colors[grade] : '';
  return `<div class="potential ${color}">
    <header>${title}<b>${escapeHtml(grade || '')}</b></header>
    ${options.map(line => `<div>${escapeHtml(line)}</div>`).join('')}
  </div>`;
}

function stars(count: number) {
  if (!Number.isInteger(count) || count < 1) return '';
  const groups = '★'.repeat(count).match(/.{1,5}/g) || [];
  const rows = [];
  for (let i = 0; i < groups.length; i += 3) {
    rows.push(groups.slice(i, i + 3).join(' '));
  }
  const text = rows.join('<br>');
  if (count < 23) return `<div class="stars">${text}</div>`;
  return `<div class="stars radiant"><i></i>${text}<i></i></div>`;
}

function icon(url: string, images: Map<string, string>) {
  const data = images.get(url);
  return data ? `<img src="${data}">` : '<span class="missing">◇</span>';
}

function card(item: Equipment, images: Map<string, string>) {
  const upgrade = Number(item.scrollUpgrade);
  const level = Number(item.specialRingLevel);
  return `<article>
    ${stars(Number(item.starforce))}
    <div class="identity">
      <div class="icon">${icon(item.itemIcon, images)}</div>
      <h3>${escapeHtml(item.itemName)}${upgrade > 0 ? ` (+${upgrade})` : ''}
        ${level >= 1 && level <= 6 ? `<em>Lv.${level}</em>` : ''}</h3>
    </div>
    ${attributes(item)}
    <div class="options">
      ${potential('潛在能力', item.potentialOptionGrade,
        [item.potentialOption1, item.potentialOption2, item.potentialOption3])}
      ${potential('附加潛在能力', item.additionalPotentialOptionGrade,
        [item.additionalPotentialOption1, item.additionalPotentialOption2, item.additionalPotentialOption3])}
    </div>
  </article>`;
}

export function equipmentPage(
  basic: CharacterBasicDto, sections: EquipmentSection[], images: Map<string, string>, preset: number | null, totalStars?: number, inactive = false,
) {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());
  const presetLabel = preset && [1, 2, 3].includes(preset) ? '裝備預設 ' + preset : '預設未知';
  const groups = sections.map(section => `<section>
    <h2>${section.title}</h2>
    ${section.rows.map(row => `<div class="row">${row.map(item => card(item, images)).join('')}</div>`).join('')}
  </section>`).join('');
  return `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>${styles}</style>
    <body><main>
      <div class="hero">
        <div class="portrait">${icon(basic.characterImage, images)}</div>
        <div><h1>${escapeHtml(basic.characterName)} <span>Lv.${Number(basic.characterLevel)} · ${escapeHtml(basic.characterClass)}</span></h1>
          <p>${escapeHtml(basic.worldName)}　/　${escapeHtml(basic.characterGuildName || '無公會')}</p></div>
        <aside>${totalStars === undefined ? '' : '<strong class="best">👑 最強裝備</strong>'}
          <b>${presetLabel}${totalStars === undefined ? '' : ' · ' + totalStars + ' 星'}</b><p>生成日期　${date}</p></aside>
      </div>
      ${inactive ? '<p class="preset-notice">正在查看非生效中的預設，僅供參考。</p>' : ''}
      ${groups}
    </main></body></html>`;
}
