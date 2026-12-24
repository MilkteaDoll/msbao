import type { Context } from 'koishi';
import type { Config } from '../config';
import { isAdmin } from '../utils/permission';

export function registerAdminCommands(ctx: Context, config: Config) {
  ctx.command('listweb').action(async ({ session }) => {
    if (!isAdmin(session, config)) return '';
    if (!config.URL.Lists.length) return '暂无或忘了（';
    return '=== 指令 ===\n' + config.URL.Lists.map(i => `【${i.name}】\n${i.websites.join('\n')}`).join('\n');
  });

  ctx.command('listkey').action(async ({ session }) => {
    if (!isAdmin(session, config)) return '';
    if (!config.Key.keywords.length) return 'None';
    return '=== 监听 ===\n' + config.Key.keywords.map(k => `监听：${k.listening} → 回复：${k.reply}`).join('\n');
  });

  ctx.command('listall').action(async ({ session }) => {
    if (!isAdmin(session, config)) return '';
    let msg = '=== 当前网页查询指令 ===\n';
    if (!config.URL.Lists.length) msg += '（暂无）\n';
    else config.URL.Lists.forEach(i => { msg += `【${i.name}】\n${i.websites.join('\n')}\n`; });
    msg += '\n=== 当前关键词监听 ===\n';
    if (!config.Key.keywords.length) msg += '（暂无）\n';
    else config.Key.keywords.forEach(k => { msg += `监听：${k.listening} → 回复：${k.reply}\n`; });
    return msg.trimEnd();
  });
}
