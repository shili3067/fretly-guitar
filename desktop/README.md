# 1000 小时桌面客户端

## 启动

源码开发使用 Node.js 22.12 或更新版本，以及项目锁定的 pnpm 10.29.2。macOS 和 Windows 都在仓库根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm run electron
```

`pnpm run electron` 先构建界面，再启动 Electron。`pnpm run electron:dev` 启动带刷新快捷键和「开发」菜单的桌面开发模式。原来的 `pnpm run desktop` 也可以启动。两种模式默认共用本机资料库。

同一用户只运行一个桌面实例。再次启动会唤回已有窗口，使用临时资料目录调试时也一样。要切换开发模式，请先完全退出客户端，macOS 上按 `⌘Q`，再运行对应的启动命令。

首次安装依赖会下载 Electron。要使用已有运行时，可以将 `FRETLY_ELECTRON` 指向 Electron 可执行文件的绝对路径。

已打包的客户端可直接打开。macOS 打开 DMG 后将应用拖进「应用程序」，也可解压 ZIP 后打开其中的应用。Windows 解压 ZIP 后，运行解压目录里的 `1000 小时.exe`，保留同目录的运行时文件。安装版运行下载的安装程序。

## 打包

从仓库根目录运行。首次构建需要联网下载目标平台的 Electron 和打包工具。产物在 `release/`。

| 目标 | 命令 | 产物 |
| --- | --- | --- |
| macOS Apple Silicon | `pnpm run desktop:pack:mac --arm64` | DMG、ZIP |
| macOS Intel | `pnpm run desktop:pack:mac --x64` | DMG、ZIP |
| Windows x64 免安装 | `pnpm run desktop:pack:win` | ZIP |
| Windows x64 安装版 | `pnpm run desktop:pack:win:installer` | NSIS 安装 EXE |

在 macOS 上构建 Mac 包，在 Windows 上构建 Windows 安装包。Windows ZIP 也可在 macOS 上交叉构建。需要固定 Electron 版本时，更新 `package.json` 和 `pnpm-lock.yaml`。构建只收录应用文件及运行时，不收录项目的 `data/`、用户资料库和本机配置。

本地构建默认供测试使用。对外分发前应配置 macOS Developer ID 签名及公证，并按分发要求签署 Windows 产物。Windows 配置默认跳过 EXE 签名和资源编辑，分发签名版时需要调整该配置。

## 数据位置

| 内容 | macOS | Windows |
| --- | --- | --- |
| 默认资料库 | `~/Documents/1000 小时资料库` | Windows「文档」目录下的 `1000 小时资料库` |
| 本机配置与界面缓存 | `~/Library/Application Support/1000-hours/` | `%APPDATA%\1000-hours\` |

Windows「文档」可能由 OneDrive 或系统策略重定向。首页「资料库」显示实际路径，并可直接打开。使用「迁移资料库」可将资料库复制到另一个空目录并切换过去，原目录保留。配置目录的 `library.json` 保存当前资料库路径和选定的摄影文件夹。

资料库中使用以下文件：

- `library-data.json` 是主数据文件，包含吉他进度、其他模块打卡、香水配方、首次打开时间和成就记录。
- `scores/` 保存已有导入曲谱。导入整库备份后，当前曲谱集位于 `score-sets/<id>/`，由主数据的 `scoreSet` 指定。每首曲谱包含元数据、小节、播放事件和 SVG 谱行。
- `snapshots/` 是吉他进度的本机恢复快照。`backups/` 保存每次恢复前自动生成的整库备份。

升级首次打开旧资料库时，程序会读取原有的 `state.json`、`skill-log.json` 和本机配置中的成就字段，写入主数据文件，并继续使用已有曲谱。旧的进度和打卡文件会保留。旧香水配方会在原有桌面配置第一次加载界面时，从界面缓存转存到主数据文件。摄影作品仍从选择的文件夹直接读取。

## 导出与恢复

1. 在首页右上角打开「资料库」，点击「导出 JSON 备份」，选择文件保存位置。
2. 到另一台电脑或需要恢复时，打开「资料库」，选择「导入 JSON 备份」。
3. 程序验证格式并展示替换确认。确认后会先把当前资料库保存到 `backups/`，再应用导入的数据。取消或验证失败会保留当前资料库。

一份备份包含吉他进度、模块打卡、香水配方、成就和用户导入曲谱，曲谱 SVG 也在 JSON 内。摄影原图和摄影文件夹路径需要另行迁移，历史恢复快照也留在原资料库。旧版吉他专用 JSON 仍可通过吉他练习台的进度导入功能恢复。

## JSON 结构

主数据与整库备份共用 `format: "fretly-library"` 和整数 `version: 1`。备份还包含 ISO 8601 字符串 `exportedAt` 和 `scores` 数组，主数据用 `scoreSet` 引用当前曲谱目录。

| 字段 | 内容 |
| --- | --- |
| `guitar` | `updatedAt` 与吉他进度 `state`，保留其独立的版本号 |
| `sessions` | 每次训练一条记录，含唯一 ID、模块 ID、任务、分钟、笔记、完成状态和时间 |
| `recipes` | 每份香水配方一条记录，含唯一 ID、名称、滴数和创建时间 |
| `achievements` | 首次打开时间与已播放庆祝的最高里程碑 |
| `scores` | 备份内的曲谱数组，每项由 `meta`、`bars`、`events`、`systems` 组成 |

事件时间戳以 Unix 毫秒计。新增模块时复用训练记录的 `skill` ID，模块专属数据可新增独立字段。改变字段语义或类型时应提高资料库版本，并为已发布的版本增加显式迁移。
