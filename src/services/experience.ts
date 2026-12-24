import type { CharacterBasicDto } from 'maplestory-openapi/tms';
import type { MapleService } from './maple';

interface ExperienceRecord {
  level: number;
  expRate: number;
  label: string;
  gain?: number;
}

async function fetchHistory(api: MapleService, ocid: string, queryInterval: number) {
  const tst = new Date(Date.now() + 8 * 3600_000);
  function getTstDate(offsetDay: number) {
    const d = new Date(tst.getTime() + offsetDay * 86400_000);
    d.setHours(0, 0, 0, 0);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  }
  const dates: ({ year: number; month: number; day: number } | null)[] = [null];
  for (let i = 1; i <= 7; i++) dates.push(getTstDate(-i));

  const basics: (CharacterBasicDto | null)[] = [];
  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    try {
      await new Promise(r => setTimeout(r, queryInterval));
      const b = date === null
        ? await api.getCharacterBasic(ocid)
        : await api.getCharacterBasic(ocid, date);
      basics.push(b);
    } catch {
      basics.push(null);
    }
  }

  const valid = basics.filter((basic): basic is CharacterBasicDto => basic !== null && basic !== undefined);
  if (valid.length < 2) throw new Error('网络错误（');
  return valid;
}

export async function analyzeExpTrend(api: MapleService, ocid: string, queryInterval: number) {
  const valid = await fetchHistory(api, ocid, queryInterval);
  // 构建每日变化记录（含升级情况）
  const records: ExperienceRecord[] = [];
  for (let i = 0; i < valid.length; i++) {
    records.push({
      level: valid[i].characterLevel,
      expRate: Number(valid[i].characterExpRate),
      label: i === 0 ? '目  前' : `${i}天前`,
    });
  }

  // 计算每日经验增益（含升级）
  const gains: number[] = [];
  for (let i = 0; i < records.length - 1; i++) {
    const curr = records[i];
    const prev = records[i + 1];
    let gain = 0;

    if (curr.level > prev.level) {
      // 升级：(100 - 前日%) + 当日% + (等级差 - 1) * 100
      const levelDiff = curr.level - prev.level;
      gain = (100 - prev.expRate) + curr.expRate + (levelDiff - 1) * 100;
    } else if (curr.level === prev.level) {
      gain = curr.expRate - prev.expRate;
    } else {
      // 掉级？跳过
      continue;
    }
    gains.push(gain);
    records[i].gain = gain;
  }

  // 计算七日总成长（用于标题）
  const start = records[records.length - 1];
  const end = records[0];
  let totalGrowthStr = '';
  if (end.level > start.level) {
    totalGrowthStr = `+${end.level - start.level} Lv`;
  } else {
    const totalGain = end.expRate - start.expRate;
    totalGrowthStr = `${totalGain >= 0 ? '+' : ''}${totalGain.toFixed(3)}%`;
  }

  // 日均增长（只考虑有 gain 的天数）
  const avgGain = gains.length ? gains.reduce((a, b) => a + b, 0) / gains.length : 0;
  const currentRate = end.expRate;
  const gap = 100 - currentRate;
  const predictDays = avgGain <= 0 ? '∞' : Math.max(1, Math.ceil(gap / avgGain)).toString();
  const upgradeDate = new Date(Date.now() + parseInt(predictDays) * 86400_000);
  const upgradeStr = `${upgradeDate.getFullYear()}-${String(upgradeDate.getMonth() + 1).padStart(2, '0')}-${String(upgradeDate.getDate()).padStart(2, '0')}`;

  return { basic: valid[0], records, totalGrowthStr, avgGain, predictDays, upgradeStr };
}

export type ExperienceResult = Awaited<ReturnType<typeof analyzeExpTrend>>;
