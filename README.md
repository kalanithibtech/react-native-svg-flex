# react-native-svg-flex

Render an SVG from an HTTPS URL, a bundled `.svg` file, raw XML, or a React component. Set `width`, `height`, and `fillColor` through the same API on iOS and Android.

## Screenshots

The sample app renders a purple star from an HTTPS URL and an image icon from a bundled SVG file.

| iOS | Android |
| --- | --- |
| <img src="https://cdn.jsdelivr.net/npm/react-native-svg-flex@0.1.1/docs/ios.png" width="240" alt="iOS sample app with a purple HTTPS star and a black bundled image icon"> | <img src="https://cdn.jsdelivr.net/npm/react-native-svg-flex@0.1.1/docs/android.png" width="240" alt="Android sample app with a purple HTTPS star and a teal bundled image icon"> |

## Compatibility

| Dependency | Supported range |
| --- | --- |
| React Native | `>=0.80` |
| React | `>=19` |
| `react-native-svg` | `^15.16.0` (`>=15.16.0 <16`) |

Remote and bundled SVGs were verified on iOS and Android with React Native `0.81.0` and `react-native-svg` `15.16.2`.

## Installation

```bash
npm install react-native-svg-flex react-native-svg@^15.16.0
```

For a bare iOS app, install CocoaPods dependencies with `npx pod-install` and rebuild. For Expo, use `npx expo install react-native-svg` and check that the SDK's selected version meets the peer requirements above.

## Quick start

Save this SVG as `assets/icon.svg` next to `App.tsx`.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="9"/>
</svg>
```

Render a remote and a bundled SVG side by side.

```tsx
import { View } from 'react-native';
import SvgImage from 'react-native-svg-flex';

export default function App() {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <SvgImage
        source="https://unpkg.com/lucide-static@0.468.0/icons/star.svg"
        width={48}
        height={48}
        fillColor="#6941C6"
        forceColor
        onError={error => console.warn(error.message)}
      />
      <SvgImage
        source={require('./assets/icon.svg')}
        width={64}
        height={40}
        fillColor="#08786B"
      />
    </View>
  );
}
```

The star uses strokes, so the example sets `forceColor` to tint its outline. Keep `svg` in Metro's `assetExts` to load bundled files with `require()`.

## Source options

| Source | Example |
| --- | --- |
| HTTPS URL or readable file URI | `source="https://example.com/icon.svg"` |
| URI with headers | `source={{ uri, headers: { Authorization: 'Bearer ' + token } }}` |
| Bundled SVG asset | `source={require('./assets/icon.svg')}` |
| Raw XML | `source={{ xml: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>' }}` |
| SVG component | `source={HomeIcon}` |

For an SVG component, write it with `react-native-svg` or configure `react-native-svg-transformer` for your app and import the file as a component. [Transformer setup for React Native and Expo](https://github.com/kristerkari/react-native-svg-transformer#installation-and-configuration)

```tsx
import SvgImage from 'react-native-svg-flex';
import HomeIcon from './assets/home.svg';

<SvgImage source={HomeIcon} width={32} height={32} fillColor="#08786B" />;
```

Compiled components need to forward SVG root props and use inherited fill or `currentColor` on paths you want to recolor. For transformer imports, `replaceAttrValues` can convert selected hardcoded fills to `currentColor`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `source` | `SvgImageSource` | Required | URI string, URI with optional headers, bundled asset ID, `{ xml }`, or an SVG component. |
| `width` | `number \| string` | `24` | SVG viewport width. Numbers are device-independent units. Percentage strings such as `'50%'` are supported. |
| `height` | `number \| string` | `24` | SVG viewport height. Accepts the same values as `width`. |
| `fillColor` | `string` | `color` | Tints default and explicit fills in files and XML. Passed to SVG components as `fill`. |
| `color` | `string` | SVG default | Sets `currentColor` and supplies the fill tint when `fillColor` is omitted. |
| `forceColor` | `boolean` | `false` | Also tints explicit strokes in files and XML, using `color` or falling back to `fillColor`. |
| `fallback` | `ReactNode` | Spinner while loading | Renders during loading and after an error. The default error state is empty. |
| `onLoad` | `() => void` | — | Called after a URI or bundled asset loads and parses. |
| `onError` | `(error: Error) => void` | — | Called when loading or parsing fails. |
| `cache` | `boolean` | `true` | Reuses XML from URI and asset sources in memory. |

The component forwards `react-native-svg` root props such as `viewBox`, `preserveAspectRatio`, and `accessibilityLabel`. An explicit `fill` prop overrides the root fill. TypeScript consumers can import `SvgImageProps`, `SvgImageSource`, and `SvgComponent`. Call the named export `clearSvgCache()` to reset the in-memory cache.

### Sizing and tinting

- Give your SVG a `viewBox` so its artwork scales with the viewport. Use `preserveAspectRatio` to control how it fits into the requested dimensions.
- Tinting applies to presentation attributes and inline styles. It preserves `none`, `transparent`, and paint references such as `url(#gradient)`. Files that rely on CSS selectors or stylesheets need their paint values expressed as attributes or inline styles to use the tint.
- Use a React Native element such as `<Text>Could not load icon</Text>` for a custom error fallback, or pass `fallback={null}` to hide the loading indicator.

## Local development

The repository's React Native development dependency requires Node.js `20.19.4` or later.

```bash
npm install
npm run typecheck
npm run build
npm pack --dry-run
```

## License

MIT
