import type { Context } from 'koishi';
import type { Config } from '../config';
import { canUse } from '../utils/permission';

export function registerWebCommands(ctx: Context, config: Config) {
  if (!config.URL.enabled) return;

  for (const cmd of config.URL.Lists) {
    const commandName = cmd.name.trim();
    if (!commandName) continue;
    ctx.command(commandName, 'TBD').action(({ session }) => {
      if (!canUse(session, config, cmd)) return;
      if (!cmd.websites?.length) return '暂无或忘了（';
      return cmd.websites.join('\n');
    });
  }
}
