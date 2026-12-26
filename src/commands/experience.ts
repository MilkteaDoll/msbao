import type { Context } from 'koishi';
import type { Config } from '../config';
import type { BindingService } from '../services/bindings';
import type { MapleService } from '../services/maple';
import { canUse } from '../utils/permission';
import { analyzeExpTrend } from '../services/experience';
import { formatExperienceTrend } from '../formatters/experience';
import { withRandomImage } from '../utils/image';

async function queryExperience(api: MapleService, config: Config, name: string) {
  try {
    const ocid = await api.getOcid(name);
    if (!ocid) return '查询失败，请检查角色名';

    const result = await analyzeExpTrend(api, ocid, config.ms.queryInterval ?? 100);
    return withRandomImage(formatExperienceTrend(result), config.ms.images);
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === '网络错误（') return '网络错误（';
      if (err.constructor.name === 'MapleStoryApiError') return '查询失败，请检查角色名';
    }
    return '查询失败，请稍后再试或联系开发者(布丁@2482457432 )';
  }
}

export function registerExperienceCommands(
  ctx: Context,
  config: Config,
  api: MapleService,
  bindings: BindingService,
) {
  ctx.command('%我的经验', '查看绑定角色最近7天经验变化')
    .alias('%我的經驗')
    .action(async ({ session }) => {
      if (!session?.userId) return '无法获取用户ID';

      const qqId = session.userId;
      const boundGameId = bindings.get(qqId);
      if (!boundGameId) {
        return '你尚未绑定角色名，使用 "%绑定 角色名" 指令进行绑定\n(复制引号里的内容但不包括引号，把 角色名 替换成你的角色名即可完成绑定)';
      }
      if (!canUse(session, config, config.ms)) return '';
      if (!config.apiKey) {
        return 'API密钥未设置，请联系开发者配置API密钥';
      }
      return queryExperience(api, config, boundGameId);
    });

  ctx.command('%查岗 <name:string>', '查看角色最近7天经验变化')
    .alias('%查崗')
    .action(async ({ session }, name) => {
      if (!canUse(session, config, config.ms)) return '';
      if (!name) return '请提供角色名';
      if (!config.apiKey) {
        return 'API密钥未设置，请联系开发者配置API密钥';
      }
      return queryExperience(api, config, name);
    });
}
