# msbao

<!-- [![npm](https://img.shields.io/npm/v/koishi-plugin-msbao?style=flat-square)](https://www.npmjs.com/package/koishi-plugin-msbao) -->
<p align="center">

<img src="https://visitor-badge.laobi.icu/badge?page_id=MilkteaDoll.MilkteaDoll" alt="visitors"/>
<a href="https://www.npmjs.com/package/koishi-plugin-msbao"><img src="https://img.shields.io/npm/v/koishi-plugin-msbao?style=flat-square"></a>
</p>



# 主要功能为“%查岗”与“%查询”指令
- 指令“%查询 ID”查询TMS角色信息
- 指令“%查岗 ID”查看角色最近7天经验变化
- `ms.equipmentEnabled` 默认开启。关闭后，群聊和私聊中的装备查询指令及繁体别名均停用。
- `ms.equipmentWhitelistMode` 默认沿用角色查询设置（`inherit`），也可选择全局白名单（`global`）或独立白名单（`independent`）。独立模式下仅允许 `ms.equipmentWhitelist` 中的群使用，留空时仅限私聊。
- `%装备 角色名`（别名 `%裝備`）生成当前穿戴装备的汇总图。需要 Nexon API 密钥和支持繁体中文的字体。优先使用 Koishi Puppeteer 服务，也可以通过 `chromePath` 指定本机 Chrome 或 Chromium 可执行文件。
- `%我的装备`（别名 `%我的裝備`）查询已绑定角色的装备汇总图，首次使用前请执行 `%绑定 角色名`。
- 两条指令均可追加 `预设1`、`预设2`、`预设3` 或 `最强`，也支持 `預設` 和 `最強`。例如 `%装备 知世 预设1`、`%我的裝備 最強`。省略时显示当前装备，查询不会改变游戏内的穿戴。
- 最强模式比较三套非空预设的装备总星力，缺失星力按零计算。同分优先当前预设，其次选编号较小的预设。图片显示获选预设编号与总星力。预设缺少的图腾和宝石从当前装备补充展示，不参与补算。
- 装备图标注生成日期及所选预设，非当前预设会显示参考提示。默认使用 1200px JPEG，可通过 `ms.equipmentFormat` 改为 WebP。完整图在内存中复用 5 分钟（最多 12 张），独立浏览器空闲 2 分钟自动关闭。
- 每个群独立限额，群成员共用，私聊按用户独立计算。从首次接受查询起 60 秒内最多接受 3 次，超限时提示稍后再查。命中缓存、共用进行中任务和受理后查询失败均计次。所有群的制图任务串行执行，忙时提示等待并自动排队。
- 图标按 URL 自动下载到 `ms.dataPath` 下的 `cache/icons`，清空后下次查询会重新下载。Docker 部署可挂载该数据目录以跨容器重建保留缓存和绑定。
---
# whitelistMode
- 是否开启白名单模式（开启后仅白名单群生效）
## whitelist
- 允许回复的群号（私聊不限制，私聊全会回复）
- ---
# admins
- 管理员QQ号 （不一定得是群管理，此功能暂时无效）
- ---
# URL.Lists
  ### 自定义查询指令
- ### URL.lists[*].name
  - 触发指令
- ### URL.lists[*].websites
  - 执行回复的内容
- ### URL.lists[*].useGlobalwlist
  - 是否套用全局白名单
- ### URL.lists[*].selfWhitelst
  - 若不套用全局白名单则使用此处的独立白名单

*例如触发指令填写“%百度”，在执行回复内填写'www.baidu.com'*
*则如果群内有人发送“%百度”时机器人自动回复网站*
# Key.keywrods
---
- 通过正则表达式检测群内聊天是否包含某词执行回复自定义内容
# apiKey
- Nexon-API 密钥
- ---
# ms.queryInterval
- 查岗时使用的sleep延迟，避免短时间大量查询导致崩溃（
- ---
# ms.images
- 查岗时最后附带上的图片，如填写多个则随机一张进行发送
- 图片放在lib目录下
- ---
# 新增绑定功能
--- 
*随便写的，能用就行*
