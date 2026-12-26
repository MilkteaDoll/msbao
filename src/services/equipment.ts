import type { CharacterItemEquipmentDto } from 'maplestory-openapi/tms';

export type Equipment = CharacterItemEquipmentDto['itemEquipment'][number];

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

  // 七件防具排成 3 + 2 + 2，避免最后一行只剩鞋子。
  const armorRows = armor.length === 7
    ? [armor.slice(0, 3), armor.slice(3, 5), armor.slice(5)]
    : [armor.slice(0, 3), armor.slice(3)];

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
    { title: '特殊', rows: [pick('寶石', '寶玉', '圖騰1', '圖騰2', '圖騰3')] },
  ];
  return sections
    .map(section => ({ ...section, rows: section.rows.filter(row => row.length) }))
    .filter(section => section.rows.length);
}
