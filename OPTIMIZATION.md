# dsh-vesna-theme-opt

薇斯纳主题（**优化版**）—— 壁纸与贴纸改走 HTTP 静态路由，客户端 bundle 从 6.36 MB 降到约 63 KB。

这是 [Mahiru0427/dsh-vesna-theme](https://github.com/Mahiru0427/dsh-vesna-theme) 0.3.6 的**非官方优化分支**，用于解决启动开销问题。原版 MIT 许可，本改造同样遵循 MIT。

## 为什么要这个版本

上游 0.3.6 的 `scripts/build.mjs` 把 8 张 webp 图片全部 base64 内联：

```js
const assets = Object.fromEntries(['wallpaper','stickers'].map(name =>
  [name, 'data:image/webp;base64,' + fs.readFileSync(...).toString('base64')]));
```

结果的体积分布：

| 内容 | 体积 |
|---|---|
| 壁纸 wallpaper.webp | 1.44 MB |
| 贴纸 sprite stickers.webp | 1.64 MB |
| 6 张单张贴纸 | 约 1.7 MB |
| base64 膨胀 (+33%) | +1.6 MB |
| **lib/client.js 合计** | **6.36 MB** |

每一次 DSH 启动，浏览器都要下载这 6.36 MB、解析这段 JS 字符串、再把 base64 解码回图片。实测这是启动耗时里最大的一块（33 个插件的模块加载合计只有 0.98 秒）。

## 改了什么

只改三处，其余文件原样保留：

**1. `scripts/build.mjs`**

只写 URL 清单，不读图片内容：

```js
const ASSETS = {
  wallpaper: '/vesna-theme-opt/assets/wallpaper.webp',
  stickers: '/vesna-theme-opt/assets/stickers.webp',
  individual: [...6 张单图 URL],
};
```

**2. `src/index.js`（宿主半边）**

上游这里是空函数 `export function apply() {}`。现在注册静态路由：

```js
export const inject = ['webServer'];

ctx.effect(() => webServer.register({
  kind: 'prefix',
  path: '/vesna-theme-opt/assets',
  handler: (req, res) => { /* 防穿越 + Range + 长缓存 */ },
}));
```

**3. `package.json`**

- 包名改为 `dsh-vesna-theme-opt`
- 新增 `dsh.host.inject: ["webServer"]`
- 移除 `publishConfig` / `prepublishOnly`（不打算发 npm）

`src/client.js`、`src/art.js`、`src/glass.js`、`src/palette.js`、`src/controller.js`、`src/card.css` **一行没动**——外观逻辑完全沿用上游。

## 效果对比

| | 上游 0.3.6 | 本优化版 |
|---|---|---|
| `lib/client.js` | 6.36 MB | **63 KB** |
| base64 内联 | 8 块 / 6.3 MB | **0** |
| 图片传输 | 随 JS 一次性下载 | 浏览器按需 + 独立缓存 |
| 支持 Range | 否 | 是（206） |
| 缓存策略 | 无 | `immutable, max-age=31536000` |

图片总字节数不变（4.3 MB），但改成浏览器原生加载后：可并行、可复用缓存、不阻塞 JS 解析。第二次启动直接走缓存，几乎零成本。

## 安装

```powershell
dsh plugin --profile desktop add "D:/DevData/DeepSeek Harness/DSH插件/dsh-vesna-theme-opt"
```

装完**务必关掉原版 `dsh-vesna-theme`**——两个都启用会争用同一套主题槽位。

重启 DSH 后主题自动生效，外观与上游一致。

## 自测

```powershell
node tests/selftest-route.mjs
```

覆盖：正常取图、sprite、单张贴纸、目录穿越（编码与双重）、404、Range 分段。全部通过才应安装。

## 与上游的关系

- 上游仓库：https://github.com/Mahiru0427/dsh-vesna-theme
- 上游版本：0.3.6
- 本版基于该版本改造，**不含上游后续更新**
- 上游若更新，需手动把新版 `src/*.js` 与 `assets/` 拿过来重新构建
- 上游若自行修复了 base64 问题，应直接换回上游版本

## 许可

MIT，与上游一致。原作者 Mahiru0427。

本优化仅调整资源的传输方式，不修改任何视觉呈现代码。
