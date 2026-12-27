# 外观工坊 · dsh-plugin-appearance-studio

<img src="assets/icon.png" width="96" height="96" alt="外观工坊图标：暖色纸张、Aa 字样与三枚配色色块">

给 DeepSeek Harness 桌面界面增加一个「外观」入口：把演示文稿插件 **dsh-ppt** 的配色、字体搭配和封面纹理语言带到整个 DSH 界面。打开面板、点一下即可预览，选择自动保存在当前浏览器，也能一键恢复原生外观。

[English summary](#english-summary)

![外观工坊面板：主题、字体与背景选择](docs/preview-studio.png)

| 浅色：柔和信号 · 流体拓扑波纹 | 深色：极光发布会 · 2.5D 菱形网格 |
| --- | --- |
| ![浅色示例](docs/preview-light.png) | ![深色示例](docs/preview-dark.png) |

![11 种字体选择](docs/preview-fonts.png)

![浅色 + 京华老宋体效果](docs/preview-kinghwa.png)

## 能做什么

- **24 套配色**：16 套「明亮投影」与 8 套「沉浸舞台」，来自 `dsh-ppt@1.3.2` 的演示主题目录。保留主题名称、气质说明、适用场景、原始色板、强调色与按钮墨色规则。
- **11 种字体选择**：其中 8 种与 `dsh-ppt@1.3.2` 的字体系统同源：主题原配 + 7 种显式字体搭配；另提供苹果 SF Pro、微软雅黑、京华老宋体三项。
- **6 种封面纹理 + 素色**：四种原版 SVG 纹样（同心圆环、流体拓扑波纹、2.5D 菱形网格、极简社论弧线）及两种规则平铺纹样（建筑点阵、细线坐标网）。
- **自由组合**：24 主题 × 11 字体 × 7 背景；字体、配色、纹样互不绑定。
- **即时预览与本地保存**：点选立刻应用，刷新后恢复上次选择；「恢复原生」移除插件注入的配色、纹样和字体。
- **键盘可用**：Tab 在面板内循环，Esc 关闭；方向键在主题、字体或背景单选项间切换。
- **轻量、无第三方运行时依赖**：纯 ESM 浏览器客户端，构建为 DSH 可加载的模块；不联网加载资源。

### 24 套配色

- **明亮投影（16）**：柔和信号、蔚蓝战略、钴蓝简报、霁蓝政务、故宫丹宸、清澄学术、森系社论、暖石极简、知行讲义、苹果极简白、金融时报粉、循证医学蓝绿、翡翠战略、社论红标、硅谷创投白、极光产研。
- **沉浸舞台（8）**：瑞士脉冲、天鹅绒标准、数据漂移、极繁大字、黑曜石路演、黑金典藏、极光发布会、黑曜终端。

配色通过 DSH 设计令牌作用于侧栏、卡片、输入框、弹窗、代码块等表面。演示墨色与宿主表面组合后若低于 WCAG AA 4.5:1，会朝主题主墨色微调文字到刚好达标；不会替换主题底色或强调色。

### 11 种字体

| 选项 | 来源 | 说明 |
| --- | --- | --- |
| 主题原配 `theme` | dsh-ppt 主题 | 跟随当前主题的原生标题 / 正文字体栈 |
| 幼圆等宽 `arcade` | dsh-ppt 显式搭配 | 幼圆 + 等宽 |
| 中宋+楷书 `songkai` | dsh-ppt 显式搭配 | 宋楷组合 |
| 工程仿宋 `fangsong` | dsh-ppt 显式搭配 | 仿宋与等宽 |
| 重磅画报黑 `poster` | dsh-ppt 显式搭配 | 高冲击标题，900 字重 |
| 千禧新宋 `retro98` | dsh-ppt 显式搭配 | 千禧年桌面风格 |
| 思源书宋 `serif` | dsh-ppt 显式搭配 | 衬线标题与书宋 |
| 现代思源黑 `modern` | dsh-ppt 显式搭配 | 现代无衬线 |
| 苹果 SF Pro `sf-pro` | Apple 系统字体 | 不随包分发；Apple 设备用系统原生字体，其他系统自动回退 |
| 微软雅黑 `yahei` | Windows 系统字体 | 不随包分发；其他系统未安装时回退无衬线字体 |
| 京华老宋体 `kinghwa` | 活字库 v3.0 官方原版 | TTF 原样随包附带，需安装到操作系统后生效（见下） |

字体通过根元素令牌应用：正文 / 输入使用主题或搭配的 body 栈，主标题、页面标题、品牌字样使用 display 栈并套用演示字重，等宽标签使用 mono 栈。外观工坊面板保持固定 UI 字体，避免选项本身变得不可读。

> **实际字形取决于操作系统装了哪些字体。** 插件不会联网下载字体，也不是把演示稿里的字体内嵌进 DSH。缺少某个字体时沿 CSS 字体栈逐级回退。dsh-ppt 同源指字体名称、字体栈、等宽与标题字重规则一致。

### 背景纹样

| 值 | 名称 | 来源 |
| --- | --- | --- |
| `none` | 素色 | 只保留主题底色 |
| `dots` | 建筑点阵 | 24px 平铺点阵，使用主题强调色 |
| `grid` | 细线坐标网 | 48px 平铺坐标网，使用主题细线色 |
| `rings` | 同心圆环 | dsh-ppt 原版右侧同心圆环 |
| `waves` | 流体拓扑波纹 | dsh-ppt 原版四条流线 |
| `isometric-mesh` | 2.5D 菱形网格 | dsh-ppt 原版右上等轴测网格 |
| `editorial-arcs` | 极简社论弧线 | dsh-ppt 原版右下同心弧与对齐线 |

纹样下叠一层由当前主题色板生成的淡色渐变；选择纹样时，两层原本不透明的应用框架会让出底图（`--dsw-alias-bg-base: transparent`），避免纹样被叠加的底层冲淡，同时保留卡片、输入框、菜单与侧栏的层次。

「同源」指选项与来源定义对齐：配色采用原主题色板并适配 DSH 令牌，SVG 纹样采用官方封面渲染器相同几何与锚点，**不是把一张幻灯片或海报版式逐像素铺进界面**。演示画布里的页面装饰、图片遮罩与 3D 场景不会整套变成应用皮肤。

## 安装

- **支持环境**：在 Windows 11 的 DeepSeek Harness 桌面版 `0.3.0-rc.5` 上实测；其他系统与 DSH 版本未逐一验证。包声明兼容范围为 `>=0.3.0-rc.5 <0.4.0`。
- **不要求预先安装 dsh-ppt**：主题与字体目录快照已随包附带，运行时不读取 dsh-ppt。

本版本已发布到 npm。在 DSH 0.3 的终端里可以直接安装固定版本：

```powershell
dsh plugin add dsh-plugin-appearance-studio@1.2.2
```

> DSH 内置的 pnpm 可能跳过发布未满 24 小时的新版本；刚发布时请像上面一样写明确版本号。安装后刷新界面；若左侧栏没有马上出现入口，完整重启一次 DSH。点击左下角 **外观**（折叠侧栏后是调色盘图标）即可打开。

### 备用安装方式：GitHub Release 预构建包

如果暂时无法从 npm 安装，可在 [Releases](https://github.com/Jasoniscoming/dsh-plugin-appearance-studio/releases) 页面手动下载 `.tgz`，然后用版本固定的下载地址或本地文件路径安装：

```powershell
dsh plugin add "https://github.com/Jasoniscoming/dsh-plugin-appearance-studio/releases/download/v1.2.2/dsh-plugin-appearance-studio-1.2.2.tgz"
# 或下载后：
dsh plugin add "C:\你保存压缩包的目录\dsh-plugin-appearance-studio-1.2.2.tgz"
```

若从社区目录安装，目录会同时展示 npm 与 GitHub Release 两种来源。

### 可选：安装随包的京华老宋体

`assets/fonts/KingHwa_OldSong-v3.0.ttf` 是活字库发布的未修改官方原版 v3.0，随包原样附带，但**不会自动写入你的系统**。没有安装时选「京华老宋体」会显示回退字体（如华文中宋）。

在插件源码 / 解压目录的根目录打开 PowerShell，可运行可选安装脚本（仅当前 Windows 用户，无需管理员权限；先校验原版 SHA-256）：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-kinghwa-font.ps1
```

然后**完整退出并重启 DSH**，让 Chromium 字体缓存刷新。也可按 [assets/fonts/README.md](assets/fonts/README.md) 手工安装。macOS / Linux 的安装方式与未实测说明也在该文件。

Apple SF Pro 受 Apple 许可限制，不打包、不下载；微软雅黑由 Windows 提供，也不随包分发。

## 使用与恢复

- 点选主题、字体和背景会立即预览并自动保存，点「完成」或右上角关闭面板；Esc 也可关闭。
- 点「恢复原生」移除插件注入的配色、字体和纹样，回到 DSH 原生外观。
- 选择存于当前浏览器 `localStorage` 的 `dsh.appearance.studio.v1` 键，结构如 `{"theme":"soft","scene":"waves","font":"kinghwa"}`。换浏览器、换设备或清理站点数据后不会同步。
- 主题、场景、字体 ID 均做了白名单校验；缺失的旧字段回退到原生主题、素色背景、主题原配字体，无法识别的值不会写入 CSS。
- 配色通过覆盖 DSH 的 `--dsw-alias-*` / `--dsw-specific-*` 令牌应用到 `document.body`，背景在同一层注入；字体令牌和 `data-das-font` 单独应用到根元素，因此三项可独立组合，也可单独恢复。

## 隐私、权限与文件

- **无账号、无 Token、无遥测、无运行时联网请求。** 插件不读取会话内容，不发送聊天数据，不改动模型、工作区文件或 DSH 配置。
- **浏览器侧改动**仅包括：当前页面根元素 / `body` 上的内联样式属性与 `data-*` 标记；当前站点 `localStorage` 的 `dsh.appearance.studio.v1` 键；侧栏入口与右侧面板 DOM。
- **Host 侧入口为空**（`index.js` 只声明空 `apply` 生命周期），不注册网络端点或工具。
- `scripts/install-kinghwa-font.ps1` 是用户主动运行的可选字体安装器：读取随包 TTF 并校验哈希，复制到当前用户字体目录，写入 `HKCU` 字体登记；不自动执行、不联网、不提升权限。若已有不同文件，默认拒绝覆盖，需显式 `-Force`。
- `scripts/build.mjs`、`scripts/sync-presentation-themes.mjs`、`scripts/verify.mjs` 用于开发与测试；`sync` 只会在开发者手动构建时读取本机 dsh-ppt，普通用户运行插件不执行这些脚本。

## 更新演示目录

`src/presentation-themes.generated.js` 是 `dsh-ppt@1.3.2` 的检查快照：24 套主题色板、原生标题 / 正文字体、7 套显式字体搭配。它记录上游来源版本和哈希，运行时无需安装 dsh-ppt。

```powershell
npm run build       # 有 dsh-ppt 时尝试同步快照，再生成 lib/client.js
npm run verify      # 校验快照、配色对比度、纹样、字体规则与构建产物
npm run sync-themes # 如已安装新版 dsh-ppt，仅重新同步目录快照
```

若 dsh-ppt 不在默认 profile，可设置 `DSH_PPT_THEMES` 指向其 `deck-themes.mjs`，`DSH_PPT_CLIENT` 指向其 `lib/client.js`。同步后需要重新构建；运行中的界面刷新或重启 DSH 后生效。上游更新不会在运行时自动改变界面。

发布包内 `lib/client.js` 已由 `src/client.js` 与快照构建生成，请勿手改。开发时改 `src/client.js` 后运行 `npm run build`。

## 许可与署名

- **本插件代码**：MIT，见 [LICENSE](LICENSE)，Copyright (c) 2026 Jasoniscoming。
- **主题与字体搭配快照**：派生自 [dsh-ppt](https://github.com/STARDUSTLC666/dsh-ppt) 1.3.2（MIT，Copyright (c) 2026 stardustlc）；完整上游许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- **京华老宋体 v3.0**：活字库（huozi.cool）官方原版，独立于 MIT；来源、官方授权口径、SHA-256 与再分发说明见 [assets/fonts/README.md](assets/fonts/README.md)。
- Apple SF Pro 与 Microsoft YaHei 不随包分发；各商标归其权利人所有。

欢迎提交 Issue 与 Pull Request：<https://github.com/Jasoniscoming/dsh-plugin-appearance-studio/issues>。

## English summary

Appearance Studio adds a theme, font, and background picker to DeepSeek Harness. It includes a checked-in snapshot of 24 color palettes, 7 explicit font pairings, and 4 SVG cover patterns from `dsh-ppt@1.3.2`, plus three extra font choices: Apple SF Pro (system font, macOS-only availability), Microsoft YaHei (Windows system font), and KingHwa OldSong v3.0 (official TTF bundled unchanged; install the font separately to use its glyphs). Choices apply instantly, persist in browser `localStorage`, and can be reset to the native DSH look. The plugin makes no network requests and collects no data. Code is MIT-licensed; third-party notices and font terms are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [assets/fonts/README.md](assets/fonts/README.md).
