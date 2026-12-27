# 随插件附带的字体

## 京华老宋体（KingHwa OldSong）v3.0

- 作者 / 发布方：活字库（huozi.cool）。
- 来源页面：<https://huozi.cool/article/1780107524889.html>
- 官方字体目录：<https://huozi.cool/api/fonts>（条目 `fonts_京華老宋体v3.0`）；许可配置：<https://huozi.cool/api/license-config>。
- 文件：`KingHwa_OldSong-v3.0.ttf`，33,259,644 字节，未修改官方原版文件。
- SHA-256：`F7FEF9FC413E9E2343F0BB432C51CCA41C44B8FE37F071DC86B050896AE9F9E2`。
- 官方授权口径：免费商用，可用于软件、网页等嵌入与复制传播；不可单独出售字体文件，**不可修改字形**。再分发时请保留本说明与官方文件，不把字体单独售卖。
- 字体内部英文 family 为 `KingHwaOldSong`；CSS 优先使用该名称，以便 Windows Chromium / Electron 匹配已安装字体。

这份字体文件不属于插件代码的 MIT 许可；它仅按上述官方授权口径随插件原样附带。

## 为什么字体随包附带，但还需要安装？

界面字体由运行 DSH 的 Chromium / Electron 使用操作系统字体库渲染。**插件不会在后台修改你的系统字体，也不会在运行时联网下载字体。** 因此，只安装插件时，其他 10 个字体选项仍可正常使用；要选择「京华老宋体」并获得真正的老宋体字形，需要先把随包原版字体安装到操作系统一次。

### Windows 可选安装（当前用户，无需管理员权限）

在仓库根目录打开 PowerShell，任选其一：

```powershell
# 只复制到当前 Windows 用户的字体库并登记；不修改系统级字体目录
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-kinghwa-font.ps1
```

也可以手工安装：把 `assets/fonts/KingHwa_OldSong-v3.0.ttf` 复制到 `%LOCALAPPDATA%\Microsoft\Windows\Fonts\`，然后在注册表 `HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts` 新增字符串值 `KingHwa OldSong v3.0 (TrueType)`，数据为该文件的完整路径。

安装后请**完整退出并重新启动 DSH**。Chromium 会缓存字体列表，仅刷新页面或重开窗口可能仍显示回退字体。若系统已经装过同名字体，请先退出 DSH；脚本不会覆盖哈希不同的现有文件，除非明确传入 `-Force`。

### macOS / Linux

macOS 可双击或通过「字体册」安装该 TTF；Linux 可将其放入 `~/.local/share/fonts/` 后运行 `fc-cache -f`。非 Windows 平台的可用性与回退效果未实测，欢迎反馈。

## 不随包分发的字体

- **Apple SF Pro**：受 Apple 许可限制，插件不打包、不下载。在 Apple 设备上由 CSS 优先使用 `-apple-system` / `SF Pro Display` / `SF Pro Text`；Windows 上自动回退到 Segoe UI Variable / Microsoft YaHei UI 等系统字体，界面会显示「需 macOS · 当前自动回退」。
- **Microsoft YaHei（微软雅黑）**：由 Windows 提供，插件不打包。其他系统未安装时沿 `Noto Sans SC / sans-serif` 回退。
