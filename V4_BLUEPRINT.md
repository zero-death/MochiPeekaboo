# 🐾 Peekaboo Mochi! Open Island — V4 群岛航海与深度玩法升级蓝图

> **核心定位**：保持**亲子友好 / 低门槛（4~8 岁可轻松上手，零惩罚容错、图标+语音指引清晰）**，同时彻底解决“玩法偏简单、岛屿少、没有划船过程、新岛和主岛雷同、随机事件少”五大问题。

---

## 1. 协作与接力执行铁律（每个会话必须严格遵守）

1. **模型分工（省 Token 策略）**：
   - **主控（当前会话）**：运行于 **Gemini Neon (High)**，仅负责统筹规划、阅读状态与关键接口、向子代理下发精确开发任务、代码审查与集成把关、调度浏览器测试、维护 `V4_RELAY_STATE.md` 以及触发会话接力。
   - **代码落地子代理**：凡涉及编写/重构/大量修改 JS/CSS/HTML 代码的任务，一律使用 `invoke_subagent` 委派给 `TypeName: "self"`，并显式指定 `Model: "Gemini Helium (High)"`（核心逻辑/渲染/玩法）或 `Model: "Gemini Helium (Medium)"`（配置数据/SVG/样式微调）。
   - **浏览器验证子代理**：使用 `invoke_subagent` 委派给 `TypeName: "browser"`、`Model: "flash"`，访问 `http://127.0.0.1:8090/` 实测。
2. **上下文过长自动接力机制**：
   - **触发条件**：每完成 **1 个完整 Phase**（或当前会话已累计执行约 **15~20 次工具调用 / 大量读取文件**），必须主动打包交接并开启新会话接力，**不要拖到上下文爆满**！
   - **接力前必做**：
     1. 确保修改过的 JS 文件全部通过语法检查：`node --check js/*.js`（若无 node 可用 python 辅助检查或至少浏览器验证无 SyntaxError）。
     2. 确保 `index.html` 已正确按依赖顺序加载所有新增脚本，项目处于可运行状态。
     3. 更新 [V4_RELAY_STATE.md](file:///d:/MochiPeekaboo/MochiPeekaboo/V4_RELAY_STATE.md)：勾选已完成项、记录新增文件与导出接口、写明下一个 Phase 的精准接力提示、将 `relay_round` 加 1（硬上限 `8` 轮，防止无限循环）。
     4. 读取 `C:\Users\Administrator\.gemini\antigravity\builtin\skills\conversations\SKILL.md`，通过 PowerShell 调用 `http://$env:ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/CreateConversation` 创建新会话（**注意**：Windows PowerShell 5.1 务必用 `[System.IO.File]::WriteAllText($tmpFile, $json, (New-Object System.Text.UTF8Encoding($false)))` 写无 BOM UTF-8 临时文件，再用 `curl.exe --data-binary "@$tmpFile"` 发送，防止中文乱码或 BOM 报错）：
        - `projectId`: `$env:ANTIGRAVITY_PROJECT_ID`
        - `model`: **`"gemini-4-neon-high"`**（Neon High 统筹的精确 model ID；而调用 `invoke_subagent` 落地代码时 `Model` 参数传 `"Gemini Helium (High)"` 或 `"Gemini Helium (Medium)"`）
        - `title`: `"Mochi V4 Relay #<N>: <Next Phase Name>"`
        - `tags`: `["mochi-v4", "relay"]`
        - `prompt`: 指示新会话立即读取 `V4_BLUEPRINT.md` 和 `V4_RELAY_STATE.md` 并继续统筹推进下一阶段。
     5. 确认新会话创建成功后，向用户简明汇报本轮成果并附上新会话链接 `[Mochi V4 Relay #<N>](conversation://<new-id>)`，随后结束本会话。

---

## 2. 现有代码基础与兼容原则

- 项目路径：`d:\MochiPeekaboo\MochiPeekaboo`
- 本地测试服务：`python -u scripts\lan_server.py`（监听 `http://127.0.0.1:8090/`）
- 现有核心脚本加载顺序（`index.html`）：
  1. `js/words_data.js` (`window.MOCHI_DATA`)
  2. `js/illustrations.js` (`window.MOCHI_ART`)
  3. `js/audio_engine.js` (`window.MochiAudio`)
  4. `js/world_gen.js` (`window.MochiWorldGen`)
  5. `js/world_renderer.js` (`window.MochiWorldRenderer`)
  6. `js/game.js`
- **兼容原则**：
  - 保留原有 `localStorage` 存档兼容（无缝升级到 `v4` 或读取 `v3` 字段做默认值回退）。
  - 保留主岛（Paw Island）所有已有地标、语音（135 条 MP3 在 `assets/audio/`，新内容优先复用已有 `voiceId` + Web Speech/音效兜底，绝不因缺 MP3 报错）及交互。
  - 所有新逻辑尽量模块化拆分到新文件（如 `js/sea_voyage.js`、`js/island_games.js`、`js/events_director.js`），避免把 `game.js` 塞爆，方便 Helium 子代理精准编辑与维护。

---

## 3. V4 五大阶段详细设计

### Phase 1：群岛数据架构 + 4 座差异化特色岛屿生成 + 音频/图标扩展
- **`js/words_data.js` 扩展**：
  - 新增 `DATA.islands`（5 座持久岛屿元数据：主岛 `mainland` + 4 座特色岛 `volcano`、`candy`、`glacier`、`pirate`），包含 `id`, `title`, `icon`, `seaX`, `seaY`, `dockAngle`, `palette`, `stamps`（每座特色岛 3 枚印章，共 12 枚）、`introText`, `voiceId`。
  - 新增 `DATA.boats`（4 艘船只成长配置）：
    1. `raft`（木筏，默认解锁，速度 1.0x）
    2. `rowboat`（划桨小木船，收集 10 颗星或 2 枚印章解锁，速度 1.25x）
    3. `sailboat`（彩虹帆船，收集 25 颗星或 5 枚印章解锁，速度 1.5x）
    4. `speedboat`（泡泡快艇，收集 45 颗星或 9 枚印章解锁，速度 1.8x）
  - 新增特色物品/纪念品（或扩展 `items` / 新增 `islandTreasures`）与 `DATA.eventCatalog`（14+ 事件元数据）。
- **`js/world_gen.js` 重构与扩展**：
  - 保留 `generateMainland()`，新增 `generateIslandById(islandId)` 并做世界缓存（每座岛的状态如已挖矿石、已点亮图腾、已拼雪人、已开宝箱、印章进度可在航行返回后保留）。
  - **4 座特色岛屿必须布局、地标、机制完全不同**（严禁把主岛的锅/冰激凌车/钢琴原样复制上去）：
    1. **`volcano` 🌋 火山宝石岛（Crystal Volcano Isle）**：
       - 黑曜石/暖岩地面、火山温泉池、**5 处发光水晶矿脉**（`crystalNodes`，带 `hp: 3`、颜色红/蓝/黄）、**3 处热泉间歇喷泉**（`geysers`，踩上弹射高跳吃空中浮星）、**火山图腾祭坛**（`volcanoTotem`，放入红/蓝/黄 3 色水晶激活烟花宝箱）、**Q 弹火山滚石区**（`boulders`，慢速滚动，碰触只弹飞泡泡不扣血，收集石道尽头黄金矿石）、火山专属小动物（火焰小鸟/小恐龙伙伴）与火山躲藏点。
    2. **`candy` 🍭 糖果烘焙岛（Candy Bakery Isle）**：
       - 奶油粉/薄荷草地、草莓河与华夫饼桥、**巨型姜饼甜点屋**（`bakeryCounter`，开启甜点订单小游戏：动物客人头上出现 2 种食材图标，小墨从周围糖果树/草莓丛/巧克力喷泉拿来交付完成订单，完成 3 单获印章！）、**3 个棉花糖大跳床**（`trampolines`，连跳吃空中彩虹糖星）、**彩虹糖果转盘机**（`candyMachine`，点击停在目标颜色掉糖果雨）、专属甜点果树（蛋糕树、棒棒糖树、饼干树）。
    3. **`glacier` ❄️ 极光冰川岛（Aurora Glacier Isle）**：
       - 冰晶雪原 + 动态极光天幕、**冰壶滑道靶场**（`curlingLane`，推/撞冰壶沿冰面滑向发光靶心，进圈即得星和印章）、**滚雪球工坊**（`snowball` + `snowmanBase`，推着小雪球在雪地走会越滚越大，滚到最大推到雪人底座拼成巨型雪人开礼盒）、**企鹅音乐冰池**（`penguins`，靠近企鹅排成一排摇摆跳舞并掉落冰晶星）、极光冰雕拱门与暖暖冰屋避风所。
    4. **`pirate` 🏴‍☠️ 沉船秘境礁（Sunken Ship Cove）**：
       - 搁浅木质大海盗船甲板、荧光蘑菇秘境林、**海盗船泡泡大炮**（`pirateCannon`，点击发射泡泡炮击破海面飘动的彩色气球靶，打中 3 个获印章）、**冷暖声呐藏宝点**（`hiddenTreasures`，带隐藏坐标，小墨越靠近头顶罗盘越快闪烁并从蓝➔黄➔红滴答提示，到达位置出现大铲子按钮挖出沉船秘宝）、**荧光蘑菇记忆音符阵**（`glowMushrooms`，4 朵彩色蘑菇按 3 步顺序亮起发声，踩对顺序解锁远古宝箱，失败无惩罚并自动重播演示）。
- **`js/illustrations.js` & `js/audio_engine.js` 扩展**：
  - 增加新图标 SVG（宝石、糖果、冰壶、雪球、海盗箱、罗盘、4 种船只等）和清晰兜底绘制。
  - 增加新音效：`paddle`（轻柔划桨水声）、`mine`（敲水晶叮当声）、`geyser`（热泉噗呲喷射）、`cannon`（Q弹泡泡炮声）、`balloon_pop`（气球破声）、`ice_bump`（冰壶清脆碰撞）、`radar_ping`（罗盘冷暖滴答）、`dolphin`（海豚欢叫）、`whale`（鲸鱼低鸣喷水）、`stamp_win`（获得印章欢呼和弦）。

### Phase 2：真实「划船 / 航海大海域」系统（`js/sea_voyage.js`）
- **核心模式切换**：`state.mode` 支持 `"island"`（岛上探索）和 `"sea"`（海上划船航行）。
- **开放群岛海域（`4200 x 3400`）**：
  - 5 座岛屿以缩小但辨识度极高的微缩造型分布在海域中（中央主岛、西北火山岛、东北极光岛、西南糖果岛、东南沉船礁），每座岛配有清晰的灯塔/旗帜/码头停泊光圈与名称牌。
  - **划船物理与手感**：
    - 在任意岛屿的航海码头交互 ➔ 上船动画 ➔ 进入 `"sea"` 模式，出生在刚离开的岛屿码头外海面。
    - 点击/按住屏幕任意方向或用 WASD/方向键，船头平滑转向并前进；船体随波浪轻微上下起伏，左右船桨交替划动并生成柔和的 V 型白色尾迹与水花粒子，配合柔和的 `paddle` 水声。
    - 靠近任意岛屿停泊光圈时，弹出大按钮 `⚓ Land on <Island>!`（或者直接驶入码头停泊区自动平稳靠岸）。
    - **亲子贴心导航**：点击左上角/顶部的「群岛航海图」选择目标岛屿后，海面上会出现**发光海流指示箭头**引导划船方向（同时也保留一个「✨ Fast Sail 直达」小按钮方便低龄宝宝偶尔跳过长途航行）。
  - **海面互动与乐趣**：
    - **洋流加速带**（4 条连接各岛的亮蓝色流动波纹带，驶入加速 +1.5x 并爆出闪亮水花）。
    - **漂浮拾取物**：漂流瓶（捡起直接触发寻宝或加星）、海星、闪亮贝壳、木桶礼物。
    - **海洋伙伴**：伴游跃出水面的海豚、浮出水面的喷水鲸鱼（靠近触发喷泉撒星星）。
    - **Q 弹障碍**：彩色泡泡礁石、慢速旋转小漩涡（碰触只轻轻弹开并冒泡泡笑声，绝不卡死或掉血）。

### Phase 3：4 座特色岛屿视觉渲染 + 专属亲子小游戏逻辑（`js/island_games.js` + `js/world_renderer.js`）
- **`js/island_games.js`**：封装 4 座岛屿全部专属小游戏的更新循环、交互判定、进度保存与印章颁发逻辑（`updateIslandGames(state)`, `findIslandGameInteractive(state, wx, wy, radius)`, `executeIslandGameInteraction(state, act)`）：
  - 🌋 火山岛：敲水晶矿（3 次敲击掉对应颜色水晶）、踩温泉喷泉高跳吃星、激活 3 色火山图腾、躲滚石领黄金矿石。
  - 🍭 糖果岛：姜饼屋甜点订单（图标公式如 `🍓 + 🍰 ➔ 🧁`，交付 3 单赢印章）、棉花糖跳床连跳吃星、糖果转盘机配色。
  - ❄️ 冰川岛：推冰壶进发光靶心（3 球/中靶即奖）、滚雪球变大堆成雪人、企鹅冰池共舞。
  - 🏴‍☠️ 沉船礁：冷暖声呐罗盘挖宝（随距离变色 + 滴答频率变化，到点挖箱）、荧光蘑菇 3 步记忆音符、海盗船泡泡大炮打海上移动气球靶。
- **`js/world_renderer.js` 扩展**：
  - 为 `volcano / candy / glacier / pirate` 渲染专属地面配色、特色地貌（火山岩浆纹理/草莓河/冰湖极光/搁浅海盗船甲板与荧光林）、以及全部新机关实体和反馈动画。
  - 集成海域渲染入口（委托给 `window.MochiSeaVoyage.renderSea(...)` 或在 `renderWorld` 中分流）。
  - 更新小地图与大地图绘制：在海面模式显示整片群岛海域 + 船位置 + 各岛图标与印章数；在岛屿模式显示当前岛屿细节，并支持一键切换查看群岛总览。

### Phase 4：14+ 真随机事件导演（`js/events_director.js`）+ 船坞/印章/群岛图 UI + PWA 同步
- **`js/events_director.js`**：
  - 取代 `game.js` 中硬编码的 6 事件循环，建立**智能加权真随机事件池**（避免最近 3 次重复，根据 `state.mode` 和当前岛屿过滤适用事件）：
  - **保留原有 6 个事件**（陆地通用/主岛）：
    1. `rainstorm` 🌧️ 突然下雨找伞/躲屋檐（➔ 彩虹宝箱）
    2. `windy_hat` 🍃 大风追飞舞草帽
    3. `hot_sun` ☀️ 烈日热浪找冰激凌/遮阳伞
    4. `lost_puppy` 🐶 迷路小狗送回狗窝（主岛）
    5. `cook_smoothie` 🍳 肚子饿了做苹果牛奶（主岛）
    6. `sleepy_night` 🌙 困了回屋睡觉（主岛）
  - **新增 7 个陆地随机事件（适配主岛及 4 座特色岛）**：
    7. `crab_thief` 🦀 调皮螃蟹举着金果子逃跑，追上轻点拦下夺回！
    8. `meteor_shower` 🌠 流星雨降临！天上落下 5 颗发光许愿星，限时 25 秒冲刺捡 3 颗赢大礼！
    9. `balloon_airdrop` 🎈 彩虹热气球空投 3 个飘浮气球礼盒，追上点击戳破接礼物！
    10. `picnic_scatter` 🧺 大风把小动物的 3 个野餐食物吹散在附近，帮它全部捡回篮子！
    11. `music_simon` 🎵 岛屿迷你音乐会！3 声简单彩色音符提示，踩对发光垫/琴键触发烟花派对！
    12. `bottle_treasure` 🍾 岸边冲上神秘漂流瓶，捡起激活限时发光 X 宝藏点，跑去挖宝！
    13. `firefly_mist` 🌫️ 发光雾气降临，跟随萤火虫光团（戴眼镜光圈更大）找到藏着礼物的猫头鹰！
  - **新增 3 个海上航行专属随机事件（在 `"sea"` 模式自动触发）**：
    14. `dolphin_rings` 🐬 海豚护航竞速！连续穿过海面 3 个发光水环加速拿大星！
    15. `whale_fountain` 🐋 喷水鲸鱼现身！划到鲸鱼附近看它喷水柱并捞起撒落的 3 个海上星箱！
    16. `bubble_whirlpool` 🌀 调皮泡泡漩涡群出现，绕着漩涡边缘吃掉外圈闪亮海星！
- **UI & 存档升级（`index.html`, `css/main.css`, `js/game.js`, `sw.js`）**：
  - 群岛大地图模态框支持切换「🏝️ 当前岛屿」/「🧭 群岛海域」，显示 5 座岛、印章进度（`🏅 0/12`），支持设为航海导航目标或快速登岛。
  - 背包模态框新增「⛵ Boats & Stamps（船坞与印章）」Tab，展示 4 艘船只解锁与切换、以及 4 座特色岛共 12 枚印章墙。
  - 更新 `sw.js` 缓存新 JS 文件清单（并提升缓存版本号，防止旧缓存残留）。

### Phase 5：端到端浏览器实测、调优与交接
- 运行 `node --check` 校验全部 `js/*.js`。
- 确认 `http://127.0.0.1:8090/` 服务正常，使用 `browser` subagent（`flash` 模型）全面测试：
  - 主岛加载 ➔ 0 console errors、0 network errors
  - 上船进入海上航行 ➔ 划船移动、海面互动、靠岸登岛
  - 4 座特色岛屿（`volcano`, `candy`, `glacier`, `pirate`）逐一验证地标渲染差异与特色小游戏可玩性
  - 触发随机事件、打开群岛航海图与船坞/印章面板
- 修复测试发现的任何问题，更新 `PROJECT_HANDOFF.md` 与 `V4_RELAY_STATE.md` 标记 `ALL_DONE`。
