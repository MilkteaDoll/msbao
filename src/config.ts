import { Schema } from 'koishi';

export interface Config {
  enabled: boolean;
  whitelistMode: boolean;
  whitelist: string[];
  admins: string[];

  apiKey: string;
  chromePath?: string;
  ms: {
    useGlobalwlist: boolean;
    selfWhitelist: string[];
    queryInterval?: number;
    images?: string[];
    dataPath?: string;
    equipmentEnabled?: boolean;
    equipmentWhitelistMode?: 'inherit' | 'global' | 'independent';
    equipmentWhitelist?: string[];
    equipmentFormat?: 'jpeg' | 'webp';
  };

  URL: {
    enabled: boolean;
    Lists: Array<{
      name: string;
      websites: string[];
      useGlobalwlist: boolean;
      selfWhitelist: string[];
    }>;
  };

  Key: {
    enabled: boolean;
    keywords: Array<{
      listening: string;
      reply: string;
      useGlobalwlist: boolean;
      selfWhitelist: string[];
    }>;
  };
}

export const Config: Schema<Config> = Schema.object({
  enabled: Schema.boolean().description('插件开关').default(true),
  whitelistMode: Schema.boolean().description('是否开启白名单模式（开启后仅白名单群生效）').default(true),
  whitelist: Schema.array(Schema.string().description('白名单群号')).role('table').default([]),
  admins: Schema.array(Schema.string().description('管理员QQ号')).role('table').default([]),

  URL: Schema.object({
    enabled: Schema.boolean().description('查询功能开关').default(true),
    Lists: Schema.array(
      Schema.object({
        name: Schema.string().description('触发指令'),
        websites: Schema.array(Schema.string().description('网址')).role('table'),
        useGlobalwlist: Schema.boolean().default(true).description('是否套用全局白名单'),
        selfWhitelist: Schema.array(Schema.string()).role('table').default([]).description('独立白名单'),
      })
    ).description('查询指令列表'),
  }),

  Key: Schema.object({
    enabled: Schema.boolean().description('关键词回复功能开关').default(false),
    keywords: Schema.array(
      Schema.object({
        listening: Schema.string().description('监听词'),
        reply: Schema.string().description('回复语句'),
        useGlobalwlist: Schema.boolean().default(false).description('是否套用全局白名单'),
        selfWhitelist: Schema.array(Schema.string()).role('table').default([]).description('独立白名单'),
      })
    ).description('关键词与回复语句映射表'),
  }),

  apiKey: Schema.string().description('Nexon-API 密钥').default(''),
  chromePath: Schema.string().description('装备图使用的 Chrome 或 Chromium 可执行文件路径，留空自动查找。优先使用 Koishi Puppeteer 服务。'),
  ms: Schema.object({
    useGlobalwlist: Schema.boolean().default(true).description('是否套用全局白名单'),
    selfWhitelist: Schema.array(Schema.string()).role('table').default([]).description('独立白名单'),
    queryInterval: Schema.number().default(100).description('查询间隔（毫秒）'),
    equipmentEnabled: Schema.boolean().default(true).description('启用装备查询（%装备、%我的装备及繁体别名）'),
    equipmentWhitelistMode: Schema.union([
      Schema.const('inherit').description('沿用角色查询的白名单设置'),
      Schema.const('global').description('套用全局白名单'),
      Schema.const('independent').description('使用装备独立白名单'),
    ]).role('radio').default('inherit').description('装备查询白名单模式'),
    equipmentWhitelist: Schema.array(Schema.string().description('允许查询装备的群号'))
      .role('table').default([]).description('装备独立白名单（独立模式下留空则禁止所有群，私聊可用）'),
    equipmentFormat: Schema.union(['jpeg', 'webp']).default('jpeg').description('装备图格式，确认适配器支持 WebP 后可切换以减小文件体积'),
    images: Schema.array(Schema.string()).role('table').default(['image.png']).description('随消息一起发出的图片文件名（放在插件根目录，可带子目录）'),
    dataPath: Schema.string()
      .description('数据存储目录（留空则使用默认目录）')
      .default('')
      .role('folder'),
  }),
});
