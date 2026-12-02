# image-optimizer-node AI Skill & Integration Guide

> 本文档专供 AI 编程助手与开发者查阅，包含核心 API 签名、CLI 命令、最佳实践与避坑指南。

## 1. 模块定位与核心能力
- **定位**：围绕 `imgopt` (`Image-Optimizer-Cli`) 构建的通用 Node.js 图片优化工具、TypeScript SDK 与 GitHub Action，支持自动探测目录生成配置、基于双哈希清单的幂等增量优化（绝不重复处理）、原图保留/还原以及跨平台 `imgopt` CLI 二进制自动下载校验。
- **源码路径**：`$SDK_ROOT_DIR/image-optimizer-node`
- **依赖声明**：`git+https://github.com/xzsean666/image-optimizer-node.git#<commit-hash>`

## 2. 导出清单与核心 API (API Reference)

### 核心函数（`src/index.ts`）
- `initProject(options?: InitOptions): Promise<InitResult>` — 自动探测项目结构（`src/assets`、`public`、`static`、`docs/images`、Monorepo workspaces 等）并生成 `imgopt.config.json`。
- `optimizeProject(options?: OptimizeCommandOptions): Promise<OptimizeRunReport>` — 执行增量优化；内置双哈希清单跳过已优化文件、默认备份原图至 `.imgopt/originals`、参数变更时优先从原图无损重压。
- `checkProject(options?: CheckCommandOptions): Promise<CheckResult>` — CI 只读门禁检查（检测未优化图片与 `budgets` 违规）。
- `restoreOriginals(options?: RestoreCommandOptions): Promise<RestoreResult>` — 从备份目录还原原图并清理对应转换产物/清单记录。
- `cleanProject(options?: CleanCommandOptions): Promise<CleanResult>` — 清理已删除图片对应的孤儿备份与无效清单项。
- `doctorProject(options?: DoctorCommandOptions): Promise<DoctorReport>` — 检查配置、CLI 状态、备份、清单与 `.gitignore` 健康状况。
- `ensureCli(options?: EnsureCliOptions): Promise<CliBinaryInfo>` / `downloadCliRelease(...)` / `getCliStatus(...)` — 管理底层 `imgopt` 二进制的下载、`.sha256` 校验与本地缓存。
- `loadConfig` / `normalizeConfig` / `detectProject` / `resolveEffectiveOptimization` — 配置与目录探测底层能力。

### 主要配置项（`ImgoptConfig`）
- `cli`: `{ repo, version ('latest' | 'vX.Y.Z'), autoDownload, autoUpdate, cacheDir?, binPath?, downloadBaseUrl? }`
- `targets`: `Array<{ dir, include?, exclude? }>`
- `backup`: `{ enabled (默认 true), dir (默认 '.imgopt/originals'), strategy ('preserve-first' | 'keep-initial') }`
- `manifest`: `string`（默认 `'.imgopt/manifest.json'`）
- `optimization`: `{ preset, quality (默认 0.95), effort (默认 5), format (默认 'preserve'), preserveMetadata, preserveIcc, convertToSrgb, resize?, minBytes, minSavingsPercent, removeSourceOnFormatChange }`
- `rules`: `Array<{ match, optimization }>`
- `budgets`: `{ maxFileSizeKb?, maxWidth?, maxHeight? }`

## 3. 快速上手完整用例 (Quickstart)

```typescript
import {
  initProject,
  optimizeProject,
  checkProject,
} from 'image-optimizer-node';

await initProject({
  projectRoot: process.cwd(),
  backup: true,
  ci: true,
});

const report = await optimizeProject({
  projectRoot: process.cwd(),
  dryRun: false,
});

console.log(report.summary);

const check = await checkProject({ projectRoot: process.cwd() });
if (!check.ok) {
  process.exit(1);
}
```

### CLI 常用命令
```bash
imgopt init --ci --gitignore
imgopt optimize
imgopt optimize --staged
imgopt check
imgopt restore --all
imgopt cli update --cli-version latest --force
```

## 4. 常见陷阱与最佳实践 (Pitfalls & Best Practices)
1. **命令入口与底层引擎**：本包的 CLI 主命令是 `imgopt`（保留 `imgopt-node` 与 `image-optimizer-node` 作为别名），底层自动下载并缓存原生 Rust 二进制至 `~/.cache/imgopt-node/bin`（`autoDownload: false` 时会自动跳过 `node_modules/.bin` 与 Node 脚本包装器以避免自调用）。不要手动绕过 `.imgopt/manifest.json` 直接对同一原目录反复覆盖运行原生二进制。
2. **保留扩展名安全**：对已有代码引用的项目，`optimization.format` 保持默认 `'preserve'`；只有明确接受后缀变为 `.webp`/`.avif` 且已同步处理代码引用时，才在全局或 `rules` 中设置 `'webp'` / `'auto'`。
3. **关闭备份时的参数修改**：当 `backup.enabled: false` 且修改了压缩参数，默认会跳过已优化图片防止二次有损画质下降；除非确认可接受重编码，才显式传 `reprocessOnConfigChange: true`。
4. **GitHub Action 控制 CLI 版本**：使用 `uses: xzsean666/image-optimizer-node@main` 时，默认 `cli-version: 'latest'` 会先解析真实最新 release tag 再命中/刷新 `actions/cache`，确保新发布的 `imgopt` 自动生效；如需强制重新下载可设 `force-download-cli: true`。
