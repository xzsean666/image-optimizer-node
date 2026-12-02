export interface ReleaseAssetSpec {
  platformKey: string;
  assetName: string;
  checksumAssetName: string;
  archiveType: 'tar.gz' | 'zip';
  binaryName: string;
}

export function resolveReleaseAsset(
  platform: NodeJS.Platform = process.platform,
  arch: string = process.arch,
): ReleaseAssetSpec {
  if (platform === 'linux' && arch === 'x64') {
    return {
      platformKey: 'linux-x86_64',
      assetName: 'imgopt-linux-x86_64.tar.gz',
      checksumAssetName: 'imgopt-linux-x86_64.tar.gz.sha256',
      archiveType: 'tar.gz',
      binaryName: 'imgopt',
    };
  }
  if (platform === 'linux' && arch === 'arm64') {
    return {
      platformKey: 'linux-aarch64',
      assetName: 'imgopt-linux-aarch64.tar.gz',
      checksumAssetName: 'imgopt-linux-aarch64.tar.gz.sha256',
      archiveType: 'tar.gz',
      binaryName: 'imgopt',
    };
  }
  if (platform === 'darwin' && arch === 'x64') {
    return {
      platformKey: 'macos-x86_64',
      assetName: 'imgopt-macos-x86_64.tar.gz',
      checksumAssetName: 'imgopt-macos-x86_64.tar.gz.sha256',
      archiveType: 'tar.gz',
      binaryName: 'imgopt',
    };
  }
  if (platform === 'darwin' && arch === 'arm64') {
    return {
      platformKey: 'macos-aarch64',
      assetName: 'imgopt-macos-aarch64.tar.gz',
      checksumAssetName: 'imgopt-macos-aarch64.tar.gz.sha256',
      archiveType: 'tar.gz',
      binaryName: 'imgopt',
    };
  }
  if (platform === 'win32' && arch === 'x64') {
    return {
      platformKey: 'windows-x86_64',
      assetName: 'imgopt-windows-x86_64.zip',
      checksumAssetName: 'imgopt-windows-x86_64.zip.sha256',
      archiveType: 'zip',
      binaryName: 'imgopt.exe',
    };
  }

  throw new Error(
    `Unsupported platform/arch "${platform}/${arch}" for prebuilt imgopt binaries. Set IMGOPT_BIN to a locally compiled imgopt binary.`,
  );
}
