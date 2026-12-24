import type { ExperienceResult } from '../services/experience';

export function formatExperienceTrend(result: ExperienceResult): string {
  const { basic, records, totalGrowthStr, avgGain, predictDays, upgradeStr } = result;
  let lines =
    `${basic.characterName}·${basic.characterClass} (${basic.worldName}@${basic.characterGuildName || '无公会'})\n` +
    '\n经验变化:\n';

  for (let i = 0; i < records.length - 1; i++) {
    const curr = records[i];
    const gain = curr.gain;
    if (gain !== undefined) {
      const sign = gain >= 0 ? '+' : '';
      lines += `${curr.label}: Lv.${curr.level} (${curr.expRate.toFixed(3)}%) [${sign}${gain.toFixed(3)}%]\n`;
    } else {
      lines += `${curr.label}: Lv.${curr.level} (${curr.expRate.toFixed(3)}%)\n`;
    }
  }

  lines += `------------------------------\n近期成长: ${totalGrowthStr}\n日均+${avgGain.toFixed(3)}% /天\n预计升级还需: ${predictDays} 天\n预计升级日期: ${upgradeStr}\n\n(当日数据可能不准确,下午6点完成数据分割)`;

  return lines.trimEnd();
}
