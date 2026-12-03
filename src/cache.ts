const svgCache = new Map<string, string>();

export function getCachedSvg(key: string): string | undefined {
  return svgCache.get(key);
}

export function setCachedSvg(key: string, value: string): void {
  svgCache.set(key, value);
}

export function clearSvgCache(): void {
  svgCache.clear();
}
