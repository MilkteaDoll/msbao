import type { Context } from 'koishi';
import { Config } from './config';
import { BindingService } from './services/bindings';
import { MapleService } from './services/maple';
import { registerWebCommands } from './commands/web';
import { registerKeywords } from './commands/keyword';
import { registerAdminCommands } from './commands/admin';
import { registerBindCommand, registerUnbindCommand } from './commands/binding';
import { registerCharacterCommands, registerMyInfoCommand } from './commands/character';
import { registerExperienceCommands } from './commands/experience';
import { registerEquipmentCommand } from './commands/equipment';

export const name = 'msbao';
export const inject = { optional: ['puppeteer'] };
export { Config };

export function apply(ctx: Context, config: Config) {
  if (!config.enabled) return;

  const bindings = new BindingService(config.ms.dataPath);
  registerWebCommands(ctx, config);
  registerKeywords(ctx, config);
  registerAdminCommands(ctx, config);

  const maple = new MapleService(config.apiKey);
  registerCharacterCommands(ctx, config, maple);
  registerBindCommand(ctx, bindings);
  registerMyInfoCommand(ctx, config, maple, bindings);
  registerExperienceCommands(ctx, config, maple, bindings);
  registerUnbindCommand(ctx, bindings);
  if (config.ms.equipmentEnabled !== false) {
    registerEquipmentCommand(ctx, config, maple, bindings);
  }
}
