import type { CharacterInfo } from '../services/maple';
import { formatDateToYMD, formatNumber } from '../utils/format';

function buildStatMap(finalStat: { statName: string; statValue: string }[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const item of finalStat) {
    map[item.statName] = item.statValue;
  }
  return map;
}

export function formatCharacterInfo(info: CharacterInfo, characterName: string): string {
  const { basic, ocid, finalStat } = info;
  const stats = buildStatMap(finalStat);
  const createDate = formatDateToYMD(basic.characterDateCreate);
  const encoded = encodeURIComponent(characterName);

  const statLines = [
    `战斗力: ${formatNumber(stats['戰鬥力'] || '0')}`,
    `物攻 / 魔攻: ${stats['攻擊力'] || '0'} / ${stats['魔法攻擊力'] || '0'}`,
    `最终伤害: ${stats['最終傷害'] || '0'}%`,
    `暴击伤害: ${stats['爆擊傷害'] || '0'}%`,
    `BOSS伤害: ${stats['BOSS怪物傷害'] || '0'}%`,
    `一般伤害: ${stats['一般怪物傷害'] || '0'}%`,
    `伤害: ${stats['傷害'] || '0'}%`,
    `无视防御: ${stats['無視防禦率'] || '0'}%`,
    `星力: ${stats['星力'] || '0'}`,
    `神秘力量(ARC): ${stats['神秘力量'] || '0'}`,
    `真实力量(AUT): ${stats['真實之力'] || '0'}`,
    `道具掉落率: ${stats['道具掉落率'] || '0'}%`,
    `枫币获得量: ${stats['楓幣獲得量'] || '0'}%`,
    `冷卻减少(秒): ${stats['冷卻時間減少(秒)'] || '0'}秒`,
  ].join('\n');

  return (
    `${basic.characterName} (${basic.worldName}@${basic.characterGuildName || '无公会'})\n` +
    `${basic.characterClass} | Lv.${basic.characterLevel} (${basic.characterExpRate}%)\n` +
    `建立日期: ${createDate}\n` +
    `\n详细属性:\n${statLines}\n` +
    `更多详细信息: \nhttps://maplescouter.com/info?name=${encoded}` +
    `\n\nOCID(角色ID): ${ocid}` +
    `\n(↑即使改名，OCID也不会变，可通过%ocid ocid 查询当前信息)`
  );
}
