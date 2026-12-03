import type React from 'react';
import type { SvgProps } from 'react-native-svg';

export type SvgComponent = React.ComponentType<SvgProps>;

export type SvgImageSource =
  | string
  | number
  | { uri: string; headers?: Record<string, string> }
  | { xml: string }
  | SvgComponent;

export type SvgImageProps = Omit<SvgProps, 'color' | 'onLoad' | 'onError'> & {
  source: SvgImageSource;
  /** Recolors SVG fills. Takes precedence over color for fills. */
  fillColor?: string;
  /** Sets currentColor and supplies the fill tint when fillColor is omitted. */
  color?: string;
  /** Also recolors explicit strokes in SVG XML. */
  forceColor?: boolean;
  /** Shown while an SVG loads and after a load or parse error. */
  fallback?: React.ReactNode;
  /** Called when a URI or bundled asset has been loaded and parsed. */
  onLoad?: () => void;
  /** Called when SVG loading or parsing fails. */
  onError?: (error: Error) => void;
  /** Use the in-memory cache for URI and asset sources. Defaults to true. */
  cache?: boolean;
};
