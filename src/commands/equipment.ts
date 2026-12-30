import { h, type Context, type Session } from 'koishi';
import type { Config } from '../config';
import type { BindingService } from '../services/bindings';
import type { MapleService } from '../services/maple';
import { canUseEquipment } from '../utils/permission';
import { createEquipmentRenderer } from '../renderers/equipment';
import { groupEquipment, parseEquipmentMode, selectEquipment, type EquipmentMode } from '../services/equipment';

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
  const quotas = new Map<string, { expires: number; count: number }>();
  let disposed = false;

  ctx.on('dispose', () => {
    disposed = true;
    cache.clear();
    quotas.clear();
  });

  async function generate(name: string, mode: EquipmentMode, cacheKey: string) {
    if (disposed) return '装备查询已停止';
    try {
      const ocid = await maple.getOcid(name);
      if (!ocid) return '查询失败，请检查角色名';
      const { basic, equipment } = await maple.getEquipment(ocid);
      if (!basic || !equipment) return '暂时无法获取角色装备资料';
      const selected = selectEquipment(equipment, mode);
      if (!selected) return mode === 'best' ? '该角色暂无可比较的装备预设' : `预设${mode}暂无装备数据`;
      const sections = groupEquipment(selected.items);
      if (!sections.length) return '该角色暂无可展示的装备';

      try {
        const inactive = !!equipment.presetNo && selected.preset !== equipment.presetNo;
        const { data, complete } = await render(basic, sections, selected.preset, selected.totalStars, inactive);
        if (complete && !disposed) {
          // 限制常驻图片数量，避免热门群聊持续占用内存。
          if (cache.size >= 12) cache.delete(cache.keys().next().value!);
          cache.set(cacheKey, { data, expires: Date.now() + 300_000 });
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

  async function queryEquipment(session: Session | undefined, name: string, input?: string) {
    const mode = parseEquipmentMode(input);
    if (!mode) return '可选择预设1、预设2、预设3或最强，留空查看当前装备';
    const cacheKey = JSON.stringify([name, mode]);
    if (!config.apiKey) return 'API密钥未设置，请联系开发者配置API密钥';
    const now = Date.now();
    // 在读取缓存和合并任务之前计次，防止重复获取同一张图绕过群限额。
    const scope = session?.guildId
      ? [session.platform, 'group', session.guildId]
      : [session?.platform, 'private', session?.userId];
    const key = JSON.stringify(scope);
    for (const [id, quota] of quotas) {
      if (quota.expires <= now) quotas.delete(id);
    }
    const quota = quotas.get(key) ?? { expires: now + 60_000, count: 0 };
    if (quota.count >= 3) {
      return '牢大，让我休息会吧，过会再查好不啦';
    }
    quota.count++;
    quotas.set(key, quota);

    for (const [key, entry] of cache) {
      if (entry.expires <= now) cache.delete(key);
    }
    const saved = cache.get(cacheKey);
    if (saved) return h.image(saved.data, 'image/' + format);

    const busy = pending.size > 0;
    let task = pending.get(cacheKey);
    if (!task) {
      task = tail.then(() => generate(name, mode, cacheKey)).finally(() => pending.delete(cacheKey));
      pending.set(cacheKey, task);
      tail = task.then(() => {}, () => {});
    }
    if (busy && session) {
      try {
        await session.send('正忙着制作其他冒批的装备，等完成后再查吧');
      } catch (error) {
        logger.warn('发送制图等待提示失败：%s', error instanceof Error ? error.message : '未知错误');
      }
    }
    const result = await task;
    return typeof result === 'string' ? result : h.image(result, 'image/' + format);
  }

  ctx.command('%装备 <name:string> [mode:text]', '查看角色装备，可选预设1、预设2、预设3或最强')
    .alias('%裝備')
    .action(({ session }, name, mode) => {
      if (!canUseEquipment(session, config)) return '';
      if (!name) return '请提供角色名，用法: %装备 角色名';
      return queryEquipment(session, name, mode);
    });

  ctx.command('%我的装备 [mode:text]', '查看绑定角色装备，可选预设1、预设2、预设3或最强')
    .alias('%我的裝備')
    .action(({ session }, mode) => {
      if (!canUseEquipment(session, config)) return '';
      if (!session?.userId) return '无法获取用户ID';
      const name = bindings.get(session.userId);
      if (!name) return '你尚未绑定角色名，请先使用 %绑定 角色名';
      return queryEquipment(session, name, mode);
    });
}
