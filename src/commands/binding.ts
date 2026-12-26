import type { Context } from 'koishi';
import type { BindingService } from '../services/bindings';

export function registerBindCommand(ctx: Context, bindings: BindingService) {
  ctx.command('%绑定 <gameId:string>', '绑定QQ号与角色名')
    .alias('%綁定')
    .action(async ({ session }, gameId) => {
      if (!session?.userId) return '';

      if (!gameId) return '请提供角色名，用法: %绑定 角色名';

      const qqId = session.userId;
      const currentGameId = bindings.get(qqId);

      if (currentGameId) {
        return `你的QQ号${qqId} 已与ID ${currentGameId} 绑定，如需换绑，先使用"%解绑"后再次绑定。`;
      }
      bindings.bind(qqId, gameId);
      return `已成功将你的QQ号 ${qqId} 与ID ${gameId} 绑定`;
    });
}

export function registerUnbindCommand(ctx: Context, bindings: BindingService) {
  ctx.command('%解绑', '解绑QQ号与角色名的绑定')
    .alias('%解綁')
    .action(async ({ session }) => {
      if (!session?.userId) return '无法获取用户ID';

      const qqId = session.userId;
      const boundGameId = bindings.get(qqId);

      if (!boundGameId) {
        return '你尚未绑定角色名，无需解绑';
      }
      bindings.unbind(qqId);
      return `成功解绑 ${qqId} 与 ${boundGameId} 的关联`;
    });
}
