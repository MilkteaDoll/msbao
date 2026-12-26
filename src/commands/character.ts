import type { Context } from 'koishi';
import type { Config } from '../config';
import type { BindingService } from '../services/bindings';
import type { MapleService } from '../services/maple';
import { canUse } from '../utils/permission';
import { formatCharacterInfo } from '../formatters/character';

async function queryByName(api: MapleService, name: string) {
  try {
    const ocid = await api.getOcid(name);
    if (!ocid) return '查询失败，请检查角色名';
    return formatCharacterInfo(await api.getCharacterInfo(ocid), name);
  } catch (err) {
    if (err instanceof Error && err.constructor.name === 'MapleStoryApiError') {
      return `查询失败，请检查角色名`;
    }
    return `查询失败，请稍后再试或联系开发者(布丁@2482457432 )`;
  }
}

export function registerCharacterCommands(ctx: Context, config: Config, api: MapleService) {
  ctx.command('%查询 <name:string>', '查询TMS角色信息')
    .alias('%查詢')
    .action(async ({ session }, name) => {
      if (!canUse(session, config, config.ms)) return '';
      if (!name) return '请提供角色名, 用法: %查询 角色名';
      return queryByName(api, name);
    });

  ctx.command('%ocid <ocid:string>', '通过OCID(角色ID)直接查询TMS角色信息')
    .alias('%OCID')
    .action(async ({ session }, ocid) => {
      if (!canUse(session, config, config.ms)) return '';
      if (!ocid) return '需提供OCID，用法: %ocid ocid';
      if (!/^[0-9a-f]{32}$/.test(ocid)) {
        return 'OCID格式不正确（应为字母+数字的组合）';
      }
      try {
        const basic = await api.getCharacterBasic(ocid);
        if (!basic?.characterName) return '查询失败，请检查OCID';
        return formatCharacterInfo(await api.getCharacterInfo(ocid), basic.characterName);
      } catch (err) {
        if (err instanceof Error && err.constructor.name === 'MapleStoryApiError') {
          return `查询失败，请检查OCID`;
        }
        return `查询失败，请稍后再试或联系开发者(布丁@2482457432 )`;
      }
    });
}

export function registerMyInfoCommand(
  ctx: Context,
  config: Config,
  api: MapleService,
  bindings: BindingService,
) {
  ctx.command('%我的信息', '查询绑定的游戏角色信息')
    .action(async ({ session }) => {
      if (!session?.userId) return '无法获取用户ID';

      const qqId = session.userId;
      const boundGameId = bindings.get(qqId);
      if (!boundGameId) {
        return '你尚未绑定角色名，快使用 %绑定 角色名 指令进行绑定吧';
      }
      if (!canUse(session, config, config.ms)) return '';
      if (!config.apiKey) {
        return 'API密钥未设置，请联系开发者配置API密钥';
      }
      return queryByName(api, boundGameId);
    });
}
