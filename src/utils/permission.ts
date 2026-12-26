import type { Session } from 'koishi';
import type { Config } from '../config';

type WhitelistRule = Pick<Config['ms'], 'useGlobalwlist' | 'selfWhitelist'>;

export function isAdmin(session: Session | undefined, config: Config): boolean {
  return !!session?.userId && config.admins.includes(session.userId);
}

export function canUse(session: Session | undefined, config: Config, rule: WhitelistRule): boolean {
  if (!session?.guildId) return true;
  if (rule.useGlobalwlist !== false) {
    return !config.whitelistMode || config.whitelist.includes(session.channelId!);
  }
  const whitelist = rule.selfWhitelist || [];
  return whitelist.length === 0 || whitelist.includes(session.channelId!);
}

export function canUseEquipment(session: Session | undefined, config: Config): boolean {
  switch (config.ms.equipmentWhitelistMode) {
    case 'global':
      return canUse(session, config, { useGlobalwlist: true, selfWhitelist: [] });
    case 'independent':
      if (!session?.guildId) return true;
      return !!session.channelId && !!config.ms.equipmentWhitelist?.includes(session.channelId);
    default:
      return canUse(session, config, config.ms);
  }
}
