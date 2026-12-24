import type { Context } from 'koishi';
import type { Config } from '../config';
import { canUse } from '../utils/permission';

export function registerKeywords(ctx: Context, config: Config) {
  if (!config.Key.enabled) return;

  ctx.on('message', async (session) => {
    for (const kw of config.Key.keywords) {
      if (!canUse(session, config, kw)) continue;
      if (new RegExp(kw.listening, 'i').test(session.content ?? '')) {
        await session.send(kw.reply);
        break;
      }
    }
  });
}
