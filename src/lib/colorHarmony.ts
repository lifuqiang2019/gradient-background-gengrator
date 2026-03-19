export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorRecommendation {
  type: 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic';
  label: string;
  colors: string[];
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  };
}

export function rgbToHex(rgb: RGB): string {
  const { r, g, b } = rgb;
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

export function rgbToHsl(rgb: RGB): HSL {
  let { r, g, b } = rgb;
  r /= 255;
  g /= 255;
  b /= 255;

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
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(hsl: HSL): RGB {
  let { h, s, l } = hsl;
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= h && h < 360) {
    r = c; g = 0; b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255)
  };
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  const complementaryHsl = {
    ...hsl,
    h: (hsl.h + 180) % 360
  };
  return hslToHex(complementaryHsl);
}

export function getAnalogousColors(hex: string, angle: number = 30): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h - angle + 360) % 360 }),
    hex,
    hslToHex({ ...hsl, h: (hsl.h + angle) % 360 })
  ];
}

export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: (hsl.h + 120) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 240) % 360 })
  ];
}

export function getSplitComplementaryColors(hex: string, angle: number = 30): string[] {
  const hsl = hexToHsl(hex);
  const complementaryH = (hsl.h + 180) % 360;
  return [
    hex,
    hslToHex({ ...hsl, h: (complementaryH - angle + 360) % 360 }),
    hslToHex({ ...hsl, h: (complementaryH + angle) % 360 })
  ];
}

export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ ...hsl, h: (hsl.h + 90) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 180) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 270) % 360 })
  ];
}

export function getAllColorRecommendations(hex: string): ColorRecommendation[] {
  return [
    {
      type: 'complementary',
      label: '互补色',
      colors: [hex, getComplementaryColor(hex)]
    },
    {
      type: 'analogous',
      label: '类似色',
      colors: getAnalogousColors(hex)
    },
    {
      type: 'triadic',
      label: '三角色',
      colors: getTriadicColors(hex)
    },
    {
      type: 'splitComplementary',
      label: '分割互补色',
      colors: getSplitComplementaryColors(hex)
    },
    {
      type: 'tetradic',
      label: '四角色',
      colors: getTetradicColors(hex)
    }
  ];
}

export function getBestColorRecommendation(hex: string): ColorRecommendation {
  const recommendations = getAllColorRecommendations(hex);
  const hsl = hexToHsl(hex);
  
  if (hsl.s < 20) {
    return recommendations.find(r => r.type === 'analogous') || recommendations[0];
  }
  
  if (hsl.l < 20 || hsl.l > 80) {
    return recommendations.find(r => r.type === 'complementary') || recommendations[0];
  }
  
  return recommendations.find(r => r.type === 'triadic') || recommendations[0];
}
