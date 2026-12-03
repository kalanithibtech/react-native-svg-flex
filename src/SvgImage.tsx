import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import type { DimensionValue } from 'react-native';
import { fetchText, parse, SvgAst } from 'react-native-svg';
import { loadLocalRawResource } from 'react-native-svg/css';
import { getCachedSvg, setCachedSvg } from './cache';
import { colorizeSvg } from './colorize';
import type { SvgImageProps } from './types';

type Request =
  | [asset: number]
  | [uri: string, headers: Record<string, string> | null];

type LoadResult = { key: string } & ({ xml: string } | { error: Error });

function loadingDimension(value: string | number): DimensionValue | undefined {
  if (typeof value === 'number' || value === 'auto') return value;
  if (value.endsWith('%')) return value as `${number}%`;
  const number = Number(value);
  return value.trim() && Number.isFinite(number) ? number : undefined;
}

async function loadSvg(request: Request): Promise<string> {
  const [source, headers] = request;
  if (typeof source === 'number') {
    const xml = await loadLocalRawResource(source);
    if (xml) return xml;
    throw new Error('Could not load the bundled SVG asset.');
  }
  if (!source.trim()) throw new Error('An SVG URI is required.');
  if (!headers) return (await fetchText(source)) ?? '';

  const response = await fetch(source, { headers });
  if (!response.ok && !(response.status === 0 && source.startsWith('file://'))) {
    throw new Error(`SVG request failed: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

export function SvgImage({
  source,
  width = 24,
  height = 24,
  color,
  fillColor = color,
  fill,
  forceColor = false,
  fallback,
  onLoad,
  onError,
  cache = true,
  ...svgProps
}: SvgImageProps): React.ReactElement | null {
  const uriSource = typeof source === 'object' && 'uri' in source;
  const xmlSource = typeof source === 'object' && 'xml' in source;
  const assetSource = typeof source === 'number';
  const requestKey = assetSource
    ? JSON.stringify([source])
    : uriSource || typeof source === 'string'
      ? JSON.stringify(uriSource ? [source.uri, source.headers ?? null] : [source, null])
      : null;
  const [result, setResult] = useState<LoadResult>();
  const resultKey = requestKey === null ? null : JSON.stringify([requestKey, cache]);
  const lastReport = useRef<{ loaded?: LoadResult; xml?: string; failed: boolean }>(undefined);

  useEffect(() => {
    setResult(undefined);
    if (requestKey === null || resultKey === null) return;

    const cached = cache ? getCachedSvg(requestKey) : undefined;
    if (cached !== undefined) {
      setResult({ key: resultKey, xml: cached });
      return;
    }

    let active = true;
    loadSvg(JSON.parse(requestKey) as Request).then(
      xml => { if (active) setResult({ key: resultKey, xml }); },
      error => { if (active) setResult({ key: resultKey, error: toError(error) }); },
    );
    return () => { active = false; };
  }, [requestKey, resultKey, cache]);

  const loaded = result?.key === resultKey ? result : undefined;
  const xml = xmlSource ? source.xml : loaded && 'xml' in loaded ? loaded.xml : undefined;
  const parsed = useMemo(() => {
    if (xml === undefined) return undefined;
    try {
      const ast = parse(xml, root => {
        if (root.tag !== 'svg') throw new Error('Expected an <svg> root element.');
        return colorizeSvg(root, fillColor, forceColor ? color ?? fillColor : undefined);
      });
      if (!ast) throw new Error('Expected an <svg> root element.');
      return { ast };
    } catch (error) {
      return { error: toError(error) };
    }
  }, [xml, fillColor, color, forceColor]);

  const error = loaded && 'error' in loaded ? loaded.error : parsed?.error;
  const failed = error !== undefined;
  useEffect(() => {
    const previous = lastReport.current;
    if (previous?.loaded === loaded && previous?.xml === xml && previous?.failed === failed) return;
    lastReport.current = { loaded, xml, failed };
    if (error) {
      if (onError) onError(error);
      else console.error(error);
    } else if (loaded) {
      if (cache && requestKey !== null && xml !== undefined) setCachedSvg(requestKey, xml);
      onLoad?.();
    }
  }, [loaded, xml, failed, error, cache, requestKey, onError, onLoad]);

  if (error) return <>{fallback ?? null}</>;
  if (parsed?.ast) {
    const override = { ...svgProps, width, height };
    if (color !== undefined) Object.assign(override, { color });
    if (fill !== undefined) Object.assign(override, { fill });
    return <SvgAst ast={parsed.ast} override={override} />;
  }
  if (requestKey !== null) {
    return <>{fallback === undefined ? (
      <View style={{ width: loadingDimension(width), height: loadingDimension(height), alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    ) : fallback}</>;
  }
  if (xmlSource || uriSource || assetSource || typeof source === 'string') return null;

  const LocalSvg = source;
  return (
    <LocalSvg
      {...svgProps}
      width={width}
      height={height}
      {...(fillColor !== undefined && { color: color ?? fillColor, fill: fillColor })}
      {...(fill !== undefined && { fill })}
    />
  );
}
