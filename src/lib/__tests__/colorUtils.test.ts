/**
 * 色彩工具库测试文件
 * 测试所有色彩转换和色彩理论算法
 */

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  rotateHue,
  hueDistance,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  generateColorScheme,
  recommendColorScheme,
  generateGradientColors,
  getContrastRatio,
  getContrastText,
  isValidHexColor,
  getColorWheelPosition,
  getHueFromPosition,
  colorSchemes
} from '../colorUtils';

// ==================== 基础转换测试 ====================

describe('Color Conversion', () => {
  test('hexToRgb converts hex to RGB correctly', () => {
    expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
    expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
    expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
  });

  test('rgbToHex converts RGB to hex correctly', () => {
    expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
    expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
    expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
    expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#FFFFFF');
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
  });

  test('rgbToHsl converts RGB to HSL correctly', () => {
    const redHsl = rgbToHsl({ r: 255, g: 0, b: 0 });
    expect(redHsl.h).toBe(0);
    expect(redHsl.s).toBe(100);
    expect(redHsl.l).toBe(50);

    const greenHsl = rgbToHsl({ r: 0, g: 255, b: 0 });
    expect(greenHsl.h).toBe(120);
    expect(greenHsl.s).toBe(100);
    expect(greenHsl.l).toBe(50);

    const blueHsl = rgbToHsl({ r: 0, g: 0, b: 255 });
    expect(blueHsl.h).toBe(240);
    expect(blueHsl.s).toBe(100);
    expect(blueHsl.l).toBe(50);
  });

  test('hslToRgb converts HSL to RGB correctly', () => {
    expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
    expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    expect(hslToRgb({ h: 240, s: 100, l: 50 })).toEqual({ r: 0, g: 0, b: 255 });
  });

  test('hexToHsl and hslToHex are inverse operations', () => {
    const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
    testColors.forEach(color => {
      const hsl = hexToHsl(color);
      const backToHex = hslToHex(hsl);
      expect(backToHex).toBe(color);
    });
  });
});

// ==================== 色相操作测试 ====================

describe('Hue Operations', () => {
  test('rotateHue rotates hue correctly', () => {
    expect(rotateHue(0, 180)).toBe(180);
    expect(rotateHue(180, 180)).toBe(0);
    expect(rotateHue(300, 90)).toBe(30);
    expect(rotateHue(30, -60)).toBe(330);
    expect(rotateHue(0, 360)).toBe(0);
  });

  test('hueDistance calculates shortest distance', () => {
    expect(hueDistance(0, 180)).toBe(180);
    expect(hueDistance(0, 90)).toBe(90);
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(10, 350)).toBe(20);
    expect(hueDistance(0, 0)).toBe(0);
  });
});

// ==================== 色彩方案测试 ====================

describe('Color Schemes', () => {
  test('getComplementaryColors returns 2 colors 180 degrees apart', () => {
    const colors = getComplementaryColors('#FF0000');
    expect(colors).toHaveLength(2);
    expect(colors[0]).toBe('#FF0000');
    
    const hsl0 = hexToHsl(colors[0]);
    const hsl1 = hexToHsl(colors[1]);
    const distance = Math.abs(hsl1.h - hsl0.h);
    expect(distance === 180 || distance === 180 - 360).toBe(true);
  });

  test('getAnalogousColors returns 3 colors within 60 degrees', () => {
    const colors = getAnalogousColors('#FF0000');
    expect(colors).toHaveLength(3);
    expect(colors[1]).toBe('#FF0000'); // Middle color is the base
    
    const hsls = colors.map(hexToHsl);
    expect(hueDistance(hsls[0].h, hsls[1].h)).toBeLessThanOrEqual(30);
    expect(hueDistance(hsls[1].h, hsls[2].h)).toBeLessThanOrEqual(30);
  });

  test('getTriadicColors returns 3 colors 120 degrees apart', () => {
    const colors = getTriadicColors('#FF0000');
    expect(colors).toHaveLength(3);
    expect(colors[0]).toBe('#FF0000');
    
    const hsls = colors.map(hexToHsl);
    expect(hueDistance(hsls[0].h, hsls[1].h)).toBe(120);
    expect(hueDistance(hsls[1].h, hsls[2].h)).toBe(120);
  });

  test('getSplitComplementaryColors returns 3 colors', () => {
    const colors = getSplitComplementaryColors('#FF0000');
    expect(colors).toHaveLength(3);
    expect(colors[0]).toBe('#FF0000');
  });

  test('getTetradicColors returns 4 colors 90 degrees apart', () => {
    const colors = getTetradicColors('#FF0000');
    expect(colors).toHaveLength(4);
    expect(colors[0]).toBe('#FF0000');
    
    const hsls = colors.map(hexToHsl);
    for (let i = 0; i < hsls.length - 1; i++) {
      expect(hueDistance(hsls[i].h, hsls[i + 1].h)).toBe(90);
    }
  });

  test('getMonochromaticColors returns 5 colors with same hue', () => {
    const colors = getMonochromaticColors('#FF0000');
    expect(colors).toHaveLength(5);
    expect(colors[2]).toBe('#FF0000'); // Middle color is the base
    
    const hsls = colors.map(hexToHsl);
    const baseHue = hsls[2].h;
    hsls.forEach(hsl => {
      expect(hsl.h).toBe(baseHue);
    });
  });

  test('generateColorScheme returns correct scheme for each type', () => {
    const baseColor = '#5135FF';
    
    expect(generateColorScheme(baseColor, 'complementary')).toHaveLength(2);
    expect(generateColorScheme(baseColor, 'analogous')).toHaveLength(3);
    expect(generateColorScheme(baseColor, 'triadic')).toHaveLength(3);
    expect(generateColorScheme(baseColor, 'splitComplementary')).toHaveLength(3);
    expect(generateColorScheme(baseColor, 'tetradic')).toHaveLength(4);
    expect(generateColorScheme(baseColor, 'monochromatic')).toHaveLength(5);
  });
});

// ==================== 智能推荐测试 ====================

describe('Smart Recommendations', () => {
  test('recommendColorScheme returns valid recommendation', () => {
    const recommendation = recommendColorScheme('#FF0000');
    expect(recommendation).toHaveProperty('scheme');
    expect(recommendation).toHaveProperty('colors');
    expect(recommendation).toHaveProperty('reason');
    expect(recommendation.colors.length).toBeGreaterThan(0);
    expect(colorSchemes.some(s => s.type === recommendation.scheme)).toBe(true);
  });

  test('low saturation colors get monochromatic recommendation', () => {
    const recommendation = recommendColorScheme('#808080'); // Gray
    expect(recommendation.scheme).toBe('monochromatic');
  });

  test('very dark colors get complementary recommendation', () => {
    const recommendation = recommendColorScheme('#0A0A0A');
    expect(recommendation.scheme).toBe('complementary');
  });

  test('very light colors get complementary recommendation', () => {
    const recommendation = recommendColorScheme('#F5F5F5');
    expect(recommendation.scheme).toBe('complementary');
  });
});

// ==================== 渐变生成测试 ====================

describe('Gradient Generation', () => {
  test('generateGradientColors returns correct number of colors', () => {
    const colors = generateGradientColors('#FF0000', '#0000FF', 4);
    expect(colors).toHaveLength(4);
  });

  test('generateGradientColors includes start and end colors', () => {
    const colors = generateGradientColors('#FF0000', '#0000FF', 4);
    expect(colors[0]).toBe('#FF0000');
    expect(colors[colors.length - 1]).toBe('#0000FF');
  });

  test('generateGradientColors creates smooth transition', () => {
    const colors = generateGradientColors('#FF0000', '#0000FF', 3);
    expect(colors).toHaveLength(3);
    // Middle color should be a mix (purple-ish)
    const middleHsl = hexToHsl(colors[1]);
    expect(middleHsl.h).toBeGreaterThan(240);
    expect(middleHsl.h).toBeLessThan(300);
  });
});

// ==================== 对比度测试 ====================

describe('Contrast Calculations', () => {
  test('getContrastRatio returns value for contrasting colors', () => {
    const ratio = getContrastRatio('#FFFFFF', '#000000');
    expect(ratio).toBeGreaterThan(20); // White on black has very high contrast
  });

  test('getContrastRatio returns lower value for similar colors', () => {
    const ratio = getContrastRatio('#808080', '#7F7F7F');
    expect(ratio).toBeLessThan(2);
  });

  test('getContrastText returns white for dark backgrounds', () => {
    expect(getContrastText('#000000')).toBe('#FFFFFF');
    expect(getContrastText('#333333')).toBe('#FFFFFF');
  });

  test('getContrastText returns black for light backgrounds', () => {
    expect(getContrastText('#FFFFFF')).toBe('#000000');
    expect(getContrastText('#CCCCCC')).toBe('#000000');
  });
});

// ==================== 工具函数测试 ====================

describe('Utility Functions', () => {
  test('isValidHexColor validates correct hex colors', () => {
    expect(isValidHexColor('#FF0000')).toBe(true);
    expect(isValidHexColor('#ff0000')).toBe(true);
    expect(isValidHexColor('#F00')).toBe(true);
    expect(isValidHexColor('#123ABC')).toBe(true);
  });

  test('isValidHexColor rejects invalid hex colors', () => {
    expect(isValidHexColor('FF0000')).toBe(false);
    expect(isValidHexColor('#GG0000')).toBe(false);
    expect(isValidHexColor('#FF00')).toBe(false);
    expect(isValidHexColor('#FF00000')).toBe(false);
    expect(isValidHexColor('')).toBe(false);
  });

  test('getColorWheelPosition returns valid coordinates', () => {
    const pos = getColorWheelPosition(0, 100, 100);
    expect(pos.x).toBeCloseTo(0, 0);
    expect(pos.y).toBeCloseTo(-100, 0);
  });

  test('getHueFromPosition calculates correct hue', () => {
    const centerX = 100;
    const centerY = 100;
    
    // Top (0 degrees in our system, but 90 in standard)
    expect(getHueFromPosition(100, 0, centerX, centerY)).toBe(0);
    
    // Right (90 degrees)
    expect(getHueFromPosition(200, 100, centerX, centerY)).toBe(90);
    
    // Bottom (180 degrees)
    expect(getHueFromPosition(100, 200, centerX, centerY)).toBe(180);
    
    // Left (270 degrees)
    expect(getHueFromPosition(0, 100, centerX, centerY)).toBe(270);
  });
});

// ==================== 色彩方案配置测试 ====================

describe('Color Schemes Configuration', () => {
  test('colorSchemes has all required schemes', () => {
    const requiredSchemes = ['complementary', 'analogous', 'triadic', 'splitComplementary', 'tetradic', 'monochromatic'];
    requiredSchemes.forEach(scheme => {
      expect(colorSchemes.some(s => s.type === scheme)).toBe(true);
    });
  });

  test('each scheme has name and description', () => {
    colorSchemes.forEach(scheme => {
      expect(scheme.name).toBeTruthy();
      expect(scheme.description).toBeTruthy();
      expect(scheme.type).toBeTruthy();
    });
  });
});

// ==================== 边界情况测试 ====================

describe('Edge Cases', () => {
  test('handles pure black', () => {
    const hsl = hexToHsl('#000000');
    expect(hsl.l).toBe(0);
    const backToHex = hslToHex(hsl);
    expect(backToHex).toBe('#000000');
  });

  test('handles pure white', () => {
    const hsl = hexToHsl('#FFFFFF');
    expect(hsl.l).toBe(100);
    const backToHex = hslToHex(hsl);
    expect(backToHex).toBe('#FFFFFF');
  });

  test('handles hue wrap-around correctly', () => {
    expect(rotateHue(350, 30)).toBe(20);
    expect(rotateHue(10, -30)).toBe(340);
  });

  test('gradient with same start and end color', () => {
    const colors = generateGradientColors('#FF0000', '#FF0000', 3);
    expect(colors.every(c => c === '#FF0000')).toBe(true);
  });
});

// 运行测试的入口
console.log('🎨 Color Utils Test Suite');
console.log('========================');
