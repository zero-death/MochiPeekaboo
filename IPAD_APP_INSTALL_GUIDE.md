# 📱 《Peekaboo Mochi》iPad 原生 App 编译与安装指南（Windows + 免费 Apple ID）

本项目已内置完整的 **纯原生 Swift iPadOS App 工程**（[ios-app/](file:///d:/MochiPeekaboo/ios-app/project.yml)），打包后体积约 **5.5 MB**：

* **彻底脱离局域网与电脑**：全部代码、画布素材和 **135 条英文原声配音** 全部打进 App 安装包，离线点开即玩。
* **声音绝对稳定**：所有英文语音由 iPad 原生 `AVAudioPlayer` 直接从本地包播放，**无视 iPad 静音键**，切后台/锁屏回来自动恢复背景音乐与音效。
* **强制横屏 + 物理锁死防误触放大**：`WKWebView` 底层彻底禁用双指缩放、双击放大和页面滚动，并自动适配 iPad 宽视野镜头，再也不会突然放大到“满屏只剩一只猫”。
* **防误退全屏**：隐藏顶部状态栏、边缘手势二次确认，孩子怎么点都不会误触退出。

---

## 第一步：在 GitHub 免费云端编译出 `.ipa` 安装包（无需 Mac）

因为编译 iOS `.ipa` 需要 macOS 上的 Xcode，项目已配置好 **GitHub Actions 自动云端打包脚本**（[.github/workflows/build-ipad-ipa.yml](file:///d:/MochiPeekaboo/.github/workflows/build-ipad-ipa.yml)），免费账号也能直接用：

1. 在 GitHub 上新建一个仓库（**Private 私有** 或 **Public 公开** 均可，例如 `MochiPeekaboo`）。
2. 在本机 `D:\MochiPeekaboo` 打开 PowerShell，把代码推送上去（`.gitignore` 已自动排除备份音频，上传只有约 5 MB，几秒完成）：
   ```powershell
   cd D:\MochiPeekaboo
   git init
   git add .
   git commit -m "Build Peekaboo Mochi native iPad app"
   git branch -M main
   git remote add origin https://github.com/你的用户名/MochiPeekaboo.git
   git push -u origin main
   ```
3. 打开 GitHub 仓库顶部的 **Actions** 页面 → 点进 **Build Peekaboo Mochi iPad IPA**（约 2 分钟编译完成）。
4. 编译变绿后，滑到页面最下方 **Artifacts**，点击 **`PeekabooMochi-iPad-IPA`** 下载并解压，即可得到 **`PeekabooMochi-iPad.ipa`**！

> 💡 如果以后你修改了游戏内容，只要再 `git push` 一次（或在 Actions 页面点 **Run workflow**），2 分钟后就能拿到新版 `.ipa`。

---

## 第二步：在 Windows 上用免费 Apple ID 把 `.ipa` 装进 iPad

推荐使用免费工具 **Sideloadly**（Windows 界面最简单、对家庭使用最省心，且支持 **Wi-Fi 自动 7 天续签**）：

1. 在 Windows 电脑上安装：
   * 官方版 **iTunes**（注意：下载苹果官网独立安装包版本，不要用微软商店版，用于驱动识别 iPad）
   * **Sideloadly**（官网 `https://sideloadly.io/`，下载 Windows 64-bit）
2. 用数据线把 **iPad 连接到 Windows 电脑**，iPad 上弹出“信任此电脑”时点 **信任** 并输入锁屏密码。
3. 打开 **Sideloadly**：
   * 把刚才解压出的 **`PeekabooMochi-iPad.ipa`** 拖进左侧 IPA 图标框；
   * 在 **Apple ID** 处输入你的免费 Apple ID 邮箱；
   * 展开 **Advanced Options**，建议保持勾选 **Wi-Fi Refresh**（开启自动续签）；
   * 点击 **Start**，按提示输入 Apple ID 密码和手机收到的 6 位双重验证码。
4. 等待约 20 秒提示 **`Done`**，小墨的专属图标就已经出现在 iPad 桌面上了！

---

## 第三步：在 iPad 上首次信任 & 孩子防误退设置（仅需做一次）

1. **信任开发者证书（首次安装必须）**：
   * 打开 iPad **设置 → 通用 → VPN 与设备管理**（旧版叫“描述文件与设备管理”）→ 点开你的 Apple ID → 点击 **信任**。
   * 如果 iPad 系统是 iPadOS 16 及以上，首次打开提示需要开启开发者模式，请在 **设置 → 隐私与安全性 → 开发者模式** 中打开并按提示重启一次。
2. **开启无线自动续签（告别每 7 天插线！）**：
   * 苹果对免费 Apple ID 自签的 App 规定每 **7 天** 续签一次；
   * 只要 Windows 电脑上的 Sideloadly 保持开机后台运行（托盘图标在），且电脑与 iPad 连在同一个家庭 Wi-Fi 下，**Sideloadly 会在第 6 天自动在后台帮你无线续签**，孩子的游戏存档（星星、图鉴、服装）**完全不会丢失**！
3. **强烈推荐：开启 iPad「引导式访问」（让孩子彻底专心玩）**：
   * 打开 iPad **设置 → 辅助功能 → 引导式访问**（开启并设一个家长密码）。
   * 打开《Peekaboo Mochi》App 后，**连续按三下电源键/主屏幕键** 启动引导式访问，孩子就完全退不出游戏、点不到通知或别的 App；要退出时家长再按三下输入密码即可。

---

## 附：如果日后借到/换了 Mac 电脑

在 Mac 上直接运行两条命令即可用 Xcode 打开并插线运行到 iPad：
```bash
python3 scripts/sync_ios_web_assets.py
cd ios-app && xcodegen generate && open PeekabooMochi.xcodeproj
```
在 Xcode 中选择你的 Apple ID Team，插上 iPad 点 **Run (▶)** 即可直接安装。
