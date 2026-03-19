/**
 * 色彩工具库 - 提供色彩转换、色彩理论算法和色彩推荐功能
 */

// HSL 色彩空间接口
export interface HSLColor {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

// RGB 色彩空间接口
export interface RGBColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

// 色彩方案类型
export type ColorScheme = 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic' | 'monochromatic';

/**
 * 将 Hex 颜色转换为 RGB
 */
export function hexToRgb(hex: string): RGBColor {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

/**
 * 将 RGB 颜色转换为 Hex
 */
export function rgbToHex(rgb: RGBColor): string {
  const toHex = (n: number) => {
    const hex = Math.round(n).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * 将 RGB 颜色转换为 HSL
 */
export function rgbToHsl(rgb: RGBColor): HSLColor {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 颜色转换为 RGB
 */
export function hslToRgb(hsl: HSLColor): RGBColor {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * 将 Hex 颜色转换为 HSL
 */
export function hexToHsl(hex: string): HSLColor {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * 将 HSL 颜色转换为 Hex
 */
export function hslToHex(hsl: HSLColor): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * 计算色轮上两点之间的角度差
 */
export function hueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 360 - diff);
}

/**
 * 在色轮上旋转色相
 */
export function rotateHue(hue: number, degrees: number): number {
  return (hue + degrees + 360) % 360;
}

/**
 * 生成互补色方案
 * 色轮上相对的颜色 (180度)
 */
export function getComplementaryColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary: HSLColor = {
    ...hsl,
    h: rotateHue(hsl.h, 180)
  };
  return [baseColor, hslToHex(complementary)];
}

/**
 * 生成类似色方案
 * 色轮上相邻的颜色 (±30度)
 */
export function getAnalogousColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex({ ...hsl, h: rotateHue(hsl.h, -30) }),
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 30) })
  ];
}

/**
 * 生成三角色方案
 * 色轮上等距的三种颜色 (120度间隔)
 */
export function getTriadicColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 120) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 240) })
  ];
}

/**
 * 生成分裂互补色方案
 * 一种颜色与其互补色两侧的颜色 (150度和210度)
 */
export function getSplitComplementaryColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 150) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 210) })
  ];
}

/**
 * 生成方形色方案
 * 色轮上形成正方形的四种颜色 (90度间隔)
 */
export function getTetradicColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 90) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 180) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 270) })
  ];
}

/**
 * 生成单色方案
 * 同一色相的不同饱和度和亮度
 */
export function getMonochromaticColors(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex({ ...hsl, l: Math.max(20, hsl.l - 30) }),
    hslToHex({ ...hsl, l: Math.max(40, hsl.l - 15) }),
    baseColor,
    hslToHex({ ...hsl, l: Math.min(80, hsl.l + 15) }),
    hslToHex({ ...hsl, l: Math.min(95, hsl.l + 30) })
  ];
}

/**
 * 根据方案类型生成色彩组合
 */
export function generateColorScheme(baseColor: string, scheme: ColorScheme): string[] {
  switch (scheme) {
    case 'complementary':
      return getComplementaryColors(baseColor);
    case 'analogous':
      return getAnalogousColors(baseColor);
    case 'triadic':
      return getTriadicColors(baseColor);
    case 'splitComplementary':
      return getSplitComplementaryColors(baseColor);
    case 'tetradic':
      return getTetradicColors(baseColor);
    case 'monochromatic':
      return getMonochromaticColors(baseColor);
    default:
      return [baseColor];
  }
}

/**
 * 获取所有可用的色彩方案
 */
export const colorSchemes: { type: ColorScheme; name: string; description: string }[] = [
  { type: 'complementary', name: '互补色', description: '色轮上相对的颜色，对比强烈' },
  { type: 'analogous', name: '类似色', description: '色轮上相邻的颜色，和谐统一' },
  { type: 'triadic', name: '三角色', description: '色轮上等距的三种颜色，平衡活泼' },
  { type: 'splitComplementary', name: '分裂互补色', description: '一种颜色与其互补色两侧的颜色，对比柔和' },
  { type: 'tetradic', name: '方形色', description: '色轮上形成正方形的四种颜色，丰富多彩' },
  { type: 'monochromatic', name: '单色', description: '同一色相的不同明度，简洁优雅' }
];

/**
 * 计算两种颜色之间的对比度
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  const luminance1 = getRelativeLuminance(rgb1);
  const luminance2 = getRelativeLuminance(rgb2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 计算相对亮度
 */
function getRelativeLuminance(rgb: RGBColor): number {
  const rsRGB = rgb.r / 255;
  const gsRGB = rgb.g / 255;
  const bsRGB = rgb.b / 255;

  const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * 根据背景色获取最佳文字颜色（黑色或白色）
 */
export function getContrastText(backgroundColor: string): string {
  const rgb = hexToRgb(backgroundColor);
  const luminance = getRelativeLuminance(rgb);
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
}

/**
 * 生成色轮上的颜色点
 * 用于在色轮上显示颜色位置
 */
export function getColorWheelPosition(hue: number, saturation: number = 100, radius: number = 100): { x: number; y: number } {
  const angle = (hue - 90) * (Math.PI / 180); // 从12点钟方向开始
  const r = (saturation / 100) * radius;
  return {
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r
  };
}

/**
 * 从色轮位置计算色相
 */
export function getHueFromPosition(x: number, y: number, centerX: number, centerY: number): number {
  const dx = x - centerX;
  const dy = y - centerY;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  angle = (angle + 90 + 360) % 360; // 转换为从12点钟方向开始的色相
  return Math.round(angle);
}

/**
 * 智能推荐最佳色彩方案
 * 基于用户选择的颜色，分析其特性并推荐最佳方案
 */
export function recommendColorScheme(baseColor: string): { scheme: ColorScheme; colors: string[]; reason: string } {
  const hsl = hexToHsl(baseColor);
  
  // 优先级1: 极暗或极亮的颜色推荐互补色方案
  if (hsl.l < 20 || hsl.l > 80) {
    return {
      scheme: 'complementary',
      colors: getComplementaryColors(baseColor),
      reason: '极暗或极亮的颜色使用互补色可以创造强烈的视觉对比'
    };
  }
  
  // 优先级2: 低饱和度颜色推荐单色方案
  if (hsl.s < 20) {
    return {
      scheme: 'monochromatic',
      colors: getMonochromaticColors(baseColor),
      reason: '低饱和度颜色适合使用单色方案，通过明度变化创造层次感'
    };
  }
  
  // 优先级3: 高饱和度、中等亮度的颜色推荐分裂互补色
  if (hsl.s > 80 && hsl.l > 40 && hsl.l < 60) {
    return {
      scheme: 'splitComplementary',
      colors: getSplitComplementaryColors(baseColor),
      reason: '鲜艳的颜色使用分裂互补色可以保持活力的同时增加和谐感'
    };
  }
  
  // 默认推荐类似色方案
  return {
    scheme: 'analogous',
    colors: getAnalogousColors(baseColor),
    reason: '类似色方案创造和谐统一的视觉效果，适合大多数场景'
  };
}

/**
 * 生成渐变色彩组合
 * 基于两种颜色生成平滑过渡的渐变色
 */
export function generateGradientColors(color1: string, color2: string, steps: number = 4): string[] {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  const colors: string[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    
    // 处理色相的环形插值
    let h1 = hsl1.h;
    let h2 = hsl2.h;
    
    // 选择最短的色相路径
    if (Math.abs(h2 - h1) > 180) {
      if (h2 > h1) {
        h1 += 360;
      } else {
        h2 += 360;
      }
    }
    
    const h = Math.round(h1 + (h2 - h1) * t) % 360;
    const s = Math.round(hsl1.s + (hsl2.s - hsl1.s) * t);
    const l = Math.round(hsl1.l + (hsl2.l - hsl1.l) * t);
    
    colors.push(hslToHex({ h, s, l }));
  }
  
  return colors;
}

/**
 * 验证颜色格式是否有效
 */
export function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}

/**
 * 随机生成一个颜色
 */
export function getRandomColor(): string {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 40) + 60; // 60-100% 饱和度
  const l = Math.floor(Math.random() * 40) + 30; // 30-70% 亮度
  return hslToHex({ h, s, l });
}
