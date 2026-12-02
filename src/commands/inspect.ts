import { ensureCli } from '../cli-manager/downloader.js';
import { loadConfig } from '../config/loader.js';
import {
  inspectImagesWithImgopt,
  type ImgoptInspectEntry,
} from '../core/runner.js';
import { scanProjectImages } from '../core/scanner.js';
import { resolveInsideRoot } from '../utils/path.js';

export interface InspectCommandOptions {
  projectRoot?: string;
  configPath?: string;
  targetPath?: string;
}

export async function inspectProject(
  options: InspectCommandOptions = {},
): Promise<ImgoptInspectEntry[]> {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath,
  );
  const cliInfo = await ensureCli({ cliConfig: config.cli });

  let pathsToInspect: string[];
  if (options.targetPath) {
    pathsToInspect = [resolveInsideRoot(projectRoot, options.targetPath)];
  } else {
    const scanned = await scanProjectImages(projectRoot, config);
    pathsToInspect = scanned.map((s) => s.absPath);
  }

  const inspected = await inspectImagesWithImgopt(
    cliInfo.binPath,
    pathsToInspect,
  );
  return [...inspected.values()];
}
