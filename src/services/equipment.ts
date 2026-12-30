import type { CharacterItemEquipmentDto } from 'maplestory-openapi/tms';

export type Equipment = CharacterItemEquipmentDto['itemEquipment'][number];
export type EquipmentMode = 'current' | 'best' | 1 | 2 | 3;
const specialSlots = ['寶石', '寶玉', '圖騰1', '圖騰2', '圖騰3'];

export function parseEquipmentMode(input = ''): EquipmentMode | undefined {
  switch (input.trim().replace('預設', '预设')) {
    case '': return 'current';
    case '预设1': return 1;
    case '预设2': return 2;
    case '预设3': return 3;
    case '最强':
    case '最強': return 'best';
  }
}

export function selectEquipment(data: CharacterItemEquipmentDto, mode: EquipmentMode) {
  if (mode === 'current') return { items: data.itemEquipment, preset: data.presetNo, totalStars: undefined };

  const presets = [data.itemEquipmentPreset1, data.itemEquipmentPreset2, data.itemEquipmentPreset3];
  const candidates = presets.map((items, index) => ({
    items, preset: index + 1,
    stars: items.reduce((sum, item) => sum + (Number(item.starforce) || 0), 0),
  })).filter(entry => entry.items.length && (mode === 'best' || entry.preset === mode));

  // 星力相同时优先当前预设，再按编号升序。
  const selected = candidates.sort((a, b) => b.stars - a.stars
    || Number(b.preset === data.presetNo) - Number(a.preset === data.presetNo)
    || a.preset - b.preset)[0];
  if (!selected) return;

  // 台服预设列表可能省略共用的图腾和宝石。相同槽位以预设自身为准。
  const shared = data.itemEquipment.filter(item => specialSlots.includes(item.itemEquipmentSlot)
    && !selected.items.some(other => other.itemEquipmentSlot === item.itemEquipmentSlot));
  return {
    items: [...selected.items, ...shared],
    preset: selected.preset,
    totalStars: mode === 'best' ? selected.stars : undefined,
  };
}

export interface EquipmentSection {
  title: string;
  rows: Equipment[][];
}

export function groupEquipment(items: Equipment[]): EquipmentSection[] {
  const slots = new Map(items.map(item => [item.itemEquipmentSlot, item]));
  function pick(...keys: string[]) {
    return keys.map(key => slots.get(key)).filter((item): item is Equipment => !!item);
  }

  const armor = pick('帽子', '上衣', '套服', '褲/裙', '褲子', '下衣', '肩膀裝飾', '手套', '披風', '鞋子');
  const rings = pick('戒指1', '戒指2', '戒指3', '戒指4');
  const paired = rings.find(item => ['規範戒指', '永續戒指'].includes(item.itemName));
  const special = pick('輔助特殊技能戒指');
  if (paired) special.unshift(paired);

  const armorRows = [armor.slice(0, 3), armor.slice(3)];

  const sections = [
    { title: '主要裝備', rows: [pick('武器', '輔助武器', '徽章', '機器心臟')] },
    { title: '防具', rows: armorRows },
    {
      title: '飾品',
      rows: [
        pick('臉飾', '眼飾', '耳環'),
        pick('墜飾', '墜飾1', '墜飾2', '腰帶'),
        rings.filter(item => item !== paired),
        special,
        pick('口袋道具', '胸章', '勳章'),
      ],
    },
    { title: '特殊', rows: [pick(...specialSlots)] },
  ];
  return sections
    .map(section => ({ ...section, rows: section.rows.filter(row => row.length) }))
    .filter(section => section.rows.length);
}
