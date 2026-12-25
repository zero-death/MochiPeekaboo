# 🐾 《Peekaboo Mochi! Open Island》项目交接文档（V4 群岛航海与深度玩法版）

> 本文档已同步更新至 **V4 群岛航海与深度玩法正式收官版**（2026-12-24）。在完整保留 V3 亲子友好、零惩罚容错与温润混响配音配乐的基础上，全面升级为 **5 岛开放群岛 + 真实划船航海 + 4 座专属小游戏特色岛 + 16 个陆海真随机事件 + 船坞与 12 枚印章收集体系**。

---

## 1. V4 核心升级亮点

### 1.1 真实「划船 / 航海大海域」系统（[js/sea_voyage.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/sea_voyage.js)）
- **开放群岛海域（`4200 × 3400`）**：将主岛（Paw Island）与 4 座微缩特色岛屿连为一体，每座岛配有专属灯塔/地标、停泊码头光圈与印章进度徽章。
- **双模式无缝切换（`island` ⇄ `sea`）**：在任意岛屿码头扬帆出海或从群岛地图点击 `🧭 Sail` 即可下水划船；支持触屏/鼠标点击拖动与 WASD/方向键控制，伴随船桨交替划动、波浪起伏、V 型水花尾迹与轻柔划桨水声（`paddle`）。
- **亲子贴心航海与靠岸**：
  - 设定导航目标岛后，海面出现发光海流指示箭头 + 屏幕边缘罗盘气泡引导方向，顶部任务卡同步显示 `⛵ ➔ <目标岛>`。
  - 驶近目标岛停泊区可一键靠岸或平稳自动登岛；同时在地图中保留 `✨ Fast Sail` 快捷直达，照顾低龄宝宝。
- **丰富海面互动**：4 条连接各岛的洋流加速带（`1.5×`）、漂流瓶/海星/贝壳/木桶拾取物、伴游跃水海豚、喷水撒星鲸鱼，以及 Q 弹无惩罚的彩色泡泡礁石与小漩涡。
- **4 艘成长解锁船只（[js/words_data.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/words_data.js)、[js/illustrations.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/illustrations.js)）**：
  1. `raft`（🪵 Cozy Raft，默认解锁，`1.0×` 速度）
  2. `rowboat`（🚣 Sunny Rowboat，10 ⭐ 或 2 💮 解锁，`1.25×` 速度）
  3. `sailboat`（⛵ Rainbow Sailboat，25 ⭐ 或 5 💮 解锁，`1.5×` 速度）
  4. `speedboat`（🚤 Bubble Speedboat，45 ⭐ 或 9 💮 解锁，`1.8×` 速度）

### 1.2 4 座差异化特色岛屿 & 12 枚印章小游戏（[js/world_gen.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/world_gen.js)、[js/island_games.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/island_games.js)、[js/world_renderer.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/world_renderer.js)）
每座特色岛均为独立地形配色、独立地标建筑与独立状态缓存（离岛再返保留进度），各自包含 3 枚印章（共 12 枚）：
1. **🌋 Crystal Volcano Isle（火山宝石岛）**
   - 6 处红/蓝/黄发光水晶矿脉敲击采矿（`volcano_crystals`）
   - 3 色火山图腾祭坛集齐水晶点亮烟花宝箱（`volcano_totem`）
   - 3 处热泉间歇喷泉弹射吃空中浮星 + Q 弹滚石赛道夺黄金矿石（`volcano_gold`）
2. **🍭 Candy Bakery Isle（糖果烘焙岛）**
   - 草莓河与华夫饼桥、巨型姜饼甜点屋图标公式甜点订单（完成 3 单获 `candy_orders`）
   - 3 个棉花糖大跳床空中连跳吃彩虹星（`candy_jump`）
   - 彩虹糖果转盘机匹配色块掉糖果雨（`candy_wheel`）
3. **❄️ Aurora Glacier Isle（极光冰川岛）**
   - 动态极光天幕 + 冰壶滑道靶场推冰壶入靶（`glacier_curling`）
   - 雪地滚雪球越滚越大拼成巨型雪人开礼盒（`glacier_snowman`）
   - 企鹅音乐冰池靠近共舞撒冰晶星（`glacier_penguins`）
4. **🏴‍☠️ Sunken Ship Cove（沉船秘境礁）**
   - 搁浅木质海盗船甲板泡泡大炮击破海面飘动气球靶（`pirate_cannon`）
   - 冷暖声呐罗盘寻宝（蓝➔黄➔红渐快滴答提示 + 挖宝，`pirate_sonar`）
   - 荧光蘑菇林 3 步记忆音符阵（零惩罚重播演示，`pirate_mushrooms`）

### 1.3 16 个陆海真随机事件导演（[js/events_director.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/events_director.js)）
- 取代旧版硬编码循环，采用**加权防连重**策略并按当前模式（陆地/海上）与岛屿自动筛选；点击 HUD 顶部 `🎲`（`#btn-random-event`）或控制台 `window.MochiGame.triggerRandomEvent(id)` 均可随时触发。
- **保留 6 个经典陆地情境事件**：`rainstorm`、`windy_hat`、`hot_sun`、`lost_puppy`、`cook_smoothie`、`sleepy_night`。
- **新增 7 个跨岛陆地随机事件**：`crab_thief`（螃蟹偷金果）、`meteor_shower`（流星雨许愿星）、`balloon_airdrop`（彩虹气球空投）、`picnic_scatter`（拾回吹散野餐）、`music_simon`（岛屿音符派对）、`bottle_treasure`（漂流瓶藏宝点）、`firefly_mist`（萤火虫迷雾寻猫头鹰）。
- **新增 3 个海上航行专属事件**：`dolphin_rings`（海豚穿环竞速）、`whale_fountain`（鲸鱼喷水星箱）、`bubble_whirlpool`（泡泡漩涡采海星）。

### 1.4 群岛导航 UI、船坞印章墙与 PWA 离线同步（[index.html](file:///d:/MochiPeekaboo/MochiPeekaboo/index.html)、[css/main.css](file:///d:/MochiPeekaboo/MochiPeekaboo/css/main.css)、[sw.js](file:///d:/MochiPeekaboo/MochiPeekaboo/sw.js)）
- **大地图模态框**：支持 `🏝️ Island` / `🧭 Sea Map` 一键切换，顶部展示总印章进度（`💮 X/12`），底部 5 岛卡片支持 `🧭 Sail` 导航出海与 `✨ Fast Sail` 直达。
- **背包新增「⛵ Boats & Stamps」Tab**：内置 4 艘船只矢量 SVG 展示、解锁与切换，以及 4 岛 12 枚印章收集墙。
- **存档与音频兼容**：保留原有 135 条 `qwen3-tts-flash`（`Cherry`）温润混响英文语音与多轨动态 BGM，新增 12 种 V4 专属音效（`paddle/mine/geyser/cannon/balloon_pop/ice_bump/radar_ping*/dolphin/whale/stamp_win`）；旧版 `localStorage` 存档自动平滑兼容至 V4 字段；Service Worker 已同步升级至 `mochi-offline-v4-20261224`（19 项核心资源 + 135 条离线语音）。

---

## 2. 脚本架构与加载顺序（`index.html`）

1. [js/words_data.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/words_data.js) (`window.MOCHI_DATA`) — 词汇、5 岛元数据、4 艘船只、15 种特色宝物、16 项随机事件目录
2. [js/illustrations.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/illustrations.js) (`window.MOCHI_ART`) — 物品与 4 艘船只 SVG 绘制
3. [js/audio_engine.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/audio_engine.js) (`window.MochiAudio`) — 混响人声、自适应 BGM、自然声景与 V4 音效
4. [js/world_gen.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/world_gen.js) (`window.MochiWorldGen`) — 主岛与 4 座特色岛屿生成与持久缓存
5. [js/sea_voyage.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/sea_voyage.js) (`window.MochiSeaVoyage`) — 开放海域航行、划船物理、海洋交互与大/小海图渲染
6. [js/island_games.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/island_games.js) (`window.MochiIslandGames`) — 4 座特色岛屿 12 枚印章专属小游戏引擎
7. [js/events_director.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/events_director.js) (`window.MochiEventsDirector`) — 16 个陆/海随机事件导演、交互与叠加渲染
8. [js/world_renderer.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/world_renderer.js) (`window.MochiWorldRenderer`) — 主岛/4 特色岛/海域统一 2.5D 渲染与极光/声呐特效
9. [js/game.js](file:///d:/MochiPeekaboo/MochiPeekaboo/js/game.js) (`window.MochiGame`) — 主循环、输入、HUD/模态框交互、存档与调试接口

---

## 3. V4 端到端实测与收官结论（2026-12-24）

- **静态语法校验**：全部 10 个 `js/*.js` 与 `sw.js` 均通过 `node --check`（0 错误）。
- **真机无头浏览器全链路实测（`1280×800` & iPad 横屏 `1024×768`）**：
  - **运行健康度**：`0` 控制台错误、`0` 页面未捕获异常、`0` 网络失败请求（无任何 404）。
  - **全链路覆盖**：主岛启动与 HUD 随机事件按钮（`#btn-random-event`）➔ 群岛大地图切换与导航出海 ➔ 真实划船移动、尾迹、海洋事件（`dolphin_rings` / `whale_fountain` / `bubble_whirlpool`）与靠岸登岛 ➔ 4 座特色岛屿（`volcano` / `candy` / `glacier` / `pirate`）专属渲染与小游戏互动 ➔ 7 个新增陆地事件逐一渲染验证 ➔ 船坞 4 船 SVG 与 12 枚印章墙布局验证。
  - **收官回归修复**：修复了 `#btn-random-event` 误触 `.weather-btn` 监听、出海时清除陆地事件并切换为航海目标任务卡、大地图/背包模态框顶栏单行对齐，以及 `1024×768` iPad 横屏下右侧 `🎵` 按钮防裁切，复测全部通过。

---

## 4. 试玩入口

- **电脑本机**：`http://127.0.0.1:8090/`
- **启动局域网服务**：运行 `python -u scripts\lan_server.py`（或双击 `2_Start_iPad_Game_8090.bat`），iPad/手机访问控制台输出的局域网 `http://<本机IP>:8090/` 即可离线畅玩。
