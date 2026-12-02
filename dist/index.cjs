"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var src_exports = {};
__export(src_exports, {
  CANDIDATE_ASSET_DIRS: () => CANDIDATE_ASSET_DIRS,
  CONFIG_FILENAMES: () => CONFIG_FILENAMES,
  DEFAULT_BACKUP_CONFIG: () => DEFAULT_BACKUP_CONFIG,
  DEFAULT_BACKUP_DIR: () => DEFAULT_BACKUP_DIR,
  DEFAULT_CLI_CONFIG: () => DEFAULT_CLI_CONFIG,
  DEFAULT_CLI_REPO: () => DEFAULT_CLI_REPO,
  DEFAULT_CLI_VERSION: () => DEFAULT_CLI_VERSION,
  DEFAULT_CONFIG_FILENAME: () => DEFAULT_CONFIG_FILENAME,
  DEFAULT_EXCLUDE_GLOBS: () => DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_INCLUDE_GLOBS: () => DEFAULT_INCLUDE_GLOBS,
  DEFAULT_MANIFEST_PATH: () => DEFAULT_MANIFEST_PATH,
  DEFAULT_OPTIMIZATION_OPTIONS: () => DEFAULT_OPTIMIZATION_OPTIONS,
  DEFAULT_SCHEMA_REF: () => DEFAULT_SCHEMA_REF,
  IGNORED_DIR_NAMES: () => IGNORED_DIR_NAMES,
  LATEST_CACHE_TTL_MS: () => LATEST_CACHE_TTL_MS,
  SUPPORTED_IMAGE_EXTENSIONS: () => SUPPORTED_IMAGE_EXTENSIONS,
  buildManifestIndex: () => buildManifestIndex,
  checkProject: () => checkProject,
  cleanProject: () => cleanProject,
  computeOptimizationConfigHash: () => computeOptimizationConfigHash,
  createDefaultConfig: () => createDefaultConfig,
  createEmptyManifest: () => createEmptyManifest,
  detectProject: () => detectProject,
  doctorProject: () => doctorProject,
  downloadCliRelease: () => downloadCliRelease,
  ensureCli: () => ensureCli,
  ensureOriginalBackup: () => ensureOriginalBackup,
  evaluateBudgets: () => evaluateBudgets,
  fetchLatestReleaseTag: () => fetchLatestReleaseTag,
  findConfigPath: () => findConfigPath,
  findEntryForDiskPath: () => findEntryForDiskPath,
  getBackupRelPath: () => getBackupRelPath,
  getCliStatus: () => getCliStatus,
  hasValidBackup: () => hasValidBackup,
  initProject: () => initProject,
  inspectProject: () => inspectProject,
  listBackupFiles: () => listBackupFiles,
  listCachedVersions: () => listCachedVersions,
  loadConfig: () => loadConfig,
  loadManifest: () => loadManifest,
  normalizeConfig: () => normalizeConfig,
  optimizeProject: () => optimizeProject,
  probeBinaryVersion: () => probeBinaryVersion,
  resolveCacheDir: () => resolveCacheDir,
  resolveEffectiveOptimization: () => resolveEffectiveOptimization,
  resolveReleaseAsset: () => resolveReleaseAsset,
  restoreOriginals: () => restoreOriginals,
  saveConfig: () => saveConfig,
  saveManifest: () => saveManifest,
  scanProjectImages: () => scanProjectImages,
  sha256Buffer: () => sha256Buffer,
  sha256File: () => sha256File
});
module.exports = __toCommonJS(src_exports);

// node_modules/.pnpm/tsup@8.5.1_postcss@8.5.34_typescript@5.9.3/node_modules/tsup/assets/cjs_shims.js
var getImportMetaUrl = () => typeof document === "undefined" ? new URL(`file:${__filename}`).href : document.currentScript && document.currentScript.tagName.toUpperCase() === "SCRIPT" ? document.currentScript.src : new URL("main.js", document.baseURI).href;
var importMetaUrl = /* @__PURE__ */ getImportMetaUrl();

// src/constants.ts
var DEFAULT_CONFIG_FILENAME = "imgopt.config.json";
var CONFIG_FILENAMES = [
  "imgopt.config.json",
  ".imgoptrc.json"
];
var DEFAULT_CLI_REPO = "xzsean666/Image-Optimizer-Cli";
var DEFAULT_CLI_VERSION = "latest";
var DEFAULT_BACKUP_DIR = ".imgopt/originals";
var DEFAULT_MANIFEST_PATH = ".imgopt/manifest.json";
var DEFAULT_INCLUDE_GLOBS = ["**/*.{png,jpg,jpeg,webp,avif,gif}"];
var DEFAULT_EXCLUDE_GLOBS = [
  "**/favicon*.*",
  "**/apple-touch-icon*.*"
];
var SUPPORTED_IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".avif",
  ".gif"
]);
var IGNORED_DIR_NAMES = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  ".hg",
  ".svn",
  ".imgopt",
  "dist",
  "build",
  "out",
  ".next",
  ".nuxt",
  ".output",
  ".svelte-kit",
  ".astro",
  ".vitepress",
  "coverage",
  "target",
  ".cache"
]);
var DEFAULT_CLI_CONFIG = {
  repo: DEFAULT_CLI_REPO,
  version: DEFAULT_CLI_VERSION,
  autoDownload: true,
  autoUpdate: false
};
var DEFAULT_BACKUP_CONFIG = {
  enabled: true,
  dir: DEFAULT_BACKUP_DIR,
  strategy: "preserve-first"
};
var DEFAULT_OPTIMIZATION_OPTIONS = {
  preset: "balanced",
  quality: 0.95,
  effort: 5,
  format: "preserve",
  preserveMetadata: false,
  preserveIcc: false,
  convertToSrgb: true,
  minBytes: 1024,
  minSavingsPercent: 1,
  removeSourceOnFormatChange: true
};
var DEFAULT_SCHEMA_REF = "https://raw.githubusercontent.com/xzsean666/image-optimizer-node/main/schemas/imgopt.config.schema.json";
function createDefaultConfig(targets) {
  return {
    $schema: DEFAULT_SCHEMA_REF,
    version: 1,
    cli: { ...DEFAULT_CLI_CONFIG },
    targets,
    backup: { ...DEFAULT_BACKUP_CONFIG },
    manifest: DEFAULT_MANIFEST_PATH,
    optimization: { ...DEFAULT_OPTIMIZATION_OPTIONS },
    rules: []
  };
}
var CANDIDATE_ASSET_DIRS = [
  { dir: "src/assets", stacks: ["vite", "vue", "react", "svelte", "astro", "angular", "general"] },
  { dir: "src/images", stacks: ["vite", "vue", "react", "general"] },
  { dir: "src/img", stacks: ["vite", "vue", "react", "general"] },
  { dir: "public", stacks: ["next", "nuxt", "vite", "astro", "svelte", "react", "vue", "general"] },
  { dir: "public/images", stacks: ["next", "nuxt", "general"] },
  { dir: "static", stacks: ["svelte", "docusaurus", "hugo", "hexo", "general"] },
  { dir: "static/img", stacks: ["docusaurus", "hugo", "general"] },
  { dir: "assets", stacks: ["react-native", "flutter", "electron", "general"] },
  { dir: "assets/images", stacks: ["react-native", "flutter", "general"] },
  { dir: "app/assets", stacks: ["remix", "rails", "general"] },
  { dir: "docs/public", stacks: ["vitepress", "docs"] },
  { dir: "docs/images", stacks: ["docs", "general"] },
  { dir: "docs/assets", stacks: ["docs", "general"] },
  { dir: "content/images", stacks: ["docs", "hugo", "astro", "general"] },
  { dir: "resources/images", stacks: ["electron", "general"] },
  { dir: "images", stacks: ["general"] },
  { dir: "img", stacks: ["general"] },
  { dir: "media", stacks: ["general"] }
];
var LATEST_CACHE_TTL_MS = 24 * 60 * 60 * 1e3;

// src/config/loader.ts
var import_node_crypto2 = __toESM(require("crypto"), 1);
var import_node_path3 = __toESM(require("path"), 1);
var import_picomatch = __toESM(require("picomatch"), 1);

// src/utils/fs.ts
var import_node_crypto = __toESM(require("crypto"), 1);
var import_promises = __toESM(require("fs/promises"), 1);
var import_node_path = __toESM(require("path"), 1);
async function fileExists(targetPath) {
  try {
    await import_promises.default.access(targetPath);
    return true;
  } catch {
    return false;
  }
}
async function isDirectory(targetPath) {
  try {
    const stat = await import_promises.default.stat(targetPath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}
async function isFile(targetPath) {
  try {
    const stat = await import_promises.default.stat(targetPath);
    return stat.isFile();
  } catch {
    return false;
  }
}
async function atomicWriteFile(filePath, data) {
  const dir = import_node_path.default.dirname(filePath);
  await import_promises.default.mkdir(dir, { recursive: true });
  const tempPath = import_node_path.default.join(
    dir,
    `.tmp-${import_node_path.default.basename(filePath)}-${process.pid}-${import_node_crypto.default.randomUUID()}`
  );
  try {
    await import_promises.default.writeFile(tempPath, data);
    await import_promises.default.rename(tempPath, filePath);
  } catch (err) {
    await import_promises.default.rm(tempPath, { force: true }).catch(() => {
    });
    throw err;
  }
}
async function atomicCopyFile(srcPath, destPath) {
  const dir = import_node_path.default.dirname(destPath);
  await import_promises.default.mkdir(dir, { recursive: true });
  const tempPath = import_node_path.default.join(
    dir,
    `.tmp-${import_node_path.default.basename(destPath)}-${process.pid}-${import_node_crypto.default.randomUUID()}`
  );
  try {
    await import_promises.default.copyFile(srcPath, tempPath);
    await import_promises.default.rename(tempPath, destPath);
  } catch (err) {
    await import_promises.default.rm(tempPath, { force: true }).catch(() => {
    });
    throw err;
  }
}
async function writeJsonAtomic(filePath, value) {
  await atomicWriteFile(filePath, `${JSON.stringify(value, null, 2)}
`);
}
async function readJsonFile(filePath) {
  const raw = await import_promises.default.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

// src/utils/path.ts
var import_node_os = __toESM(require("os"), 1);
var import_node_path2 = __toESM(require("path"), 1);
function toPosixPath(inputPath) {
  return inputPath.split(import_node_path2.default.sep).join("/");
}
function normalizeRelativePosix(rootDir, targetPath) {
  const resolvedRoot = import_node_path2.default.resolve(rootDir);
  const resolvedTarget = import_node_path2.default.resolve(rootDir, targetPath);
  const rel = import_node_path2.default.relative(resolvedRoot, resolvedTarget);
  if (rel === ".." || rel.startsWith(`..${import_node_path2.default.sep}`) || import_node_path2.default.isAbsolute(rel)) {
    throw new Error(
      `Path "${targetPath}" escapes project root "${resolvedRoot}"`
    );
  }
  return toPosixPath(rel);
}
function resolveInsideRoot(rootDir, relPath) {
  const resolvedRoot = import_node_path2.default.resolve(rootDir);
  const resolvedTarget = import_node_path2.default.resolve(resolvedRoot, relPath);
  const rel = import_node_path2.default.relative(resolvedRoot, resolvedTarget);
  if (rel === ".." || rel.startsWith(`..${import_node_path2.default.sep}`) || import_node_path2.default.isAbsolute(rel)) {
    throw new Error(
      `Path "${relPath}" escapes project root "${resolvedRoot}"`
    );
  }
  return resolvedTarget;
}
function expandHome(inputPath) {
  if (inputPath === "~") {
    return import_node_os.default.homedir();
  }
  if (inputPath.startsWith("~/") || inputPath.startsWith("~\\")) {
    return import_node_path2.default.join(import_node_os.default.homedir(), inputPath.slice(2));
  }
  return inputPath;
}
function getDefaultCliCacheDir() {
  if (process.env.IMGOPT_CACHE_DIR) {
    return import_node_path2.default.resolve(expandHome(process.env.IMGOPT_CACHE_DIR));
  }
  if (process.env.XDG_CACHE_HOME) {
    return import_node_path2.default.join(expandHome(process.env.XDG_CACHE_HOME), "imgopt-node", "bin");
  }
  if (process.platform === "win32" && process.env.LOCALAPPDATA) {
    return import_node_path2.default.join(process.env.LOCALAPPDATA, "imgopt-node", "Cache", "bin");
  }
  return import_node_path2.default.join(import_node_os.default.homedir(), ".cache", "imgopt-node", "bin");
}

// src/config/loader.ts
var VALID_PRESETS = /* @__PURE__ */ new Set(["balanced", "maximum", "aggressive"]);
var VALID_FORMATS = /* @__PURE__ */ new Set([
  "preserve",
  "webp",
  "avif",
  "auto",
  "jpeg",
  "png",
  "gif",
  "force-webp",
  "force-avif"
]);
var VALID_RESIZE_MODES = /* @__PURE__ */ new Set([
  "scale-down",
  "contain",
  "cover",
  "exact"
]);
var VALID_BACKUP_STRATEGIES = /* @__PURE__ */ new Set([
  "preserve-first",
  "keep-initial"
]);
async function findConfigPath(projectRoot, explicitPath) {
  if (explicitPath) {
    const resolved = import_node_path3.default.resolve(projectRoot, explicitPath);
    if (!await fileExists(resolved)) {
      throw new Error(`Configuration file not found: ${resolved}`);
    }
    return resolved;
  }
  for (const candidate of CONFIG_FILENAMES) {
    const resolved = import_node_path3.default.join(projectRoot, candidate);
    if (await fileExists(resolved)) {
      return resolved;
    }
  }
  throw new Error(
    `No configuration file found in ${projectRoot} (expected ${DEFAULT_CONFIG_FILENAME}). Run "imgopt init" first.`
  );
}
function validateOptimizationFields(opt, label) {
  if (opt.preset !== void 0 && !VALID_PRESETS.has(opt.preset)) {
    throw new Error(
      `Invalid ${label}.preset "${String(opt.preset)}"; expected balanced | maximum | aggressive`
    );
  }
  if (opt.quality !== void 0 && (typeof opt.quality !== "number" || !Number.isFinite(opt.quality) || opt.quality < 0 || opt.quality > 1)) {
    throw new Error(
      `Invalid ${label}.quality "${String(opt.quality)}"; expected a number between 0.0 and 1.0`
    );
  }
  if (opt.effort !== void 0 && (typeof opt.effort !== "number" || !Number.isInteger(opt.effort) || opt.effort < 1 || opt.effort > 6)) {
    throw new Error(
      `Invalid ${label}.effort "${String(opt.effort)}"; expected an integer between 1 and 6`
    );
  }
  if (opt.format !== void 0 && !VALID_FORMATS.has(opt.format)) {
    throw new Error(
      `Invalid ${label}.format "${String(opt.format)}"; unsupported format policy`
    );
  }
  if (opt.resize !== void 0) {
    const { maxWidth, maxHeight, mode } = opt.resize;
    if (maxWidth !== void 0 && (!Number.isInteger(maxWidth) || maxWidth <= 0)) {
      throw new Error(
        `Invalid ${label}.resize.maxWidth "${String(maxWidth)}"; expected positive integer`
      );
    }
    if (maxHeight !== void 0 && (!Number.isInteger(maxHeight) || maxHeight <= 0)) {
      throw new Error(
        `Invalid ${label}.resize.maxHeight "${String(maxHeight)}"; expected positive integer`
      );
    }
    if (mode !== void 0 && !VALID_RESIZE_MODES.has(mode)) {
      throw new Error(
        `Invalid ${label}.resize.mode "${String(mode)}"; expected scale-down | contain | cover | exact`
      );
    }
  }
  if (opt.minBytes !== void 0 && (typeof opt.minBytes !== "number" || opt.minBytes < 0)) {
    throw new Error(
      `Invalid ${label}.minBytes "${String(opt.minBytes)}"; expected >= 0`
    );
  }
  if (opt.minSavingsPercent !== void 0 && (typeof opt.minSavingsPercent !== "number" || opt.minSavingsPercent < 0 || opt.minSavingsPercent > 100)) {
    throw new Error(
      `Invalid ${label}.minSavingsPercent "${String(opt.minSavingsPercent)}"; expected 0..100`
    );
  }
}
function normalizeConfig(raw, projectRoot) {
  if (!raw || typeof raw !== "object") {
    throw new Error("Configuration must be a JSON object");
  }
  if (raw.version !== void 0 && raw.version !== 1) {
    throw new Error(`Unsupported configuration version: ${String(raw.version)}`);
  }
  if (!Array.isArray(raw.targets) || raw.targets.length === 0) {
    throw new Error(
      'Configuration must include at least one directory in "targets"'
    );
  }
  const normalizedTargets = raw.targets.map((target, index) => {
    if (!target || typeof target.dir !== "string" || !target.dir.trim()) {
      throw new Error(`targets[${index}].dir must be a non-empty string`);
    }
    const relDir = normalizeRelativePosix(projectRoot, target.dir.trim());
    return {
      dir: relDir || ".",
      include: Array.isArray(target.include) && target.include.length > 0 ? target.include : [...DEFAULT_INCLUDE_GLOBS],
      exclude: Array.isArray(target.exclude) ? target.exclude : [...DEFAULT_EXCLUDE_GLOBS]
    };
  });
  const backupRaw = raw.backup ?? {};
  const backupDirRaw = backupRaw.dir !== void 0 ? backupRaw.dir.trim() : DEFAULT_BACKUP_CONFIG.dir;
  if (!backupDirRaw) {
    throw new Error("backup.dir must not be empty");
  }
  const normalizedBackupDir = normalizeRelativePosix(projectRoot, backupDirRaw);
  if (!normalizedBackupDir || normalizedBackupDir === ".") {
    throw new Error("backup.dir must not be the project root directory");
  }
  const backupStrategy = backupRaw.strategy ?? DEFAULT_BACKUP_CONFIG.strategy;
  if (!VALID_BACKUP_STRATEGIES.has(backupStrategy)) {
    throw new Error(
      `Invalid backup.strategy "${String(backupStrategy)}"; expected preserve-first | keep-initial`
    );
  }
  const manifestRaw = raw.manifest !== void 0 ? raw.manifest.trim() : DEFAULT_MANIFEST_PATH;
  if (!manifestRaw) {
    throw new Error("manifest path must not be empty");
  }
  const normalizedManifest = normalizeRelativePosix(projectRoot, manifestRaw);
  const userOpt = raw.optimization;
  if (userOpt) {
    validateOptimizationFields(userOpt, "optimization");
  }
  let optimization;
  if (!userOpt) {
    optimization = { ...DEFAULT_OPTIMIZATION_OPTIONS };
  } else {
    optimization = {
      preset: userOpt.preset ?? DEFAULT_OPTIMIZATION_OPTIONS.preset,
      quality: userOpt.quality !== void 0 ? userOpt.quality : userOpt.preset && userOpt.preset !== "balanced" ? void 0 : DEFAULT_OPTIMIZATION_OPTIONS.quality,
      effort: userOpt.effort !== void 0 ? userOpt.effort : userOpt.preset && userOpt.preset !== "balanced" ? void 0 : DEFAULT_OPTIMIZATION_OPTIONS.effort,
      format: userOpt.format ?? DEFAULT_OPTIMIZATION_OPTIONS.format,
      preserveMetadata: userOpt.preserveMetadata ?? DEFAULT_OPTIMIZATION_OPTIONS.preserveMetadata,
      preserveIcc: userOpt.preserveIcc ?? DEFAULT_OPTIMIZATION_OPTIONS.preserveIcc,
      convertToSrgb: userOpt.convertToSrgb ?? DEFAULT_OPTIMIZATION_OPTIONS.convertToSrgb,
      resize: userOpt.resize ? {
        maxWidth: userOpt.resize.maxWidth,
        maxHeight: userOpt.resize.maxHeight,
        mode: userOpt.resize.mode ?? "scale-down"
      } : void 0,
      concurrency: userOpt.concurrency,
      minBytes: userOpt.minBytes ?? DEFAULT_OPTIMIZATION_OPTIONS.minBytes,
      minSavingsPercent: userOpt.minSavingsPercent ?? DEFAULT_OPTIMIZATION_OPTIONS.minSavingsPercent,
      removeSourceOnFormatChange: userOpt.removeSourceOnFormatChange ?? DEFAULT_OPTIMIZATION_OPTIONS.removeSourceOnFormatChange
    };
  }
  const rules = Array.isArray(raw.rules) ? raw.rules.map((rule, idx) => {
    if (!rule || typeof rule.match !== "string" && !Array.isArray(rule.match) || !rule.optimization) {
      throw new Error(`rules[${idx}] must define "match" and "optimization"`);
    }
    validateOptimizationFields(rule.optimization, `rules[${idx}].optimization`);
    return rule;
  }) : [];
  return {
    $schema: raw.$schema,
    version: 1,
    cli: {
      ...DEFAULT_CLI_CONFIG,
      ...raw.cli ?? {}
    },
    targets: normalizedTargets,
    backup: {
      enabled: backupRaw.enabled ?? DEFAULT_BACKUP_CONFIG.enabled,
      dir: normalizedBackupDir,
      strategy: backupStrategy
    },
    manifest: normalizedManifest,
    optimization,
    rules,
    budgets: raw.budgets
  };
}
async function loadConfig(projectRoot = process.cwd(), explicitConfigPath) {
  const resolvedRoot = import_node_path3.default.resolve(projectRoot);
  const configPath = await findConfigPath(resolvedRoot, explicitConfigPath);
  const raw = await readJsonFile(configPath);
  const config = normalizeConfig(raw, resolvedRoot);
  return {
    configPath,
    projectRoot: resolvedRoot,
    config
  };
}
async function saveConfig(configPath, config) {
  await writeJsonAtomic(configPath, config);
}
function resolveEffectiveOptimization(config, relPosixPath) {
  const normalizedPath = toPosixPath(relPosixPath).replace(/^\.\//, "");
  let effective = {
    ...config.optimization,
    resize: config.optimization.resize ? { ...config.optimization.resize } : void 0
  };
  for (const rule of config.rules) {
    const patterns = Array.isArray(rule.match) ? rule.match : [rule.match];
    const isMatch = import_picomatch.default.isMatch(normalizedPath, patterns, {
      dot: true,
      nocase: true
    });
    if (!isMatch) continue;
    const patch = rule.optimization;
    const presetChanged = patch.preset !== void 0 && patch.preset !== effective.preset;
    effective = {
      ...effective,
      ...patch,
      quality: patch.quality !== void 0 ? patch.quality : presetChanged ? void 0 : effective.quality,
      effort: patch.effort !== void 0 ? patch.effort : presetChanged ? void 0 : effective.effort,
      resize: patch.resize ? {
        ...effective.resize ?? {},
        ...patch.resize,
        mode: patch.resize.mode ?? effective.resize?.mode ?? "scale-down"
      } : effective.resize
    };
  }
  return effective;
}
function computeOptimizationConfigHash(opt) {
  const canonical = {
    preset: opt.preset,
    quality: opt.quality ?? null,
    effort: opt.effort ?? null,
    format: opt.format,
    preserveMetadata: opt.preserveMetadata,
    preserveIcc: opt.preserveIcc,
    convertToSrgb: opt.convertToSrgb,
    resize: opt.resize ? {
      maxWidth: opt.resize.maxWidth ?? null,
      maxHeight: opt.resize.maxHeight ?? null,
      mode: opt.resize.mode ?? "scale-down"
    } : null,
    minBytes: opt.minBytes,
    minSavingsPercent: opt.minSavingsPercent,
    removeSourceOnFormatChange: opt.removeSourceOnFormatChange
  };
  return import_node_crypto2.default.createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

// src/config/detector.ts
var import_promises2 = __toESM(require("fs/promises"), 1);
var import_node_path4 = __toESM(require("path"), 1);
async function countImagesInDir(dirPath, maxDepth = 6) {
  let count = 0;
  async function walk(current, depth) {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = await import_promises2.default.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".") || IGNORED_DIR_NAMES.has(entry.name)) {
        continue;
      }
      const fullPath = import_node_path4.default.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath, depth + 1);
      } else if (entry.isFile()) {
        const ext = import_node_path4.default.extname(entry.name).toLowerCase();
        if (SUPPORTED_IMAGE_EXTENSIONS.has(ext)) {
          count += 1;
        }
      }
    }
  }
  await walk(dirPath, 0);
  return count;
}
async function detectStacks(projectRoot) {
  const stacks = /* @__PURE__ */ new Set();
  let isMonorepo = false;
  const workspaceRoots = [];
  const pkgPath = import_node_path4.default.join(projectRoot, "package.json");
  if (await fileExists(pkgPath)) {
    try {
      const pkg = await readJsonFile(pkgPath);
      const deps = {
        ...pkg.dependencies ?? {},
        ...pkg.devDependencies ?? {}
      };
      if ("next" in deps) stacks.add("next");
      if ("nuxt" in deps) stacks.add("nuxt");
      if ("vite" in deps) stacks.add("vite");
      if ("astro" in deps) stacks.add("astro");
      if ("vitepress" in deps) stacks.add("vitepress");
      if ("@docusaurus/core" in deps) stacks.add("docusaurus");
      if ("@remix-run/react" in deps || "react-router" in deps) stacks.add("remix");
      if ("svelte" in deps || "@sveltejs/kit" in deps) stacks.add("svelte");
      if ("vue" in deps) stacks.add("vue");
      if ("react" in deps) stacks.add("react");
      if ("react-native" in deps || "expo" in deps) stacks.add("react-native");
      if ("electron" in deps) stacks.add("electron");
      if ("@tauri-apps/api" in deps) stacks.add("tauri");
      if (pkg.workspaces) {
        isMonorepo = true;
        const patterns = Array.isArray(pkg.workspaces) ? pkg.workspaces : pkg.workspaces.packages ?? [];
        for (const p of patterns) {
          if (typeof p === "string") workspaceRoots.push(p);
        }
      }
    } catch {
    }
  }
  if (await fileExists(import_node_path4.default.join(projectRoot, "pnpm-workspace.yaml"))) {
    isMonorepo = true;
    workspaceRoots.push("apps/*", "packages/*");
  }
  if (await fileExists(import_node_path4.default.join(projectRoot, "pubspec.yaml"))) {
    stacks.add("flutter");
  }
  if (await fileExists(import_node_path4.default.join(projectRoot, "docs")) || await fileExists(import_node_path4.default.join(projectRoot, "mkdocs.yml"))) {
    stacks.add("docs");
  }
  if (stacks.size === 0) {
    stacks.add("general");
  }
  return {
    stacks: [...stacks],
    isMonorepo,
    workspaceRoots
  };
}
async function expandWorkspaceParents(projectRoot, patterns) {
  const bases = /* @__PURE__ */ new Set();
  const defaultGlobs = patterns.length > 0 ? patterns : ["apps/*", "packages/*"];
  for (const rawPattern of defaultGlobs) {
    const clean = rawPattern.replace(/\/\*+$/, "").replace(/^\.\//, "");
    if (!clean || clean.includes("*") || clean.startsWith("!")) continue;
    const baseAbs = import_node_path4.default.join(projectRoot, clean);
    if (!await isDirectory(baseAbs)) continue;
    try {
      const entries = await import_promises2.default.readdir(baseAbs, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith(".")) {
          bases.add(toPosixPath(import_node_path4.default.join(clean, entry.name)));
        }
      }
    } catch {
    }
  }
  return [...bases].sort();
}
function isNestedUnder(child, parent) {
  if (child === parent) return true;
  if (parent === ".") return true;
  return child.startsWith(`${parent}/`);
}
async function detectProject(projectRoot = process.cwd(), customDirs = []) {
  const resolvedRoot = import_node_path4.default.resolve(projectRoot);
  const { stacks, isMonorepo, workspaceRoots } = await detectStacks(resolvedRoot);
  const discovered = /* @__PURE__ */ new Map();
  for (const rawDir of customDirs) {
    const clean = toPosixPath(rawDir.trim()).replace(/^\.\//, "").replace(/\/+$/, "");
    if (!clean) continue;
    const abs = import_node_path4.default.join(resolvedRoot, clean);
    const exists = await isDirectory(abs);
    const imageCount = exists ? await countImagesInDir(abs) : 0;
    discovered.set(clean, {
      dir: clean,
      imageCount,
      source: "custom"
    });
  }
  for (const candidate of CANDIDATE_ASSET_DIRS) {
    const abs = import_node_path4.default.join(resolvedRoot, candidate.dir);
    if (!await isDirectory(abs)) continue;
    const imageCount = await countImagesInDir(abs);
    if (imageCount === 0 && customDirs.length === 0) {
      const isPrimaryRoot = candidate.dir === "src/assets" || candidate.dir === "public" || candidate.dir === "assets" || candidate.dir === "static";
      if (!isPrimaryRoot) continue;
    }
    if (!discovered.has(candidate.dir)) {
      discovered.set(candidate.dir, {
        dir: candidate.dir,
        imageCount,
        source: "standard"
      });
    }
  }
  if (isMonorepo) {
    const wsDirs = await expandWorkspaceParents(resolvedRoot, workspaceRoots);
    const subCandidates = ["src/assets", "public", "static", "assets"];
    for (const ws of wsDirs) {
      for (const sub of subCandidates) {
        const rel = `${ws}/${sub}`;
        const abs = import_node_path4.default.join(resolvedRoot, rel);
        if (!await isDirectory(abs)) continue;
        const imageCount = await countImagesInDir(abs);
        if (imageCount > 0 && !discovered.has(rel)) {
          discovered.set(rel, {
            dir: rel,
            imageCount,
            source: "monorepo"
          });
        }
      }
    }
  }
  const sortedAll = [...discovered.values()].sort(
    (a, b) => a.dir.localeCompare(b.dir)
  );
  const deduplicated = [];
  for (const item of sortedAll) {
    const shadowedByParent = deduplicated.some(
      (parent) => item.source !== "custom" && isNestedUnder(item.dir, parent.dir)
    );
    if (!shadowedByParent) {
      deduplicated.push(item);
    }
  }
  const suggestedTargets = deduplicated.length > 0 ? deduplicated.map((d) => ({
    dir: d.dir,
    include: [...DEFAULT_INCLUDE_GLOBS],
    exclude: [...DEFAULT_EXCLUDE_GLOBS]
  })) : [
    {
      dir: "assets",
      include: [...DEFAULT_INCLUDE_GLOBS],
      exclude: [...DEFAULT_EXCLUDE_GLOBS]
    }
  ];
  return {
    projectRoot: resolvedRoot,
    stacks,
    isMonorepo,
    detectedDirs: deduplicated,
    suggestedTargets
  };
}

// src/cli-manager/downloader.ts
var import_node_child_process = require("child_process");
var import_node_crypto3 = __toESM(require("crypto"), 1);
var import_promises3 = __toESM(require("fs/promises"), 1);
var import_node_path5 = __toESM(require("path"), 1);
var import_node_util = require("util");
var import_adm_zip = __toESM(require("adm-zip"), 1);
var tar = __toESM(require("tar"), 1);

// src/utils/http.ts
var import_node_http = __toESM(require("http"), 1);
var import_node_https = __toESM(require("https"), 1);
var import_node_tls = __toESM(require("tls"), 1);
function isHttpProxyUrl(val) {
  if (!val) return void 0;
  return /^https?:\/\//i.test(val.trim()) ? val.trim() : void 0;
}
function isBypassedByNoProxy(hostname) {
  const lower = hostname.toLowerCase();
  if (lower === "127.0.0.1" || lower === "localhost" || lower === "::1" || lower === "[::1]") {
    return true;
  }
  const noProxyRaw = process.env.NO_PROXY || process.env.no_proxy;
  if (!noProxyRaw) return false;
  const entries = noProxyRaw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  for (const entry of entries) {
    if (entry === "*") return true;
    const clean = entry.replace(/^\./, "");
    if (lower === clean || lower.endsWith(`.${clean}`)) {
      return true;
    }
  }
  return false;
}
function resolveProxyUrl(targetUrl) {
  if (isBypassedByNoProxy(targetUrl.hostname)) {
    return null;
  }
  const allProxy = isHttpProxyUrl(process.env.ALL_PROXY || process.env.all_proxy);
  const raw = targetUrl.protocol === "https:" ? isHttpProxyUrl(process.env.HTTPS_PROXY || process.env.https_proxy) || allProxy : isHttpProxyUrl(process.env.HTTP_PROXY || process.env.http_proxy) || allProxy;
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}
function buildProxyAuthHeader(proxyUrl) {
  if (!proxyUrl.username && !proxyUrl.password) return void 0;
  const creds = `${decodeURIComponent(proxyUrl.username)}:${decodeURIComponent(proxyUrl.password)}`;
  return `Basic ${Buffer.from(creds).toString("base64")}`;
}
function makeResponse(status, rawHeaders, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name) {
        const val = rawHeaders[name.toLowerCase()];
        if (val === void 0) return null;
        return Array.isArray(val) ? val.join(", ") : val;
      }
    },
    async arrayBuffer() {
      return body.buffer.slice(
        body.byteOffset,
        body.byteOffset + body.byteLength
      );
    },
    async json() {
      return JSON.parse(body.toString("utf8"));
    }
  };
}
function singleRequest(targetUrl, method, headers) {
  return new Promise((resolve, reject) => {
    const proxyUrl = resolveProxyUrl(targetUrl);
    const isHttps = targetUrl.protocol === "https:";
    const targetPort = Number(targetUrl.port) || (isHttps ? 443 : 80);
    const handleIncoming = (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("error", reject);
      res.on("end", () => {
        resolve(
          makeResponse(
            res.statusCode ?? 0,
            res.headers,
            Buffer.concat(chunks)
          )
        );
      });
    };
    if (!proxyUrl) {
      const transport = isHttps ? import_node_https.default : import_node_http.default;
      const req = transport.request(
        targetUrl,
        { method, headers },
        handleIncoming
      );
      req.setTimeout(3e4, () => {
        req.destroy(new Error(`Request timed out: ${targetUrl.href}`));
      });
      req.on("error", reject);
      req.end();
      return;
    }
    const proxyPort = Number(proxyUrl.port) || (proxyUrl.protocol === "https:" ? 443 : 80);
    const proxyAuth = buildProxyAuthHeader(proxyUrl);
    if (!isHttps) {
      const proxyHeaders = {
        ...headers,
        Host: targetUrl.host
      };
      if (proxyAuth) {
        proxyHeaders["Proxy-Authorization"] = proxyAuth;
      }
      const proxyTransport2 = proxyUrl.protocol === "https:" ? import_node_https.default : import_node_http.default;
      const req = proxyTransport2.request(
        {
          hostname: proxyUrl.hostname,
          port: proxyPort,
          method,
          path: targetUrl.href,
          headers: proxyHeaders
        },
        handleIncoming
      );
      req.setTimeout(3e4, () => {
        req.destroy(new Error(`Proxy request timed out: ${targetUrl.href}`));
      });
      req.on("error", reject);
      req.end();
      return;
    }
    const connectHeaders = {
      Host: `${targetUrl.hostname}:${targetPort}`
    };
    if (proxyAuth) {
      connectHeaders["Proxy-Authorization"] = proxyAuth;
    }
    const proxyTransport = proxyUrl.protocol === "https:" ? import_node_https.default : import_node_http.default;
    const connectReq = proxyTransport.request({
      hostname: proxyUrl.hostname,
      port: proxyPort,
      method: "CONNECT",
      path: `${targetUrl.hostname}:${targetPort}`,
      headers: connectHeaders
    });
    connectReq.setTimeout(3e4, () => {
      connectReq.destroy(
        new Error(`Proxy CONNECT timed out for ${targetUrl.host}`)
      );
    });
    connectReq.on("error", reject);
    connectReq.on("connect", (connectRes, socket, head) => {
      if (connectRes.statusCode !== 200) {
        socket.destroy();
        reject(
          new Error(
            `Proxy CONNECT failed with HTTP ${connectRes.statusCode ?? 0} for ${targetUrl.host}`
          )
        );
        return;
      }
      if (head && head.length > 0) {
        socket.unshift(head);
      }
      const agent = new import_node_https.default.Agent({ keepAlive: false });
      agent.createConnection = () => import_node_tls.default.connect({
        socket,
        servername: targetUrl.hostname
      });
      const req = import_node_https.default.request(
        {
          hostname: targetUrl.hostname,
          port: targetPort,
          path: `${targetUrl.pathname}${targetUrl.search}`,
          method,
          headers,
          agent
        },
        handleIncoming
      );
      req.setTimeout(3e4, () => {
        req.destroy(new Error(`Request timed out: ${targetUrl.href}`));
      });
      req.on("error", reject);
      req.end();
    });
    connectReq.end();
  });
}
async function proxyFetch(url, init = {}) {
  const method = (init.method ?? "GET").toUpperCase();
  const redirectMode = init.redirect ?? "follow";
  const maxRedirects = init.maxRedirects ?? 10;
  let currentUrl = new URL(url);
  let currentHeaders = { ...init.headers ?? {} };
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const res = await singleRequest(currentUrl, method, currentHeaders);
    const isRedirect = res.status === 301 || res.status === 302 || res.status === 303 || res.status === 307 || res.status === 308;
    if (!isRedirect || redirectMode === "manual") {
      return res;
    }
    const location = res.headers.get("location");
    if (!location) {
      return res;
    }
    const nextUrl = new URL(location, currentUrl);
    if (nextUrl.origin !== currentUrl.origin) {
      delete currentHeaders.Authorization;
      delete currentHeaders.authorization;
    }
    currentUrl = nextUrl;
  }
  throw new Error(`Exceeded maximum redirects (${maxRedirects}) for ${url}`);
}

// src/cli-manager/platform.ts
function resolveReleaseAsset(platform = process.platform, arch = process.arch) {
  if (platform === "linux" && arch === "x64") {
    return {
      platformKey: "linux-x86_64",
      assetName: "imgopt-linux-x86_64.tar.gz",
      checksumAssetName: "imgopt-linux-x86_64.tar.gz.sha256",
      archiveType: "tar.gz",
      binaryName: "imgopt"
    };
  }
  if (platform === "linux" && arch === "arm64") {
    return {
      platformKey: "linux-aarch64",
      assetName: "imgopt-linux-aarch64.tar.gz",
      checksumAssetName: "imgopt-linux-aarch64.tar.gz.sha256",
      archiveType: "tar.gz",
      binaryName: "imgopt"
    };
  }
  if (platform === "darwin" && arch === "x64") {
    return {
      platformKey: "macos-x86_64",
      assetName: "imgopt-macos-x86_64.tar.gz",
      checksumAssetName: "imgopt-macos-x86_64.tar.gz.sha256",
      archiveType: "tar.gz",
      binaryName: "imgopt"
    };
  }
  if (platform === "darwin" && arch === "arm64") {
    return {
      platformKey: "macos-aarch64",
      assetName: "imgopt-macos-aarch64.tar.gz",
      checksumAssetName: "imgopt-macos-aarch64.tar.gz.sha256",
      archiveType: "tar.gz",
      binaryName: "imgopt"
    };
  }
  if (platform === "win32" && arch === "x64") {
    return {
      platformKey: "windows-x86_64",
      assetName: "imgopt-windows-x86_64.zip",
      checksumAssetName: "imgopt-windows-x86_64.zip.sha256",
      archiveType: "zip",
      binaryName: "imgopt.exe"
    };
  }
  throw new Error(
    `Unsupported platform/arch "${platform}/${arch}" for prebuilt imgopt binaries. Set IMGOPT_BIN to a locally compiled imgopt binary.`
  );
}

// src/cli-manager/downloader.ts
var execFileAsync = (0, import_node_util.promisify)(import_node_child_process.execFile);
function getAuthHeaders() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const headers = {
    "User-Agent": "image-optimizer-node",
    Accept: "application/vnd.github+json"
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}
function resolveCacheDir(cliConfig) {
  if (cliConfig?.cacheDir) {
    return import_node_path5.default.resolve(expandHome(cliConfig.cacheDir));
  }
  return getDefaultCliCacheDir();
}
async function probeBinaryVersion(binPath) {
  const { stdout, stderr } = await execFileAsync(binPath, ["--version"], {
    timeout: 1e4
  });
  const text = `${stdout}
${stderr}`.trim();
  const match = text.match(/(\d+\.\d+\.\d+(?:[-+][\w.]+)?)/);
  return match ? `v${match[1]}` : text || "unknown";
}
async function isScriptWrapper(filePath) {
  if (filePath.includes(`${import_node_path5.default.sep}node_modules${import_node_path5.default.sep}.bin${import_node_path5.default.sep}`)) {
    return true;
  }
  try {
    const handle = await import_promises3.default.open(filePath, "r");
    try {
      const buf = Buffer.alloc(64);
      const { bytesRead } = await handle.read(buf, 0, 64, 0);
      if (bytesRead >= 2 && buf[0] === 35 && buf[1] === 33) {
        const header = buf.subarray(0, bytesRead).toString("utf8");
        if (header.includes("node")) {
          return true;
        }
      }
    } finally {
      await handle.close();
    }
  } catch {
    return false;
  }
  return false;
}
async function findBinaryOnPath(binaryName) {
  const pathEnv = process.env.PATH ?? "";
  const dirs = pathEnv.split(import_node_path5.default.delimiter).filter(Boolean);
  for (const dir of dirs) {
    const candidate = import_node_path5.default.join(dir, binaryName);
    if (await isFile(candidate) && !await isScriptWrapper(candidate)) {
      return candidate;
    }
  }
  return null;
}
async function fetchLatestReleaseTag(repo) {
  const redirectUrl = `https://github.com/${repo}/releases/latest`;
  try {
    const res = await proxyFetch(redirectUrl, {
      method: "HEAD",
      redirect: "manual",
      headers: { "User-Agent": "image-optimizer-node" }
    });
    const location = res.headers.get("location");
    if (location) {
      const match = location.match(/\/releases\/tag\/([^/?#]+)/);
      if (match?.[1]) {
        return match[1];
      }
    }
  } catch {
  }
  const apiUrl = `https://api.github.com/repos/${repo}/releases/latest`;
  const apiRes = await proxyFetch(apiUrl, { headers: getAuthHeaders() });
  if (!apiRes.ok) {
    throw new Error(
      `Failed to query latest release for ${repo} (HTTP ${apiRes.status})`
    );
  }
  const data = await apiRes.json();
  if (!data.tag_name) {
    throw new Error(`No tag_name found in latest release response for ${repo}`);
  }
  return data.tag_name;
}
async function listCachedVersions(cacheDir) {
  try {
    const entries = await import_promises3.default.readdir(cacheDir, { withFileTypes: true });
    const spec = resolveReleaseAsset();
    const versions = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const binCandidate = import_node_path5.default.join(cacheDir, entry.name, spec.binaryName);
      if (await isFile(binCandidate)) {
        versions.push(entry.name);
      }
    }
    return versions.sort();
  } catch {
    return [];
  }
}
function parseSha256Text(text) {
  const match = text.match(/\b([a-fA-F0-9]{64})\b/);
  if (!match?.[1]) {
    throw new Error(`Unable to parse SHA-256 checksum from: ${text.trim()}`);
  }
  return match[1].toLowerCase();
}
async function downloadBuffer(url) {
  const res = await proxyFetch(url, {
    redirect: "follow",
    headers: { "User-Agent": "image-optimizer-node" }
  });
  if (!res.ok) {
    throw new Error(`Download failed from ${url} (HTTP ${res.status})`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}
async function findExtractedBinary(rootDir, binaryName, depth = 0) {
  if (depth > 3) return null;
  const entries = await import_promises3.default.readdir(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const full = import_node_path5.default.join(rootDir, entry.name);
    if (entry.isFile() && entry.name === binaryName) {
      return full;
    }
    if (entry.isDirectory()) {
      const nested = await findExtractedBinary(full, binaryName, depth + 1);
      if (nested) return nested;
    }
  }
  return null;
}
async function downloadCliRelease(options) {
  const repo = options.repo ?? DEFAULT_CLI_REPO;
  const cacheDir = options.cacheDir ?? getDefaultCliCacheDir();
  const assetSpec = resolveReleaseAsset();
  const requestedVersion = options.version ?? "latest";
  const resolvedTag = requestedVersion === "latest" ? await fetchLatestReleaseTag(repo) : requestedVersion.startsWith("v") ? requestedVersion : `v${requestedVersion}`;
  const versionDir = import_node_path5.default.join(cacheDir, resolvedTag);
  const targetBinPath = import_node_path5.default.join(versionDir, assetSpec.binaryName);
  if (!options.force && await isFile(targetBinPath)) {
    const actualVer = await probeBinaryVersion(targetBinPath);
    if (requestedVersion === "latest") {
      await writeJsonAtomic(import_node_path5.default.join(cacheDir, "latest-meta.json"), {
        repo,
        tag: resolvedTag,
        checkedAt: Date.now()
      });
    }
    return {
      binPath: targetBinPath,
      tag: resolvedTag,
      version: actualVer,
      source: "cache",
      cacheDir
    };
  }
  const baseUrl = (options.downloadBaseUrl ?? process.env.IMGOPT_DOWNLOAD_BASE_URL ?? `https://github.com/${repo}/releases/download`).replace(/\/+$/, "");
  const archiveUrl = `${baseUrl}/${resolvedTag}/${assetSpec.assetName}`;
  const checksumUrl = `${baseUrl}/${resolvedTag}/${assetSpec.checksumAssetName}`;
  const [archiveBytes, checksumBytes] = await Promise.all([
    downloadBuffer(archiveUrl),
    downloadBuffer(checksumUrl)
  ]);
  const expectedHash = parseSha256Text(checksumBytes.toString("utf8"));
  const actualHash = import_node_crypto3.default.createHash("sha256").update(archiveBytes).digest("hex");
  if (actualHash !== expectedHash) {
    throw new Error(
      `SHA-256 verification failed for ${assetSpec.assetName}: expected ${expectedHash}, got ${actualHash}`
    );
  }
  const tempExtractDir = import_node_path5.default.join(
    cacheDir,
    `.tmp-extract-${resolvedTag}-${process.pid}-${import_node_crypto3.default.randomUUID()}`
  );
  await import_promises3.default.mkdir(tempExtractDir, { recursive: true });
  await import_promises3.default.mkdir(versionDir, { recursive: true });
  try {
    if (assetSpec.archiveType === "tar.gz") {
      const archivePath = import_node_path5.default.join(tempExtractDir, assetSpec.assetName);
      await import_promises3.default.writeFile(archivePath, archiveBytes);
      await tar.x({
        file: archivePath,
        cwd: tempExtractDir
      });
    } else {
      const zip = new import_adm_zip.default(archiveBytes);
      zip.extractAllTo(tempExtractDir, true);
    }
    const extractedBin = await findExtractedBinary(
      tempExtractDir,
      assetSpec.binaryName
    );
    if (!extractedBin) {
      throw new Error(
        `Archive ${assetSpec.assetName} did not contain expected binary "${assetSpec.binaryName}"`
      );
    }
    const tempTargetBin = `${targetBinPath}.tmp-${process.pid}`;
    await import_promises3.default.copyFile(extractedBin, tempTargetBin);
    if (process.platform !== "win32") {
      await import_promises3.default.chmod(tempTargetBin, 493);
    }
    await import_promises3.default.rename(tempTargetBin, targetBinPath);
  } finally {
    await import_promises3.default.rm(tempExtractDir, { recursive: true, force: true }).catch(() => {
    });
  }
  const verifiedVersion = await probeBinaryVersion(targetBinPath);
  if (requestedVersion === "latest") {
    await writeJsonAtomic(import_node_path5.default.join(cacheDir, "latest-meta.json"), {
      repo,
      tag: resolvedTag,
      checkedAt: Date.now()
    });
  }
  return {
    binPath: targetBinPath,
    tag: resolvedTag,
    version: verifiedVersion,
    source: "downloaded",
    cacheDir
  };
}
async function ensureCli(options = {}) {
  const cliConfig = {
    repo: options.cliConfig?.repo ?? DEFAULT_CLI_REPO,
    version: options.versionOverride ?? options.cliConfig?.version ?? "latest",
    autoDownload: options.cliConfig?.autoDownload ?? true,
    autoUpdate: options.cliConfig?.autoUpdate ?? false,
    cacheDir: options.cliConfig?.cacheDir,
    binPath: options.cliConfig?.binPath,
    downloadBaseUrl: options.cliConfig?.downloadBaseUrl
  };
  const cacheDir = resolveCacheDir(cliConfig);
  const assetSpec = resolveReleaseAsset();
  if (!options.forceUpdate && process.env.IMGOPT_BIN) {
    const envBin = import_node_path5.default.resolve(expandHome(process.env.IMGOPT_BIN));
    if (!await isFile(envBin)) {
      throw new Error(`IMGOPT_BIN points to a missing file: ${envBin}`);
    }
    const version = await probeBinaryVersion(envBin);
    return { binPath: envBin, tag: version, version, source: "env", cacheDir };
  }
  if (!options.forceUpdate && cliConfig.binPath) {
    const cfgBin = import_node_path5.default.resolve(expandHome(cliConfig.binPath));
    if (!await isFile(cfgBin)) {
      throw new Error(`cli.binPath points to a missing file: ${cfgBin}`);
    }
    const version = await probeBinaryVersion(cfgBin);
    return { binPath: cfgBin, tag: version, version, source: "config", cacheDir };
  }
  const shouldCheckRemote = options.forceUpdate || cliConfig.version === "latest" && cliConfig.autoUpdate;
  if (cliConfig.version !== "latest") {
    const tag = cliConfig.version.startsWith("v") ? cliConfig.version : `v${cliConfig.version}`;
    const cachedPath = import_node_path5.default.join(cacheDir, tag, assetSpec.binaryName);
    if (!options.forceUpdate && await isFile(cachedPath)) {
      const version = await probeBinaryVersion(cachedPath);
      return { binPath: cachedPath, tag, version, source: "cache", cacheDir };
    }
    if (cliConfig.autoDownload) {
      return downloadCliRelease({
        repo: cliConfig.repo,
        version: tag,
        cacheDir,
        downloadBaseUrl: cliConfig.downloadBaseUrl,
        force: options.forceUpdate
      });
    }
  } else {
    const metaPath = import_node_path5.default.join(cacheDir, "latest-meta.json");
    if (!shouldCheckRemote && await fileExists(metaPath)) {
      try {
        const meta = await readJsonFile(metaPath);
        if (meta.repo === cliConfig.repo && Date.now() - meta.checkedAt < LATEST_CACHE_TTL_MS) {
          const cachedPath = import_node_path5.default.join(
            cacheDir,
            meta.tag,
            assetSpec.binaryName
          );
          if (await isFile(cachedPath)) {
            const version = await probeBinaryVersion(cachedPath);
            return {
              binPath: cachedPath,
              tag: meta.tag,
              version,
              source: "cache",
              cacheDir
            };
          }
        }
      } catch {
      }
    }
    if (cliConfig.autoDownload || options.forceUpdate) {
      try {
        return await downloadCliRelease({
          repo: cliConfig.repo,
          version: "latest",
          cacheDir,
          downloadBaseUrl: cliConfig.downloadBaseUrl,
          force: options.forceUpdate
        });
      } catch (err) {
        const cachedVersions = await listCachedVersions(cacheDir);
        const latestCached = cachedVersions[cachedVersions.length - 1];
        if (latestCached && !options.forceUpdate) {
          const fallbackBin = import_node_path5.default.join(
            cacheDir,
            latestCached,
            assetSpec.binaryName
          );
          const version = await probeBinaryVersion(fallbackBin);
          return {
            binPath: fallbackBin,
            tag: latestCached,
            version,
            source: "cache",
            cacheDir
          };
        }
        throw err;
      }
    }
  }
  const pathBin = await findBinaryOnPath(assetSpec.binaryName);
  if (pathBin) {
    const version = await probeBinaryVersion(pathBin);
    return { binPath: pathBin, tag: version, version, source: "path", cacheDir };
  }
  throw new Error(
    `Unable to locate ${assetSpec.binaryName}. Run "imgopt cli update" or enable cli.autoDownload.`
  );
}
async function getCliStatus(cliConfig, checkRemote = true) {
  const repo = cliConfig?.repo ?? DEFAULT_CLI_REPO;
  const configuredVersion = cliConfig?.version ?? "latest";
  const cacheDir = resolveCacheDir(cliConfig);
  const cachedVersions = await listCachedVersions(cacheDir);
  const assetSpec = resolveReleaseAsset();
  let resolvedBinPath = null;
  let installedTag = null;
  let installedVersion = null;
  let source = "missing";
  if (process.env.IMGOPT_BIN && await isFile(process.env.IMGOPT_BIN)) {
    resolvedBinPath = import_node_path5.default.resolve(process.env.IMGOPT_BIN);
    installedVersion = await probeBinaryVersion(resolvedBinPath);
    installedTag = installedVersion;
    source = "env";
  } else if (cliConfig?.binPath && await isFile(cliConfig.binPath)) {
    resolvedBinPath = import_node_path5.default.resolve(expandHome(cliConfig.binPath));
    installedVersion = await probeBinaryVersion(resolvedBinPath);
    installedTag = installedVersion;
    source = "config";
  } else if (cachedVersions.length > 0) {
    const picked = configuredVersion !== "latest" && cachedVersions.includes(
      configuredVersion.startsWith("v") ? configuredVersion : `v${configuredVersion}`
    ) ? configuredVersion.startsWith("v") ? configuredVersion : `v${configuredVersion}` : cachedVersions[cachedVersions.length - 1];
    resolvedBinPath = import_node_path5.default.join(cacheDir, picked, assetSpec.binaryName);
    installedVersion = await probeBinaryVersion(resolvedBinPath);
    installedTag = picked;
    source = "cache";
  } else {
    const pathBin = await findBinaryOnPath(assetSpec.binaryName);
    if (pathBin) {
      resolvedBinPath = pathBin;
      installedVersion = await probeBinaryVersion(pathBin);
      installedTag = installedVersion;
      source = "path";
    }
  }
  let latestRemoteVersion = null;
  if (checkRemote) {
    try {
      latestRemoteVersion = await fetchLatestReleaseTag(repo);
    } catch {
      latestRemoteVersion = null;
    }
  }
  const comparedInstalled = installedTag ?? installedVersion;
  const updateAvailable = Boolean(
    latestRemoteVersion && comparedInstalled && latestRemoteVersion !== comparedInstalled
  );
  return {
    repo,
    configuredVersion,
    resolvedBinPath,
    installedTag,
    installedVersion,
    source,
    latestRemoteVersion,
    updateAvailable,
    cacheDir,
    cachedVersions
  };
}

// src/core/scanner.ts
var import_promises4 = __toESM(require("fs/promises"), 1);
var import_node_path6 = __toESM(require("path"), 1);
var import_picomatch2 = __toESM(require("picomatch"), 1);
function isSameOrInside(candidatePosix, parentPosix) {
  const cleanParent = parentPosix.replace(/\/+$/, "");
  if (!cleanParent || cleanParent === ".") return false;
  return candidatePosix === cleanParent || candidatePosix.startsWith(`${cleanParent}/`);
}
async function scanProjectImages(projectRoot, config, onlyRelPaths) {
  const seen = /* @__PURE__ */ new Map();
  const backupDirPosix = toPosixPath(config.backup.dir).replace(/^\.\//, "");
  const manifestPosix = toPosixPath(config.manifest).replace(/^\.\//, "");
  for (const target of config.targets) {
    const targetDirAbs = resolveInsideRoot(projectRoot, target.dir);
    if (!await isDirectory(targetDirAbs)) {
      continue;
    }
    const includePatterns = target.include && target.include.length > 0 ? target.include : DEFAULT_INCLUDE_GLOBS;
    const excludePatterns = target.exclude !== void 0 ? target.exclude : DEFAULT_EXCLUDE_GLOBS;
    const isIncluded = (0, import_picomatch2.default)(includePatterns, { dot: false, nocase: true });
    const isExcluded = excludePatterns.length > 0 ? (0, import_picomatch2.default)(excludePatterns, { dot: true, nocase: true }) : () => false;
    async function walk(currentAbs) {
      let entries;
      try {
        entries = await import_promises4.default.readdir(currentAbs, { withFileTypes: true });
      } catch {
        return;
      }
      entries.sort((a, b) => a.name.localeCompare(b.name));
      for (const entry of entries) {
        if (entry.isSymbolicLink()) continue;
        if (entry.name.startsWith(".") || IGNORED_DIR_NAMES.has(entry.name)) {
          continue;
        }
        const absPath = import_node_path6.default.join(currentAbs, entry.name);
        const relToProject = toPosixPath(import_node_path6.default.relative(projectRoot, absPath));
        if (isSameOrInside(relToProject, backupDirPosix) || relToProject === manifestPosix) {
          continue;
        }
        if (entry.isDirectory()) {
          await walk(absPath);
          continue;
        }
        if (!entry.isFile()) continue;
        const ext = import_node_path6.default.extname(entry.name).toLowerCase();
        if (!SUPPORTED_IMAGE_EXTENSIONS.has(ext)) {
          continue;
        }
        const relToTarget = toPosixPath(import_node_path6.default.relative(targetDirAbs, absPath));
        if (!isIncluded(relToTarget) || isExcluded(relToTarget)) {
          continue;
        }
        if (onlyRelPaths && !onlyRelPaths.has(relToProject)) {
          continue;
        }
        if (!seen.has(relToProject)) {
          const stat = await import_promises4.default.stat(absPath);
          seen.set(relToProject, {
            relPath: relToProject,
            absPath,
            byteSize: stat.size,
            targetDir: target.dir
          });
        }
      }
    }
    await walk(targetDirAbs);
  }
  return [...seen.values()].sort((a, b) => a.relPath.localeCompare(b.relPath));
}

// src/core/manifest.ts
var import_node_path7 = __toESM(require("path"), 1);
function createEmptyManifest() {
  return {
    version: 1,
    entries: {}
  };
}
async function loadManifest(projectRoot, manifestRelPath) {
  const absPath = resolveInsideRoot(projectRoot, manifestRelPath);
  if (!await fileExists(absPath)) {
    return createEmptyManifest();
  }
  const parsed = await readJsonFile(absPath);
  if (!parsed || typeof parsed !== "object" || parsed.version !== 1 || !parsed.entries) {
    throw new Error(`Invalid manifest schema in ${absPath}`);
  }
  return parsed;
}
async function saveManifest(projectRoot, manifestRelPath, manifest) {
  const absPath = resolveInsideRoot(projectRoot, manifestRelPath);
  const sortedEntries = {};
  for (const key of Object.keys(manifest.entries).sort()) {
    sortedEntries[key] = manifest.entries[key];
  }
  const ordered = {
    version: 1,
    entries: sortedEntries
  };
  await writeJsonAtomic(absPath, ordered);
  return import_node_path7.default.relative(projectRoot, absPath);
}
function buildManifestIndex(manifest) {
  const bySourcePath = /* @__PURE__ */ new Map();
  const byOutputPath = /* @__PURE__ */ new Map();
  for (const entry of Object.values(manifest.entries)) {
    bySourcePath.set(entry.sourcePath, entry);
    byOutputPath.set(entry.outputPath, entry);
  }
  return { bySourcePath, byOutputPath };
}
function findEntryForDiskPath(index, relPath) {
  return index.bySourcePath.get(relPath) ?? index.byOutputPath.get(relPath);
}

// src/core/backup.ts
var import_promises5 = __toESM(require("fs/promises"), 1);
var import_node_path8 = __toESM(require("path"), 1);

// src/core/hash.ts
var import_node_crypto4 = __toESM(require("crypto"), 1);
var import_node_fs = __toESM(require("fs"), 1);
async function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = import_node_crypto4.default.createHash("sha256");
    const stream = import_node_fs.default.createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}
function sha256Buffer(data) {
  return import_node_crypto4.default.createHash("sha256").update(data).digest("hex");
}

// src/core/backup.ts
function getBackupRelPath(backupDir, sourceRelPath) {
  const cleanDir = toPosixPath(backupDir).replace(/\/+$/, "");
  const cleanRel = toPosixPath(sourceRelPath).replace(/^\/+/, "");
  return `${cleanDir}/${cleanRel}`;
}
async function ensureOriginalBackup(options) {
  const {
    projectRoot,
    backupConfig,
    sourceRelPath,
    sourceAbsPath,
    isNewSourceVersion
  } = options;
  if (!backupConfig.enabled) {
    return void 0;
  }
  const backupRelPath = getBackupRelPath(backupConfig.dir, sourceRelPath);
  const backupAbsPath = resolveInsideRoot(projectRoot, backupRelPath);
  const exists = await fileExists(backupAbsPath);
  if (!exists) {
    await atomicCopyFile(sourceAbsPath, backupAbsPath);
    return backupRelPath;
  }
  if (backupConfig.strategy === "preserve-first" && isNewSourceVersion) {
    await atomicCopyFile(sourceAbsPath, backupAbsPath);
  }
  return backupRelPath;
}
async function hasValidBackup(options) {
  if (!options.backupRelPath) {
    return { exists: false };
  }
  const absPath = resolveInsideRoot(options.projectRoot, options.backupRelPath);
  if (!await isFile(absPath)) {
    return { exists: false };
  }
  if (options.expectedSha256) {
    const actual = await sha256File(absPath);
    if (actual !== options.expectedSha256) {
      return { exists: false };
    }
  }
  return { exists: true, absPath };
}
async function listBackupFiles(projectRoot, backupDir) {
  const backupRootAbs = resolveInsideRoot(projectRoot, backupDir);
  const results = [];
  async function walk(current) {
    let entries;
    try {
      entries = await import_promises5.default.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const absPath = import_node_path8.default.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(absPath);
      } else if (entry.isFile()) {
        const sourceRelPath = toPosixPath(import_node_path8.default.relative(backupRootAbs, absPath));
        const backupRelPath = getBackupRelPath(backupDir, sourceRelPath);
        results.push({ backupRelPath, sourceRelPath, absPath });
      }
    }
  }
  await walk(backupRootAbs);
  return results;
}

// src/commands/init.ts
var import_promises6 = __toESM(require("fs/promises"), 1);
var import_node_path9 = __toESM(require("path"), 1);
var import_node_url = require("url");
var import_node_fs2 = __toESM(require("fs"), 1);
function getPackageRoot() {
  let dir = import_node_path9.default.dirname((0, import_node_url.fileURLToPath)(importMetaUrl));
  for (let i = 0; i < 6; i += 1) {
    const pkgPath = import_node_path9.default.join(dir, "package.json");
    if (import_node_fs2.default.existsSync(pkgPath)) {
      return dir;
    }
    const parent = import_node_path9.default.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return import_node_path9.default.resolve(import_node_path9.default.dirname((0, import_node_url.fileURLToPath)(importMetaUrl)), "..", "..");
}
async function ensureGitignoreLines(projectRoot, linesToEnsure) {
  const gitignorePath = import_node_path9.default.join(projectRoot, ".gitignore");
  let content = "";
  if (await fileExists(gitignorePath)) {
    content = await import_promises6.default.readFile(gitignorePath, "utf8");
  }
  const existingLines = new Set(
    content.split(/\r?\n/).map((line) => line.trim())
  );
  const missing = linesToEnsure.filter((line) => !existingLines.has(line));
  if (missing.length === 0) {
    return false;
  }
  const suffix = (content.length > 0 && !content.endsWith("\n") ? "\n" : "") + `
# image-optimizer-node
${missing.join("\n")}
`;
  await atomicWriteFile(gitignorePath, content + suffix);
  return true;
}
async function initProject(options = {}) {
  const projectRoot = import_node_path9.default.resolve(options.projectRoot ?? process.cwd());
  const configPath = import_node_path9.default.resolve(
    projectRoot,
    options.configPath ?? DEFAULT_CONFIG_FILENAME
  );
  if (!options.force && await fileExists(configPath)) {
    throw new Error(
      `Configuration already exists at ${configPath}. Pass --force to overwrite.`
    );
  }
  const detection = await detectProject(projectRoot, options.dirs ?? []);
  const config = createDefaultConfig(detection.suggestedTargets);
  if (options.cliVersion) {
    config.cli.version = options.cliVersion;
  }
  if (options.backup !== void 0) {
    config.backup.enabled = options.backup;
  }
  if (options.backupDir) {
    config.backup.dir = options.backupDir;
  }
  if (options.preset) {
    config.optimization.preset = options.preset;
    if (options.preset !== "balanced") {
      if (options.quality === void 0) {
        delete config.optimization.quality;
      }
      if (options.effort === void 0) {
        delete config.optimization.effort;
      }
    }
  }
  if (options.quality !== void 0) {
    config.optimization.quality = options.quality;
  }
  if (options.effort !== void 0) {
    config.optimization.effort = options.effort;
  }
  if (options.format) {
    config.optimization.format = options.format;
  }
  if (options.template === "web") {
    config.optimization.resize = {
      maxWidth: 2560,
      maxHeight: 2560,
      mode: "scale-down"
    };
  }
  await saveConfig(configPath, config);
  let ciWorkflowPath;
  if (options.ci) {
    const templatePath = import_node_path9.default.join(
      getPackageRoot(),
      "templates",
      "workflows",
      "optimize-images.yml"
    );
    const workflowDest = import_node_path9.default.join(
      projectRoot,
      ".github",
      "workflows",
      "optimize-images.yml"
    );
    if (options.force || !await fileExists(workflowDest)) {
      const templateContent = await import_promises6.default.readFile(templatePath, "utf8");
      await atomicWriteFile(workflowDest, templateContent);
    }
    ciWorkflowPath = import_node_path9.default.relative(projectRoot, workflowDest);
  }
  let gitignoreUpdated = false;
  if (options.gitignore) {
    const backupEntry = `${(config.backup.dir || DEFAULT_BACKUP_DIR).replace(/\/+$/, "")}/`;
    gitignoreUpdated = await ensureGitignoreLines(projectRoot, [backupEntry]);
  }
  return {
    configPath,
    config,
    stacks: detection.stacks,
    detectedDirs: detection.detectedDirs,
    ciWorkflowPath,
    gitignoreUpdated
  };
}

// src/commands/optimize.ts
var import_promises8 = __toESM(require("fs/promises"), 1);
var import_node_path11 = __toESM(require("path"), 1);

// src/core/git.ts
var import_node_child_process2 = require("child_process");
var import_node_util2 = require("util");
var execFileAsync2 = (0, import_node_util2.promisify)(import_node_child_process2.execFile);
async function isGitRepo(projectRoot) {
  try {
    await execFileAsync2("git", ["rev-parse", "--is-inside-work-tree"], {
      cwd: projectRoot
    });
    return true;
  } catch {
    return false;
  }
}
async function getStagedImagePaths(projectRoot) {
  const { stdout } = await execFileAsync2(
    "git",
    ["diff", "--cached", "--name-only", "--diff-filter=ACM", "-z"],
    { cwd: projectRoot }
  );
  const files = stdout.split("\0").map((p) => p.trim()).filter(Boolean).map((p) => toPosixPath(p));
  return new Set(files);
}
async function gitAddFiles(projectRoot, relPaths) {
  if (relPaths.length === 0) return;
  const nonIgnored = [];
  for (const rel of relPaths) {
    try {
      await execFileAsync2("git", ["check-ignore", "-q", rel], {
        cwd: projectRoot
      });
    } catch {
      nonIgnored.push(rel);
    }
  }
  if (nonIgnored.length > 0) {
    await execFileAsync2("git", ["add", "--", ...nonIgnored], {
      cwd: projectRoot
    });
  }
}

// src/core/runner.ts
var import_node_child_process3 = require("child_process");
var import_node_crypto5 = __toESM(require("crypto"), 1);
var import_promises7 = __toESM(require("fs/promises"), 1);
var import_node_os2 = __toESM(require("os"), 1);
var import_node_path10 = __toESM(require("path"), 1);
var import_node_util3 = require("util");
var execFileAsync3 = (0, import_node_util3.promisify)(import_node_child_process3.execFile);
function buildOptimizeCliArgs(inputDir, outputDir, reportJsonPath, opt) {
  const args = [
    "optimize",
    inputDir,
    "--output",
    outputDir,
    "--format",
    opt.format,
    "--preset",
    opt.preset,
    "--json",
    reportJsonPath,
    "--quiet"
  ];
  if (opt.quality !== void 0) {
    args.push("--quality", String(opt.quality));
  }
  if (opt.effort !== void 0) {
    args.push("--effort", String(opt.effort));
  }
  if (opt.preserveMetadata) {
    args.push("--preserve-metadata");
  } else if (opt.preserveIcc) {
    args.push("--preserve-icc");
  }
  if (!opt.convertToSrgb) {
    args.push("--no-srgb-convert");
  }
  if (opt.resize) {
    if (opt.resize.maxWidth !== void 0) {
      args.push("--resize-width", String(opt.resize.maxWidth));
    }
    if (opt.resize.maxHeight !== void 0) {
      args.push("--resize-height", String(opt.resize.maxHeight));
    }
    if (opt.resize.mode) {
      args.push("--resize-mode", opt.resize.mode);
    }
  }
  if (opt.concurrency !== void 0) {
    args.push("--concurrency", String(opt.concurrency));
  }
  return args;
}
function formatToExtension(format, fallbackExt) {
  switch (format.toLowerCase()) {
    case "jpeg":
    case "jpg":
      return ".jpg";
    case "png":
      return ".png";
    case "webp":
      return ".webp";
    case "avif":
      return ".avif";
    case "gif":
      return ".gif";
    default:
      return fallbackExt;
  }
}
function extensionToCanonicalFormat(ext) {
  const lower = ext.toLowerCase();
  if (lower === ".jpg" || lower === ".jpeg") return "jpeg";
  if (lower === ".png") return "png";
  if (lower === ".webp") return "webp";
  if (lower === ".avif") return "avif";
  if (lower === ".gif") return "gif";
  return lower.replace(/^\./, "");
}
function partitionCollisionSafeBatches(tasks, formatPolicy) {
  if (formatPolicy === "preserve") {
    return tasks.length > 0 ? [tasks] : [];
  }
  const batches = [];
  const usedStemsPerBatch = [];
  for (const task of tasks) {
    const parsed = import_node_path10.default.posix.parse(task.relPath);
    const stemKey = `${parsed.dir}/${parsed.name}`.toLowerCase();
    let placed = false;
    for (let i = 0; i < batches.length; i += 1) {
      if (!usedStemsPerBatch[i].has(stemKey)) {
        usedStemsPerBatch[i].add(stemKey);
        batches[i].push(task);
        placed = true;
        break;
      }
    }
    if (!placed) {
      batches.push([task]);
      usedStemsPerBatch.push(/* @__PURE__ */ new Set([stemKey]));
    }
  }
  return batches;
}
async function runImgoptBatch(options) {
  const batches = partitionCollisionSafeBatches(
    options.tasks,
    options.optimization.format
  );
  for (const batch of batches) {
    const workDir = await import_promises7.default.mkdtemp(
      import_node_path10.default.join(import_node_os2.default.tmpdir(), `imgopt-node-${import_node_crypto5.default.randomUUID().slice(0, 8)}-`)
    );
    const inputDir = import_node_path10.default.join(workDir, "in");
    const outputDir = import_node_path10.default.join(workDir, "out");
    const reportPath = import_node_path10.default.join(workDir, "report.json");
    try {
      await import_promises7.default.mkdir(inputDir, { recursive: true });
      await import_promises7.default.mkdir(outputDir, { recursive: true });
      const stagedMap = /* @__PURE__ */ new Map();
      for (const task of batch) {
        const stagedIn = import_node_path10.default.join(inputDir, task.relPath);
        await import_promises7.default.mkdir(import_node_path10.default.dirname(stagedIn), { recursive: true });
        await import_promises7.default.copyFile(task.sourceFileToOptimize, stagedIn);
        stagedMap.set(toPosixPath(import_node_path10.default.resolve(stagedIn)), task);
      }
      const cliArgs = buildOptimizeCliArgs(
        inputDir,
        outputDir,
        reportPath,
        options.optimization
      );
      let cliError = null;
      try {
        await execFileAsync3(options.binPath, cliArgs, {
          maxBuffer: 20 * 1024 * 1024
        });
      } catch (err) {
        cliError = err instanceof Error ? err : new Error(String(err));
      }
      let parsedReport = null;
      try {
        const raw = await import_promises7.default.readFile(reportPath, "utf8");
        parsedReport = JSON.parse(raw);
      } catch {
        parsedReport = null;
      }
      if (!parsedReport) {
        throw cliError ?? new Error("imgopt did not produce a readable JSON report");
      }
      const outcomes = [];
      const resolvedInputDir = toPosixPath(import_node_path10.default.resolve(inputDir));
      for (const item of parsedReport.items) {
        const resolvedItemPath = toPosixPath(import_node_path10.default.resolve(item.path));
        const task = stagedMap.get(resolvedItemPath) ?? (() => {
          const relFromIn = toPosixPath(
            import_node_path10.default.relative(resolvedInputDir, resolvedItemPath)
          );
          return batch.find((b) => b.relPath === relFromIn);
        })();
        if (!task) continue;
        if (item.status === "failed" || !item.format) {
          outcomes.push({
            relPath: task.relPath,
            projectOutputRelPath: task.relPath,
            stagedOutputPath: "",
            format: item.format ?? "unknown",
            originalBytes: item.source_bytes,
            optimizedBytes: item.source_bytes,
            error: item.error ?? "Optimization failed"
          });
          continue;
        }
        const origParsed = import_node_path10.default.posix.parse(task.relPath);
        const imgoptExt = formatToExtension(item.format, origParsed.ext);
        const relStagedOut = import_node_path10.default.posix.join(
          origParsed.dir,
          `${origParsed.name}${imgoptExt}`
        );
        const stagedOutAbs = import_node_path10.default.join(outputDir, relStagedOut);
        const sameFormatAsSource = extensionToCanonicalFormat(origParsed.ext) === item.format.toLowerCase();
        const projectOutputRelPath = options.optimization.format === "preserve" || sameFormatAsSource ? task.relPath : relStagedOut;
        outcomes.push({
          relPath: task.relPath,
          projectOutputRelPath,
          stagedOutputPath: stagedOutAbs,
          format: item.format,
          originalBytes: item.source_bytes,
          optimizedBytes: item.optimized_bytes ?? item.source_bytes,
          qualityScore: item.quality_score
        });
      }
      await options.onEachStagedResult(outcomes);
    } finally {
      await import_promises7.default.rm(workDir, { recursive: true, force: true }).catch(() => {
      });
    }
  }
}
async function inspectImagesWithImgopt(binPath, absPaths) {
  const resultMap = /* @__PURE__ */ new Map();
  for (const absPath of absPaths) {
    try {
      const { stdout } = await execFileAsync3(
        binPath,
        ["inspect", absPath, "--json"],
        { maxBuffer: 5 * 1024 * 1024 }
      );
      const parsed = JSON.parse(stdout);
      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (entry?.path) {
            resultMap.set(import_node_path10.default.resolve(entry.path), entry);
          }
        }
      } else if (parsed?.path) {
        resultMap.set(import_node_path10.default.resolve(parsed.path), parsed);
      }
    } catch {
    }
  }
  return resultMap;
}

// src/utils/format.ts
function computeSavings(originalBytes, optimizedBytes) {
  const savedBytes = Math.max(0, originalBytes - optimizedBytes);
  const savedPercent = originalBytes > 0 ? savedBytes / originalBytes * 100 : 0;
  return { savedBytes, savedPercent };
}

// src/commands/optimize.ts
async function optimizeProject(options = {}) {
  const startMs = Date.now();
  const dryRun = Boolean(options.dryRun);
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath
  );
  let stagedFilter;
  if (options.staged) {
    if (!await isGitRepo(projectRoot)) {
      throw new Error("--staged requires running inside a Git repository");
    }
    stagedFilter = await getStagedImagePaths(projectRoot);
    if (stagedFilter.size === 0) {
      return {
        summary: {
          totalScanned: 0,
          optimized: 0,
          reoptimizedFromBackup: 0,
          skippedCached: 0,
          skippedSmall: 0,
          skippedNoSavings: 0,
          skippedConfigChangedNoBackup: 0,
          failed: 0,
          originalBytes: 0,
          optimizedBytes: 0,
          savedBytes: 0,
          savedPercent: 0,
          elapsedMs: Date.now() - startMs,
          dryRun,
          cliVersion: config.cli.version
        },
        items: [],
        budgetWarnings: []
      };
    }
  }
  const scannedFiles = await scanProjectImages(
    projectRoot,
    config,
    stagedFilter
  );
  const cliInfo = await ensureCli({
    cliConfig: config.cli,
    forceUpdate: options.updateCli,
    versionOverride: options.cliVersion
  });
  if (scannedFiles.length === 0) {
    return {
      summary: {
        totalScanned: 0,
        optimized: 0,
        reoptimizedFromBackup: 0,
        skippedCached: 0,
        skippedSmall: 0,
        skippedNoSavings: 0,
        skippedConfigChangedNoBackup: 0,
        failed: 0,
        originalBytes: 0,
        optimizedBytes: 0,
        savedBytes: 0,
        savedPercent: 0,
        elapsedMs: Date.now() - startMs,
        dryRun,
        cliVersion: cliInfo.tag
      },
      items: [],
      budgetWarnings: []
    };
  }
  const manifest = await loadManifest(projectRoot, config.manifest);
  const index = buildManifestIndex(manifest);
  const results = [];
  const pendingByConfigHash = /* @__PURE__ */ new Map();
  const finalDiskPathsForBudget = [];
  let manifestDirty = false;
  const filesToStage = [];
  for (const file of scannedFiles) {
    const diskSha256 = await sha256File(file.absPath);
    const existingEntry = findEntryForDiskPath(index, file.relPath);
    const effectiveOpt = resolveEffectiveOptimization(config, file.relPath);
    if (options.concurrency !== void 0) {
      effectiveOpt.concurrency = options.concurrency;
    }
    const configHash = computeOptimizationConfigHash(effectiveOpt);
    if (existingEntry && existingEntry.optimizedSha256 === diskSha256) {
      if (!options.force && existingEntry.configHash === configHash) {
        results.push({
          sourcePath: existingEntry.sourcePath,
          outputPath: existingEntry.outputPath,
          status: "skipped-cached",
          originalBytes: existingEntry.originalBytes,
          optimizedBytes: file.byteSize,
          savedBytes: Math.max(0, existingEntry.originalBytes - file.byteSize),
          savedPercent: existingEntry.originalBytes > 0 ? (existingEntry.originalBytes - file.byteSize) / existingEntry.originalBytes * 100 : 0,
          format: existingEntry.format,
          qualityScore: existingEntry.qualityScore,
          backupPath: existingEntry.backupPath
        });
        finalDiskPathsForBudget.push(file.absPath);
        continue;
      }
      const backupRel = existingEntry.backupPath ?? getBackupRelPath(config.backup.dir, existingEntry.sourcePath);
      const backupCheck = await hasValidBackup({
        projectRoot,
        backupRelPath: config.backup.enabled ? backupRel : void 0,
        expectedSha256: existingEntry.originalSha256
      });
      if (backupCheck.exists && backupCheck.absPath) {
        const backupStat = await import_promises8.default.stat(backupCheck.absPath);
        const group2 = pendingByConfigHash.get(configHash) ?? {
          opt: effectiveOpt,
          tasks: []
        };
        group2.tasks.push({
          scanned: file,
          diskSha256,
          effectiveOpt,
          configHash,
          existingEntry,
          sourceFileToOptimize: backupCheck.absPath,
          isReoptimizeFromBackup: true,
          originalSha256: existingEntry.originalSha256,
          originalBytes: backupStat.size,
          canonicalSourcePath: existingEntry.sourcePath
        });
        pendingByConfigHash.set(configHash, group2);
        continue;
      }
      if (!options.force && !options.reprocessOnConfigChange) {
        results.push({
          sourcePath: existingEntry.sourcePath,
          outputPath: existingEntry.outputPath,
          status: "skipped-config-changed-no-backup",
          originalBytes: existingEntry.originalBytes,
          optimizedBytes: file.byteSize,
          savedBytes: Math.max(0, existingEntry.originalBytes - file.byteSize),
          savedPercent: 0,
          format: existingEntry.format,
          qualityScore: existingEntry.qualityScore,
          backupPath: existingEntry.backupPath
        });
        finalDiskPathsForBudget.push(file.absPath);
        continue;
      }
    }
    if (file.byteSize < effectiveOpt.minBytes && !options.force) {
      results.push({
        sourcePath: file.relPath,
        outputPath: file.relPath,
        status: "skipped-small",
        originalBytes: file.byteSize,
        optimizedBytes: file.byteSize,
        savedBytes: 0,
        savedPercent: 0
      });
      finalDiskPathsForBudget.push(file.absPath);
      continue;
    }
    const group = pendingByConfigHash.get(configHash) ?? {
      opt: effectiveOpt,
      tasks: []
    };
    group.tasks.push({
      scanned: file,
      diskSha256,
      effectiveOpt,
      configHash,
      existingEntry,
      sourceFileToOptimize: file.absPath,
      isReoptimizeFromBackup: false,
      originalSha256: diskSha256,
      originalBytes: file.byteSize,
      canonicalSourcePath: file.relPath
    });
    pendingByConfigHash.set(configHash, group);
  }
  for (const [, group] of pendingByConfigHash) {
    const taskByRel = /* @__PURE__ */ new Map();
    const batchTasks = group.tasks.map((task) => {
      const batchRelPath = task.isReoptimizeFromBackup ? task.canonicalSourcePath : task.scanned.relPath;
      taskByRel.set(batchRelPath, task);
      return {
        relPath: batchRelPath,
        sourceFileToOptimize: task.sourceFileToOptimize
      };
    });
    await runImgoptBatch({
      binPath: cliInfo.binPath,
      tasks: batchTasks,
      optimization: group.opt,
      onEachStagedResult: async (outcomes) => {
        for (const outcome of outcomes) {
          const task = taskByRel.get(outcome.relPath);
          if (!task) continue;
          if (outcome.error || !outcome.stagedOutputPath) {
            results.push({
              sourcePath: task.canonicalSourcePath,
              outputPath: task.scanned.relPath,
              status: "failed",
              originalBytes: task.originalBytes,
              optimizedBytes: task.scanned.byteSize,
              savedBytes: 0,
              savedPercent: 0,
              error: outcome.error ?? "Unknown optimization error"
            });
            continue;
          }
          const stagedStat = await import_promises8.default.stat(outcome.stagedOutputPath);
          const optimizedBytes = stagedStat.size;
          const formatChanged = outcome.projectOutputRelPath !== task.scanned.relPath;
          const { savedBytes: savedBytes2, savedPercent: savedPercent2 } = computeSavings(
            task.originalBytes,
            optimizedBytes
          );
          const shouldRejectSmallSavings = !task.isReoptimizeFromBackup && !formatChanged && (optimizedBytes >= task.scanned.byteSize || savedPercent2 < task.effectiveOpt.minSavingsPercent);
          if (shouldRejectSmallSavings) {
            if (!dryRun) {
              manifest.entries[task.canonicalSourcePath] = {
                sourcePath: task.canonicalSourcePath,
                outputPath: task.scanned.relPath,
                originalSha256: task.originalSha256,
                optimizedSha256: task.diskSha256,
                configHash: task.configHash,
                originalBytes: task.originalBytes,
                optimizedBytes: task.scanned.byteSize,
                format: outcome.format,
                qualityScore: outcome.qualityScore,
                backupPath: task.existingEntry?.backupPath,
                status: "unchanged",
                cliVersion: cliInfo.tag,
                updatedAt: (/* @__PURE__ */ new Date()).toISOString()
              };
              manifestDirty = true;
            }
            results.push({
              sourcePath: task.canonicalSourcePath,
              outputPath: task.scanned.relPath,
              status: "skipped-no-savings",
              originalBytes: task.originalBytes,
              optimizedBytes: task.scanned.byteSize,
              savedBytes: 0,
              savedPercent: 0,
              format: outcome.format,
              qualityScore: outcome.qualityScore
            });
            finalDiskPathsForBudget.push(task.scanned.absPath);
            continue;
          }
          const destRelPath = outcome.projectOutputRelPath;
          const destAbsPath = resolveInsideRoot(projectRoot, destRelPath);
          let backupRelPath = task.existingEntry?.backupPath;
          if (!dryRun) {
            if (config.backup.enabled && !task.isReoptimizeFromBackup) {
              backupRelPath = await ensureOriginalBackup({
                projectRoot,
                backupConfig: config.backup,
                sourceRelPath: task.canonicalSourcePath,
                sourceAbsPath: task.scanned.absPath,
                isNewSourceVersion: true
              });
              if (backupRelPath) {
                filesToStage.push(backupRelPath);
              }
            }
            await atomicCopyFile(outcome.stagedOutputPath, destAbsPath);
            if (formatChanged && task.effectiveOpt.removeSourceOnFormatChange && task.scanned.absPath !== destAbsPath) {
              await import_promises8.default.rm(task.scanned.absPath, { force: true });
              filesToStage.push(task.scanned.relPath);
            }
            const optimizedSha256 = await sha256File(destAbsPath);
            if (task.existingEntry && task.existingEntry.sourcePath !== task.canonicalSourcePath) {
              delete manifest.entries[task.existingEntry.sourcePath];
            }
            manifest.entries[task.canonicalSourcePath] = {
              sourcePath: task.canonicalSourcePath,
              outputPath: destRelPath,
              originalSha256: task.originalSha256,
              optimizedSha256,
              configHash: task.configHash,
              originalBytes: task.originalBytes,
              optimizedBytes,
              format: outcome.format,
              qualityScore: outcome.qualityScore,
              backupPath: backupRelPath,
              status: "optimized",
              cliVersion: cliInfo.tag,
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            };
            manifestDirty = true;
            filesToStage.push(destRelPath);
            finalDiskPathsForBudget.push(destAbsPath);
          }
          results.push({
            sourcePath: task.canonicalSourcePath,
            outputPath: destRelPath,
            status: task.isReoptimizeFromBackup ? "reoptimized-from-backup" : "optimized",
            originalBytes: task.originalBytes,
            optimizedBytes,
            savedBytes: savedBytes2,
            savedPercent: savedPercent2,
            format: outcome.format,
            qualityScore: outcome.qualityScore,
            backupPath: backupRelPath
          });
        }
      }
    });
  }
  if (manifestDirty && !dryRun) {
    await saveManifest(projectRoot, config.manifest, manifest);
    filesToStage.push(config.manifest);
  }
  if (options.staged && !dryRun && filesToStage.length > 0) {
    await gitAddFiles(projectRoot, [...new Set(filesToStage)]);
  }
  const budgetWarnings = await evaluateBudgets(
    config,
    cliInfo.binPath,
    projectRoot,
    dryRun ? [] : finalDiskPathsForBudget,
    results
  );
  results.sort((a, b) => a.sourcePath.localeCompare(b.sourcePath));
  let optimized = 0;
  let reoptimizedFromBackup = 0;
  let skippedCached = 0;
  let skippedSmall = 0;
  let skippedNoSavings = 0;
  let skippedConfigChangedNoBackup = 0;
  let failed = 0;
  let totalOriginalBytes = 0;
  let totalOptimizedBytes = 0;
  for (const item of results) {
    totalOriginalBytes += item.originalBytes;
    totalOptimizedBytes += item.optimizedBytes;
    switch (item.status) {
      case "optimized":
        optimized += 1;
        break;
      case "reoptimized-from-backup":
        reoptimizedFromBackup += 1;
        break;
      case "skipped-cached":
        skippedCached += 1;
        break;
      case "skipped-small":
        skippedSmall += 1;
        break;
      case "skipped-no-savings":
        skippedNoSavings += 1;
        break;
      case "skipped-config-changed-no-backup":
        skippedConfigChangedNoBackup += 1;
        break;
      case "failed":
        failed += 1;
        break;
    }
  }
  const { savedBytes, savedPercent } = computeSavings(
    totalOriginalBytes,
    totalOptimizedBytes
  );
  return {
    summary: {
      totalScanned: scannedFiles.length,
      optimized,
      reoptimizedFromBackup,
      skippedCached,
      skippedSmall,
      skippedNoSavings,
      skippedConfigChangedNoBackup,
      failed,
      originalBytes: totalOriginalBytes,
      optimizedBytes: totalOptimizedBytes,
      savedBytes,
      savedPercent,
      elapsedMs: Date.now() - startMs,
      dryRun,
      cliVersion: cliInfo.tag
    },
    items: results,
    budgetWarnings
  };
}
async function evaluateBudgets(config, binPath, projectRoot, diskAbsPaths, results) {
  const budgets = config.budgets;
  if (!budgets) return [];
  const violations = [];
  if (budgets.maxFileSizeKb !== void 0) {
    const limitBytes = budgets.maxFileSizeKb * 1024;
    if (results) {
      for (const item of results) {
        if (item.status !== "failed" && item.optimizedBytes > limitBytes) {
          violations.push({
            path: item.outputPath,
            rule: "maxFileSizeKb",
            actual: Number((item.optimizedBytes / 1024).toFixed(1)),
            limit: budgets.maxFileSizeKb
          });
        }
      }
    } else {
      for (const absPath of diskAbsPaths) {
        try {
          const stat = await import_promises8.default.stat(absPath);
          if (stat.size > limitBytes) {
            violations.push({
              path: import_node_path11.default.relative(projectRoot, absPath).split(import_node_path11.default.sep).join("/"),
              rule: "maxFileSizeKb",
              actual: Number((stat.size / 1024).toFixed(1)),
              limit: budgets.maxFileSizeKb
            });
          }
        } catch {
        }
      }
    }
  }
  if (binPath && (budgets.maxWidth !== void 0 || budgets.maxHeight !== void 0) && diskAbsPaths.length > 0) {
    const inspected = await inspectImagesWithImgopt(binPath, diskAbsPaths);
    for (const [absPath, info] of inspected) {
      const rel = import_node_path11.default.relative(projectRoot, absPath).split(import_node_path11.default.sep).join("/");
      if (budgets.maxWidth !== void 0 && info.dimensions && info.dimensions.width > budgets.maxWidth) {
        violations.push({
          path: rel,
          rule: "maxWidth",
          actual: info.dimensions.width,
          limit: budgets.maxWidth
        });
      }
      if (budgets.maxHeight !== void 0 && info.dimensions && info.dimensions.height > budgets.maxHeight) {
        violations.push({
          path: rel,
          rule: "maxHeight",
          actual: info.dimensions.height,
          limit: budgets.maxHeight
        });
      }
    }
  }
  return violations;
}

// src/commands/check.ts
async function checkProject(options = {}) {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath
  );
  const scanned = await scanProjectImages(projectRoot, config);
  const manifest = await loadManifest(projectRoot, config.manifest);
  const index = buildManifestIndex(manifest);
  const pending = [];
  let upToDate = 0;
  for (const file of scanned) {
    const effectiveOpt = resolveEffectiveOptimization(config, file.relPath);
    if (file.byteSize < effectiveOpt.minBytes) {
      upToDate += 1;
      continue;
    }
    const diskSha = await sha256File(file.absPath);
    const entry = findEntryForDiskPath(index, file.relPath);
    const configHash = computeOptimizationConfigHash(effectiveOpt);
    if (entry && entry.optimizedSha256 === diskSha) {
      if (entry.configHash === configHash) {
        upToDate += 1;
        continue;
      }
      const backupCheck = await hasValidBackup({
        projectRoot,
        backupRelPath: config.backup.enabled ? entry.backupPath ?? getBackupRelPath(config.backup.dir, entry.sourcePath) : void 0,
        expectedSha256: entry.originalSha256
      });
      if (backupCheck.exists) {
        pending.push({
          path: file.relPath,
          reason: "config-changed-with-backup",
          bytes: file.byteSize
        });
      } else {
        upToDate += 1;
      }
      continue;
    }
    pending.push({
      path: file.relPath,
      reason: "new-or-modified",
      bytes: file.byteSize
    });
  }
  let binPath = null;
  const needsDimensionInspect = Boolean(
    config.budgets && (config.budgets.maxWidth !== void 0 || config.budgets.maxHeight !== void 0)
  );
  if (needsDimensionInspect || options.checkDimensions) {
    try {
      const cliInfo = await ensureCli({ cliConfig: config.cli });
      binPath = cliInfo.binPath;
    } catch {
      binPath = null;
    }
  }
  const budgetViolations = await evaluateBudgets(
    config,
    binPath,
    projectRoot,
    scanned.map((s) => s.absPath)
  );
  return {
    ok: pending.length === 0 && budgetViolations.length === 0,
    totalScanned: scanned.length,
    upToDate,
    pending,
    budgetViolations
  };
}

// src/commands/restore.ts
var import_promises9 = __toESM(require("fs/promises"), 1);
var import_picomatch3 = __toESM(require("picomatch"), 1);
async function restoreOriginals(options = {}) {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath
  );
  const dryRun = Boolean(options.dryRun);
  const patterns = (options.patterns ?? []).map(
    (p) => toPosixPath(p.trim()).replace(/^\.\//, "")
  );
  if (!options.all && patterns.length === 0) {
    throw new Error(
      "Specify file path/glob patterns to restore, or pass --all to restore all backed-up originals."
    );
  }
  const manifest = await loadManifest(projectRoot, config.manifest);
  const backupFiles = await listBackupFiles(projectRoot, config.backup.dir);
  const candidateSourcePaths = /* @__PURE__ */ new Set([
    ...Object.keys(manifest.entries),
    ...backupFiles.map((b) => b.sourceRelPath)
  ]);
  const matcher = patterns.length > 0 ? (0, import_picomatch3.default)(patterns, { dot: true, nocase: true }) : () => true;
  const items = [];
  let manifestDirty = false;
  for (const sourcePath of [...candidateSourcePaths].sort()) {
    if (!options.all && !matcher(sourcePath)) {
      continue;
    }
    const entry = manifest.entries[sourcePath];
    const backupRelPath = entry?.backupPath ?? getBackupRelPath(config.backup.dir, sourcePath);
    const backupAbsPath = resolveInsideRoot(projectRoot, backupRelPath);
    if (!await isFile(backupAbsPath)) {
      items.push({
        sourcePath,
        backupPath: backupRelPath,
        restoredBytes: 0,
        status: "missing-backup"
      });
      continue;
    }
    const backupStat = await import_promises9.default.stat(backupAbsPath);
    const destAbsPath = resolveInsideRoot(projectRoot, sourcePath);
    let removedOutputPath;
    if (entry && entry.outputPath !== sourcePath) {
      const convertedAbsPath = resolveInsideRoot(projectRoot, entry.outputPath);
      if (await fileExists(convertedAbsPath)) {
        removedOutputPath = entry.outputPath;
      }
    }
    if (!dryRun) {
      await atomicCopyFile(backupAbsPath, destAbsPath);
      if (removedOutputPath) {
        await import_promises9.default.rm(resolveInsideRoot(projectRoot, removedOutputPath), {
          force: true
        });
      }
      if (options.deleteBackup) {
        await import_promises9.default.rm(backupAbsPath, { force: true });
      }
      if (entry) {
        delete manifest.entries[sourcePath];
        manifestDirty = true;
      }
    }
    items.push({
      sourcePath,
      backupPath: backupRelPath,
      removedOutputPath,
      restoredBytes: backupStat.size,
      status: "restored"
    });
  }
  if (manifestDirty && !dryRun) {
    await saveManifest(projectRoot, config.manifest, manifest);
  }
  return {
    dryRun,
    restoredCount: items.filter((i) => i.status === "restored").length,
    missingCount: items.filter((i) => i.status === "missing-backup").length,
    items
  };
}

// src/commands/clean.ts
var import_promises10 = __toESM(require("fs/promises"), 1);
var import_node_path12 = __toESM(require("path"), 1);
async function cleanProject(options = {}) {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath
  );
  const dryRun = Boolean(options.dryRun);
  const manifest = await loadManifest(projectRoot, config.manifest);
  const backups = await listBackupFiles(projectRoot, config.backup.dir);
  const removedBackups = [];
  const removedManifestEntries = [];
  const removedCacheVersions = [];
  let reclaimedBytes = 0;
  for (const backup of backups) {
    const sourceAbs = resolveInsideRoot(projectRoot, backup.sourceRelPath);
    const entry = manifest.entries[backup.sourceRelPath];
    const outputExists = entry ? await fileExists(resolveInsideRoot(projectRoot, entry.outputPath)) : false;
    const sourceExists = await fileExists(sourceAbs);
    if (!sourceExists && !outputExists) {
      const stat = await import_promises10.default.stat(backup.absPath);
      reclaimedBytes += stat.size;
      removedBackups.push(backup.backupRelPath);
      if (!dryRun) {
        await import_promises10.default.rm(backup.absPath, { force: true });
      }
    }
  }
  let manifestDirty = false;
  for (const [key, entry] of Object.entries(manifest.entries)) {
    const sourceExists = await fileExists(
      resolveInsideRoot(projectRoot, entry.sourcePath)
    );
    const outputExists = await fileExists(
      resolveInsideRoot(projectRoot, entry.outputPath)
    );
    if (!sourceExists && !outputExists) {
      removedManifestEntries.push(key);
      if (!dryRun) {
        delete manifest.entries[key];
        manifestDirty = true;
      }
    }
  }
  if (manifestDirty && !dryRun) {
    await saveManifest(projectRoot, config.manifest, manifest);
  }
  if (options.cache) {
    const cacheDir = resolveCacheDir(config.cli);
    const cachedVersions = await listCachedVersions(cacheDir);
    const status = await getCliStatus(config.cli, false);
    const keepVersion = status.installedTag ?? status.installedVersion;
    for (const ver of cachedVersions) {
      if (keepVersion && ver === keepVersion) continue;
      const verDir = import_node_path12.default.join(cacheDir, ver);
      removedCacheVersions.push(ver);
      if (!dryRun) {
        await import_promises10.default.rm(verDir, { recursive: true, force: true });
      }
    }
  }
  return {
    dryRun,
    removedBackups,
    removedManifestEntries,
    removedCacheVersions,
    reclaimedBytes
  };
}

// src/commands/doctor.ts
var import_promises11 = __toESM(require("fs/promises"), 1);
var import_node_path13 = __toESM(require("path"), 1);
async function doctorProject(options = {}) {
  const checks = [];
  const projectRoot = import_node_path13.default.resolve(options.projectRoot ?? process.cwd());
  let loaded;
  try {
    loaded = await loadConfig(projectRoot, options.configPath);
    checks.push({
      name: "config",
      status: "ok",
      message: `Valid config loaded from ${import_node_path13.default.relative(projectRoot, loaded.configPath) || loaded.configPath}`
    });
  } catch (err) {
    checks.push({
      name: "config",
      status: "error",
      message: err instanceof Error ? err.message : String(err)
    });
    return { ok: false, checks };
  }
  const { config } = loaded;
  let existingTargetCount = 0;
  for (const target of config.targets) {
    const abs = resolveInsideRoot(projectRoot, target.dir);
    if (await isDirectory(abs)) {
      existingTargetCount += 1;
    } else {
      checks.push({
        name: `target:${target.dir}`,
        status: "warn",
        message: `Target directory "${target.dir}" does not exist on disk`
      });
    }
  }
  if (existingTargetCount > 0) {
    checks.push({
      name: "targets",
      status: "ok",
      message: `${existingTargetCount}/${config.targets.length} target directory(ies) present`
    });
  }
  const cliStatus = await getCliStatus(config.cli, options.checkRemote ?? true);
  if (cliStatus.resolvedBinPath && cliStatus.installedVersion) {
    const displayTag = cliStatus.installedTag ?? cliStatus.installedVersion;
    if (cliStatus.updateAvailable && cliStatus.latestRemoteVersion) {
      checks.push({
        name: "cli-binary",
        status: "warn",
        message: `Installed imgopt ${displayTag} (${cliStatus.source}); newer release ${cliStatus.latestRemoteVersion} available`
      });
    } else {
      checks.push({
        name: "cli-binary",
        status: "ok",
        message: `imgopt ${displayTag} ready (${cliStatus.source}: ${cliStatus.resolvedBinPath})`
      });
    }
  } else {
    checks.push({
      name: "cli-binary",
      status: config.cli.autoDownload ? "warn" : "error",
      message: config.cli.autoDownload ? `imgopt not downloaded yet; will auto-download ${cliStatus.configuredVersion} on first optimize run` : "imgopt binary not found and cli.autoDownload is false"
    });
  }
  try {
    const manifest = await loadManifest(projectRoot, config.manifest);
    const entryCount = Object.keys(manifest.entries).length;
    checks.push({
      name: "manifest",
      status: "ok",
      message: `Manifest valid (${entryCount} tracked asset(s))`
    });
    if (config.backup.enabled) {
      const backups = await listBackupFiles(projectRoot, config.backup.dir);
      let orphanCount = 0;
      for (const b of backups) {
        const entry = manifest.entries[b.sourceRelPath];
        const srcExists = await fileExists(
          resolveInsideRoot(projectRoot, b.sourceRelPath)
        );
        const outExists = entry ? await fileExists(resolveInsideRoot(projectRoot, entry.outputPath)) : false;
        if (!srcExists && !outExists) orphanCount += 1;
      }
      if (orphanCount > 0) {
        checks.push({
          name: "backups",
          status: "warn",
          message: `${backups.length} backup(s) in ${config.backup.dir}; ${orphanCount} orphan(s) can be cleaned via "imgopt clean"`
        });
      } else {
        checks.push({
          name: "backups",
          status: "ok",
          message: `Originals backup enabled (${config.backup.dir}, ${backups.length} file(s))`
        });
      }
    } else {
      checks.push({
        name: "backups",
        status: "warn",
        message: "Original image backup is disabled (backup.enabled = false)"
      });
    }
  } catch (err) {
    checks.push({
      name: "manifest",
      status: "error",
      message: err instanceof Error ? err.message : String(err)
    });
  }
  const gitignorePath = import_node_path13.default.join(projectRoot, ".gitignore");
  if (await fileExists(gitignorePath)) {
    const content = await import_promises11.default.readFile(gitignorePath, "utf8");
    const dirNorm = config.backup.dir.replace(/\/+$/, "");
    const ignored = content.includes(dirNorm) || content.includes(".imgopt/");
    checks.push({
      name: "gitignore",
      status: "ok",
      message: ignored ? `Backup directory (${dirNorm}) is listed in .gitignore` : `Backup directory (${dirNorm}) is tracked by Git (team-shared backups)`
    });
  }
  return {
    ok: checks.every((c) => c.status !== "error"),
    checks
  };
}

// src/commands/inspect.ts
async function inspectProject(options = {}) {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath
  );
  const cliInfo = await ensureCli({ cliConfig: config.cli });
  let pathsToInspect;
  if (options.targetPath) {
    pathsToInspect = [resolveInsideRoot(projectRoot, options.targetPath)];
  } else {
    const scanned = await scanProjectImages(projectRoot, config);
    pathsToInspect = scanned.map((s) => s.absPath);
  }
  const inspected = await inspectImagesWithImgopt(
    cliInfo.binPath,
    pathsToInspect
  );
  return [...inspected.values()];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CANDIDATE_ASSET_DIRS,
  CONFIG_FILENAMES,
  DEFAULT_BACKUP_CONFIG,
  DEFAULT_BACKUP_DIR,
  DEFAULT_CLI_CONFIG,
  DEFAULT_CLI_REPO,
  DEFAULT_CLI_VERSION,
  DEFAULT_CONFIG_FILENAME,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_INCLUDE_GLOBS,
  DEFAULT_MANIFEST_PATH,
  DEFAULT_OPTIMIZATION_OPTIONS,
  DEFAULT_SCHEMA_REF,
  IGNORED_DIR_NAMES,
  LATEST_CACHE_TTL_MS,
  SUPPORTED_IMAGE_EXTENSIONS,
  buildManifestIndex,
  checkProject,
  cleanProject,
  computeOptimizationConfigHash,
  createDefaultConfig,
  createEmptyManifest,
  detectProject,
  doctorProject,
  downloadCliRelease,
  ensureCli,
  ensureOriginalBackup,
  evaluateBudgets,
  fetchLatestReleaseTag,
  findConfigPath,
  findEntryForDiskPath,
  getBackupRelPath,
  getCliStatus,
  hasValidBackup,
  initProject,
  inspectProject,
  listBackupFiles,
  listCachedVersions,
  loadConfig,
  loadManifest,
  normalizeConfig,
  optimizeProject,
  probeBinaryVersion,
  resolveCacheDir,
  resolveEffectiveOptimization,
  resolveReleaseAsset,
  restoreOriginals,
  saveConfig,
  saveManifest,
  scanProjectImages,
  sha256Buffer,
  sha256File
});
