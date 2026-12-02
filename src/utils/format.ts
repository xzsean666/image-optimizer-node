export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[unitIdx]}`;
}

export function formatPercent(ratio: number): string {
  return `${ratio.toFixed(1)}%`;
}

export function computeSavings(originalBytes: number, optimizedBytes: number): {
  savedBytes: number;
  savedPercent: number;
} {
  const savedBytes = Math.max(0, originalBytes - optimizedBytes);
  const savedPercent =
    originalBytes > 0 ? (savedBytes / originalBytes) * 100 : 0;
  return { savedBytes, savedPercent };
}
