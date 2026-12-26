import { h, type Context } from 'koishi';
import type { Config } from '../config';
import type { BindingService } from '../services/bindings';
import type { MapleService } from '../services/maple';
import { canUse } from '../utils/permission';
import { renderEquipment } from '../renderers/equipment';
import { groupEquipment } from '../services/equipment';

export function registerEquipmentCommand(
  ctx: Context,
  config: Config,
  maple: MapleService,
  bindings: BindingService,
) {
  const logger = ctx.logger('msbao');
  let rendering = false;

  async function queryEquipment(name: string) {
    if (!config.apiKey) return 'API密钥未设置，请联系开发者配置API密钥';
    if (rendering) return '正在生成装备图，请稍后再试';

    rendering = true;
    try {
      const ocid = await maple.getOcid(name);
      if (!ocid) return '查询失败，请检查角色名';
      const { basic, equipment } = await maple.getEquipment(ocid);
      if (!basic || !equipment) return '暂时无法获取角色装备资料';
      const sections = groupEquipment(equipment.itemEquipment);
      if (!sections.length) return '该角色暂无可展示的装备';

      try {
        const image = await renderEquipment(ctx, config.chromePath, basic, sections);
        return h.image(image, 'image/png');
      } catch (error) {
        logger.warn('装备图生成失败：%s', error instanceof Error ? error.message : '未知错误');
        return '装备图生成失败，请检查浏览器配置或稍后重试';
      }
    } catch (error) {
      logger.warn('装备查询失败：%s', error instanceof Error ? error.message : '未知错误');
      return '装备查询失败，请检查角色名或稍后重试';
    } finally {
      rendering = false;
    }
  }

  ctx.command('%装备 <name:string>', '查看角色当前穿戴的装备汇总图')
    .alias('%裝備')
    .action(({ session }, name) => {
      if (!canUse(session, config, config.ms)) return '';
      if (!name) return '请提供角色名，用法: %装备 角色名';
      return queryEquipment(name);
    });

  ctx.command('%我的装备', '查看绑定角色的装备汇总图')
    .alias('%我的裝備')
    .action(({ session }) => {
      if (!canUse(session, config, config.ms)) return '';
      if (!session?.userId) return '无法获取用户ID';
      const name = bindings.get(session.userId);
      if (!name) return '你尚未绑定角色名，请先使用 %绑定 角色名';
      return queryEquipment(name);
    });
}
