# image-optimizer-node (`imgopt`)

一个基于高性能 Rust 引擎 [`Image-Optimizer-Cli`](https://github.com/xzsean666/Image-Optimizer-Cli) 的通用 Node.js 图像优化 CLI、TypeScript SDK 与 GitHub Action 工具，面向前端项目、文档站点、移动端与静态资源仓库。

> CLI 主命令为 **`imgopt`**（同时保留 `imgopt-node` 与 `image-optimizer-node` 作为兼容别名）。

## 核心特性

- **一命令自动探测与初始化（`init`）**：自动识别项目技术栈（Vite / Next.js / Nuxt / Astro / VitePress / Docusaurus / React Native / Monorepo / 通用项目），探测 `src/assets`、`public`、`static`、`assets`、`docs/images` 等目录并写入 [`imgopt.config.json`](schemas/imgopt.config.schema.json)。
- **绝不重复处理（双哈希增量状态机）**：在 `.imgopt/manifest.json` 中同时记录**原图 SHA-256（`originalSha256`）**、**优化后 SHA-256（`optimizedSha256`）**与**参数签名（`configHash`）**。再次运行时命中缓存 0 开销跳过，绝不对已优化图片二次有损压缩。
- **默认保留原图备份（`.imgopt/originals`）**：默认开启 `backup.enabled: true`，将原图按相对路径镜像备份到 `.imgopt/originals/`（可在 JSON 中关闭或改路径）：
  - 当你调优配置参数（例如调高画质或增加缩放限制）时，直接从**无损原图备份**重压，避免画质代际劣化；
  - 支持 `imgopt restore` 一键还原单张或全部原图。
- **可控的底层二进制自动下载与持久化缓存**：
  - 无需在项目或 CI 安装 Rust/Cargo，首次运行时按系统平台（Linux/macOS/Windows, x64/arm64）从 `xzsean666/Image-Optimizer-Cli` Releases 拉取预编译引擎并校验 `.sha256`；
  - 二进制持久化缓存于 `~/.cache/imgopt-node/bin`（Windows 为 `%LOCALAPPDATA%\imgopt-node\Cache\bin`），跨项目复用、不会每次重下；
  - 提供 `imgopt cli status / update / path` 与仓库级 Composite GitHub Action（[`action.yml`](action.yml)），可在 GitHub Actions 中精确控制下载 `latest` 或指定版本。
- **面向工程工作流的实用能力**：
  - `check` 模式（CI 门禁：不修改文件，存在未优化图片或体积超预算即失败）；
  - `--staged`（只处理 Git 暂存区图片并自动 re-stage，完美配合 `husky` / `lint-staged`）；
  - `rules` 分目录覆写规则（例如首页大图转 WebP，小图标保持原格式高画质）；
  - `budgets` 体积/尺寸预算告警、`--dry-run` 演练、`clean` 清理孤儿备份、`doctor` 健康诊断。

---

## 快速开始

### 1. 安装（支持 npm 与 GitHub 直接安装）

```bash
# 从 npm 安装（推荐）
pnpm add -D image-optimizer-node
# 或全局安装 / 免安装运行
npm install -g image-optimizer-node
pnpm dlx image-optimizer-node init

# 或从 GitHub 安装
pnpm add -D git+https://github.com/xzsean666/image-optimizer-node.git
```

### 2. 初始化配置

```bash
# 自动探测项目目录并生成 imgopt.config.json
imgopt init

# 同时生成 GitHub Actions 工作流并将备份目录加入 .gitignore
imgopt init --ci --gitignore

# 指定目录 / Web 大图模板（默认开启 maxWidth: 2560 等比缩减）
imgopt init --dir src/assets public --template web
```

### 3. 执行增量优化

```bash
# 预览将优化哪些图片（不落盘修改）
imgopt optimize --dry-run

# 执行优化（首次运行会自动下载并缓存最新版底层 imgopt 引擎并校验 SHA-256）
imgopt optimize

# 仅优化 Git 暂存区图片（用于 pre-commit hook）
imgopt optimize --staged
```

### 4. 其他常用命令

```bash
# CI 门禁检查（不改文件，有未优化图片或超出 budgets 则返回非 0 退出码）
imgopt check

# 还原某张或全部原图
imgopt restore src/assets/hero.png
imgopt restore --all

# 清理项目已删除图片对应的孤儿备份与无效 manifest 记录（--cache 顺带清理旧版本 CLI 缓存）
imgopt clean --cache

# 查看与更新底层引擎二进制
imgopt cli status
imgopt cli update --cli-version latest --force

# 项目与环境健康诊断
imgopt doctor
```

---

## `imgopt.config.json` 配置说明

`imgopt init` 默认生成的结构如下：

```json
{
  "$schema": "https://raw.githubusercontent.com/xzsean666/image-optimizer-node/main/schemas/imgopt.config.schema.json",
  "version": 1,
  "cli": {
    "repo": "xzsean666/Image-Optimizer-Cli",
    "version": "latest",
    "autoDownload": true,
    "autoUpdate": false
  },
  "targets": [
    {
      "dir": "src/assets",
      "include": ["**/*.{png,jpg,jpeg,webp,avif,gif}"],
      "exclude": ["**/favicon*.*", "**/apple-touch-icon*.*"]
    },
    {
      "dir": "public",
      "include": ["**/*.{png,jpg,jpeg,webp,avif,gif}"],
      "exclude": ["**/favicon*.*", "**/apple-touch-icon*.*"]
    }
  ],
  "backup": {
    "enabled": true,
    "dir": ".imgopt/originals",
    "strategy": "preserve-first"
  },
  "manifest": ".imgopt/manifest.json",
  "optimization": {
    "preset": "balanced",
    "quality": 0.95,
    "effort": 5,
    "format": "preserve",
    "preserveMetadata": false,
    "preserveIcc": false,
    "convertToSrgb": true,
    "minBytes": 1024,
    "minSavingsPercent": 1,
    "removeSourceOnFormatChange": true
  },
  "rules": []
}
```

### 关键配置项

- **`backup.enabled`**（默认 `true`）：是否在优化前备份原图。设为 `false` 即可关闭原图保留。
- **`backup.dir`**（默认 `".imgopt/originals"`）：原图备份目录，隐藏目录不会被 Vite/Next/Webpack 或 `imgopt` 自身扫描打包。
- **`backup.strategy`**：
  - `"preserve-first"`（默认）：首次优化写入备份；当你主动替换了新的图片源文件时更新该备份；
  - `"keep-initial"`：永远只保留最初第一版原图备份。
- **`optimization.format`**（默认 `"preserve"`）：保持原文件扩展名（`.png`/`.jpg`/`.webp`/`.gif`），避免破坏前端代码 `import` 与 `<img src>`；也可设为 `"auto"` / `"webp"` / `"avif"`，或通过 `rules` 仅对特定目录生效。
- **`optimization.quality` / `preset` / `effort`**：默认 `balanced + quality: 0.95 + effort: 5`，在肉眼几乎不可辨识画质下降的前提下大幅压缩体积（支持 `0.0 ~ 1.0` SSIM 目标）。
- **`rules`**：按 glob 路径局部覆盖参数，例如：
  ```json
  "rules": [
    {
      "match": "public/banners/**",
      "optimization": {
        "format": "webp",
        "resize": { "maxWidth": 1920, "mode": "scale-down" }
      }
    }
  ]
  ```
- **`budgets`**：可选体积/分辨率预算门禁：
  ```json
  "budgets": {
    "maxFileSizeKb": 500,
    "maxWidth": 2560,
    "maxHeight": 2560
  }
  ```

---

## GitHub Actions 集成（可控下载最新 CLI）

在任意项目的 `.github/workflows/optimize-images.yml` 中直接引用本仓库 Composite Action（或运行 `imgopt init --ci` 自动生成）：

```yaml
- uses: xzsean666/image-optimizer-node@main
  with:
    cli-version: latest          # 'latest' 会解析最新 tag 并自动更新缓存；也可固定如 'v0.1.2'
    force-download-cli: false    # 设为 'true' 强制跳过缓存重新拉取 CLI
    mode: optimize               # 'optimize' 或 'check'
    commit: true                 # 自动提交优化后的图片与 .imgopt/manifest.json
```

---

## 作为 Node.js / TypeScript SDK 调用

```typescript
import {
  initProject,
  optimizeProject,
  checkProject,
  restoreOriginals,
  ensureCli,
} from 'image-optimizer-node';

await initProject({ projectRoot: './my-app', template: 'web' });
const report = await optimizeProject({ projectRoot: './my-app' });
console.log(`Saved ${report.summary.savedBytes} bytes`);
```

---

## 环境变量覆盖

| 变量 | 说明 |
|---|---|
| `IMGOPT_BIN` | 强制使用本地指定的 `imgopt` 可执行文件路径 |
| `IMGOPT_CACHE_DIR` | 自定义 CLI 二进制缓存目录 |
| `IMGOPT_DOWNLOAD_BASE_URL` | 自定义 Releases 下载镜像/代理地址 |
| `GITHUB_TOKEN` / `GH_TOKEN` | 提高 GitHub Releases API 查询限额 |

---

## 发布 npm 包与 GitHub Release

仓库内置 [`.github/workflows/release.yml`](.github/workflows/release.yml)，通过 Repository Secret `NPM_TOKEN` 自动完成校验、测试、npm 发布与 GitHub Release 创建：

- **手动触发**：在 GitHub 仓库进入 **Actions -> Release & Publish npm -> Run workflow**，选择 `version`（`current` / `patch` / `minor` / `major` 或指定版本号）与 `dry_run`。
- **CLI 触发**：
  ```bash
  # 先演练验证（不真正发布）
  gh workflow run release.yml -f version=current -f dry_run=true

  # 正式发布当前版本
  gh workflow run release.yml -f version=current -f dry_run=false
  ```
- **Tag 触发**：推送与 `package.json` 版本一致的 `v*` 标签（如 `git tag v0.1.0 && git push origin v0.1.0`）同样自动触发发布。

