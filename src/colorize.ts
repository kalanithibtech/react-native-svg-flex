import type { XmlAST } from 'react-native-svg';

const PRESERVED_PAINT = /^(?:(?:none|transparent|context-fill|context-stroke)$|url\()/i;

function replacePaint(value: string | undefined, color: string | undefined): string | undefined {
  if (value === undefined || color === undefined) return value;
  const paint = String(value).trim();
  return PRESERVED_PAINT.test(paint) ? value : color;
}

export function colorizeSvg(root: XmlAST, fill?: string, stroke?: string): XmlAST {
  if (fill === undefined && stroke === undefined) return root;

  function recolor(node: XmlAST): void {
    const { props } = node;
    if (typeof props.fill === 'string') props.fill = replacePaint(props.fill, fill);
    if (typeof props.stroke === 'string') props.stroke = replacePaint(props.stroke, stroke);
    if (props.style && typeof props.style === 'object') {
      const { style } = props;
      if (style.fill !== undefined) style.fill = replacePaint(style.fill, fill) ?? style.fill;
      if (style.stroke !== undefined) style.stroke = replacePaint(style.stroke, stroke) ?? style.stroke;
    }
    for (const child of node.children) {
      if (typeof child !== 'string') recolor(child);
    }
  }

  if (fill !== undefined && root.props.fill === undefined) root.props.fill = fill;
  recolor(root);
  return root;
}
