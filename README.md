# Fretly

个人吉他练琴台：今日课表、速度阶梯、一分钟换和弦、六线谱选段循环、绝对音感训练，以及六条技能线 × 10 级的等级系统。

- [等级体系与设计依据](LEVELS.md)
- [课程规划](CURRICULUM.md)

## 一键启动

只需要 Node.js（20.19+），不需要 Python 或 Docker。

```sh
./local.sh            # 构建前端（有改动才构建）并启动
./local.sh stop       # 停止
./local.sh logs       # 看日志
```

国内网络装依赖慢时加 `FRETLY_CN=1`。也可以用 Docker：`./start.sh`（可选）。

| 设备 | 地址 | 说明 |
|---|---|---|
| 电脑 | http://localhost:8000 | 本机可直接用麦克风 |
| 手机（同一 Wi-Fi） | https://电脑IP:8443 | 浏览器只允许 HTTPS 页面用麦克风 |

**手机第一次使用**：先在手机浏览器打开 `http://电脑IP:8000/ca` 下载根证书并安装。iPhone 装完还要到「设置 → 通用 → 关于本机 → 证书信任设置」里打开信任。然后用「添加到主屏幕」，就像 App 一样全屏打开。

存档在 `data/state.json`，每小时在 `data/snapshots/` 留一份快照，备份 `data/` 即可。

### 把旧进度带过来

旧版进度存在 `127.0.0.1:4173` 这个地址的浏览器里，换了地址浏览器读不到。两种办法：

1. `./local.sh` 启动后，再运行一次 `pnpm dev` 打开 http://127.0.0.1:4173 。新版会自动把旧存档转换成新格式，并通过开发代理同步到存档服务。
2. 或者在旧地址打开新版，点「记录 → 导出备份」，再到新地址「导入备份」。

## 本地开发

```sh
pnpm install --frozen-lockfile
pnpm dev          # http://127.0.0.1:4173
pnpm serve        # 另开一个终端跑存档服务（8000），dev 会把 /api 转发过去
pnpm test         # 单元测试（node:test）
```

没有存档服务时一切照常，进度只存在浏览器里，右上角显示「仅本机」。

## 架构

```
浏览器（PWA，电脑 / 手机）
  ├─ 节拍器、示范音、听音、麦克风节奏检测：全部在前端（Web Audio / AudioWorklet）
  ├─ 等级引擎：src/progress/（纯函数，有单元测试）
  └─ 存档：localStorage 缓存 + /api/state 同步
Node 存档服务（server/，零依赖）
  ├─ /api/state：只接受更新的版本，按小时快照
  ├─ /ca：局域网 HTTPS 根证书（scripts/make-cert.sh 生成）
  └─ 8000 http / 8443 https
```

## 目录

| 路径 | 内容 |
|---|---|
| `src/main.jsx` · `src/components/` | React 外壳、曲库、课程卡片 |
| `src/practice-engine.js` | 练习引擎（播放、计时、等级） | |
| `src/progress/` | 等级定义（`tracks.js`）与引擎（`engine.js`） |
| `src/planner.js` | 今日课表 |
| `src/state.js` | 存档格式、旧版迁移、同步 |
| `src/ui/` | 等级面板、图标、一分钟换和弦、提示 |
| `src/mic/`、`src/progress/timing.js` | 麦克风起音检测与节奏评分 |
| `server/` | Node 存档服务（零依赖） |
| `tests/` | 单元测试 |

## 麦克风「听我弹」

练习区点「听我弹」，允许麦克风后：

- 节奏表实时显示每一下是抢拍还是拖拍，绿色区域是 ±30 ms。
- 每弹完一遍自动判定干净与否，代替手动点 J / K。
- 第一次使用先点「校准」：跟节拍器弹 8 下空弦，测出设备延迟（蓝牙耳机延迟很大，建议用外放或有线耳机）。
- 声音只在本机分析，不录音、不上传。

## 「1000 小时」桌面客户端

源码启动、macOS 与 Windows 打包、数据位置和 JSON 备份格式见 [桌面客户端文档](desktop/README.md)。
