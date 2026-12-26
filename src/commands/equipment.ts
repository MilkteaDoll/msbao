import { h, type Context } from 'koishi';
import type { Config } from '../config';
import type { BindingService } from '../services/bindings';
import type { MapleService } from '../services/maple';
import { canUseEquipment } from '../utils/permission';
import { createEquipmentRenderer } from '../renderers/equipment';
import { groupEquipment } from '../services/equipment';

export function registerEquipmentCommand(
  ctx: Context,
  config: Config,
  maple: MapleService,
  bindings: BindingService,
) {
  const logger = ctx.logger('msbao');
  const render = createEquipmentRenderer(ctx, config);
  const format = config.ms.equipmentFormat ?? 'jpeg';
  const cache = new Map<string, { expires: number; data: Buffer }>();
  const pending = new Map<string, Promise<Buffer | string>>();
  let tail = Promise.resolve();
  let disposed = false;

  ctx.on('dispose', () => {
    disposed = true;
    cache.clear();
  });

  async function generate(name: string) {
    if (disposed) return '装备查询已停止';
    try {
      const ocid = await maple.getOcid(name);
      if (!ocid) return '查询失败，请检查角色名';
      const { basic, equipment } = await maple.getEquipment(ocid);
      if (!basic || !equipment) return '暂时无法获取角色装备资料';
      const sections = groupEquipment(equipment.itemEquipment);
      if (!sections.length) return '该角色暂无可展示的装备';

      try {
        const { data, complete } = await render(basic, sections, equipment.presetNo);
        if (complete && !disposed) {
          // 限制常驻图片数量，避免热门群聊持续占用内存。
          if (cache.size >= 12) cache.delete(cache.keys().next().value!);
          cache.set(name, { data, expires: Date.now() + 300_000 });
        }
        return data;
      } catch (error) {
        logger.warn('装备图生成失败：%s', error instanceof Error ? error.message : '未知错误');
        return '装备图生成失败，请检查浏览器配置或稍后重试';
      }
    } catch (error) {
      logger.warn('装备查询失败：%s', error instanceof Error ? error.message : '未知错误');
      return '装备查询失败，请检查角色名或稍后重试';
    }
  }

  async function queryEquipment(name: string) {
    if (!config.apiKey) return 'API密钥未设置，请联系开发者配置API密钥';
    const now = Date.now();
    for (const [key, entry] of cache) {
      if (entry.expires <= now) cache.delete(key);
    }
    const saved = cache.get(name);
    if (saved) return h.image(saved.data, 'image/' + format);

    let task = pending.get(name);
    if (!task) {
      // 同名请求共用结果，其他角色依次执行，最多一人生成、两人等候。
      if (pending.size >= 3) return '装备查询队列已满，请稍后再试';
      task = tail.then(() => generate(name)).finally(() => pending.delete(name));
      pending.set(name, task);
      tail = task.then(() => {}, () => {});
    }
    const result = await task;
    return typeof result === 'string' ? result : h.image(result, 'image/' + format);
  }

  ctx.command('%装备 <name:string>', '查看角色当前穿戴的装备汇总图')
    .alias('%裝備')
    .action(({ session }, name) => {
      if (!canUseEquipment(session, config)) return '';
      if (!name) return '请提供角色名，用法: %装备 角色名';
      return queryEquipment(name);
    });

  ctx.command('%我的装备', '查看绑定角色的装备汇总图')
    .alias('%我的裝備')
    .action(({ session }) => {
      if (!canUseEquipment(session, config)) return '';
      if (!session?.userId) return '无法获取用户ID';
      const name = bindings.get(session.userId);
      if (!name) return '你尚未绑定角色名，请先使用 %绑定 角色名';
      return queryEquipment(name);
    });
}
