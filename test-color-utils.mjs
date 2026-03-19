/**
 * 色彩工具库测试脚本
 * 用于验证色彩算法和色彩推荐功能
 * 
 * 运行方式: node test-color-utils.mjs
 */

// ==================== 色彩工具函数 ====================

function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

function rgbToHex(rgb) {
  const toHex = (n) => {
    const hex = Math.round(n).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

function rgbToHsl(rgb) {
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

function hslToRgb(hsl) {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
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

function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

function rotateHue(hue, degrees) {
  return (hue + degrees + 360) % 360;
}

// ==================== 色彩方案生成 ====================

function getComplementaryColors(baseColor) {
  const hsl = hexToHsl(baseColor);
  const complementary = {
    ...hsl,
    h: rotateHue(hsl.h, 180)
  };
  return [baseColor, hslToHex(complementary)];
}

function getAnalogousColors(baseColor) {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex({ ...hsl, h: rotateHue(hsl.h, -30) }),
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 30) })
  ];
}

function getTriadicColors(baseColor) {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 120) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 240) })
  ];
}

function getSplitComplementaryColors(baseColor) {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 150) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 210) })
  ];
}

function getTetradicColors(baseColor) {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 90) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 180) }),
    hslToHex({ ...hsl, h: rotateHue(hsl.h, 270) })
  ];
}

function getMonochromaticColors(baseColor) {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex({ ...hsl, l: Math.max(20, hsl.l - 30) }),
    hslToHex({ ...hsl, l: Math.max(40, hsl.l - 15) }),
    baseColor,
    hslToHex({ ...hsl, l: Math.min(80, hsl.l + 15) }),
    hslToHex({ ...hsl, l: Math.min(95, hsl.l + 30) })
  ];
}

function generateGradientColors(color1, color2, steps = 4) {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  const colors = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    
    let h1 = hsl1.h;
    let h2 = hsl2.h;
    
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

function recommendColorScheme(baseColor) {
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
  
  return {
    scheme: 'analogous',
    colors: getAnalogousColors(baseColor),
    reason: '类似色方案创造和谐统一的视觉效果，适合大多数场景'
  };
}

// ==================== 测试函数 ====================

function runTests() {
  console.log('🎨 色彩工具库测试开始\n');
  console.log('=' .repeat(50));
  
  let passed = 0;
  let failed = 0;
  
  function test(name, fn) {
    try {
      fn();
      console.log(`✅ ${name}`);
      passed++;
    } catch (error) {
      console.log(`❌ ${name}`);
      console.log(`   错误: ${error.message}`);
      failed++;
    }
  }
  
  function assertEqual(actual, expected, msg) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${msg || '断言失败'}: 期望 ${JSON.stringify(expected)}, 实际 ${JSON.stringify(actual)}`);
    }
  }
  
  // 基础转换测试
  console.log('\n📌 基础色彩转换测试');
  console.log('-'.repeat(50));
  
  test('hexToRgb 转换红色', () => {
    assertEqual(hexToRgb('#FF0000'), { r: 255, g: 0, b: 0 });
  });
  
  test('hexToRgb 转换绿色', () => {
    assertEqual(hexToRgb('#00FF00'), { r: 0, g: 255, b: 0 });
  });
  
  test('hexToRgb 转换蓝色', () => {
    assertEqual(hexToRgb('#0000FF'), { r: 0, g: 0, b: 255 });
  });
  
  test('rgbToHex 转换回 hex', () => {
    assertEqual(rgbToHex({ r: 255, g: 0, b: 0 }), '#FF0000');
  });
  
  test('hexToHsl 和 hslToHex 互逆', () => {
    const colors = ['#FF0000', '#00FF00', '#0000FF'];
    colors.forEach(color => {
      const hsl = hexToHsl(color);
      const backToHex = hslToHex(hsl);
      if (backToHex !== color) {
        throw new Error(`${color} -> ${JSON.stringify(hsl)} -> ${backToHex}`);
      }
    });
  });
  
  // 色相操作测试
  console.log('\n📌 色相操作测试');
  console.log('-'.repeat(50));
  
  test('rotateHue 180度', () => {
    assertEqual(rotateHue(0, 180), 180);
  });
  
  test('rotateHue 循环', () => {
    assertEqual(rotateHue(350, 30), 20);
  });
  
  // 色彩方案测试
  console.log('\n📌 色彩方案测试');
  console.log('-'.repeat(50));
  
  test('互补色方案 (2色)', () => {
    const colors = getComplementaryColors('#FF0000');
    if (colors.length !== 2) throw new Error(`期望2色，实际${colors.length}色`);
  });
  
  test('类似色方案 (3色)', () => {
    const colors = getAnalogousColors('#FF0000');
    if (colors.length !== 3) throw new Error(`期望3色，实际${colors.length}色`);
    if (colors[1] !== '#FF0000') throw new Error('中间色应为原色');
  });
  
  test('三角色方案 (3色)', () => {
    const colors = getTriadicColors('#FF0000');
    if (colors.length !== 3) throw new Error(`期望3色，实际${colors.length}色`);
  });
  
  test('分裂互补色方案 (3色)', () => {
    const colors = getSplitComplementaryColors('#FF0000');
    if (colors.length !== 3) throw new Error(`期望3色，实际${colors.length}色`);
  });
  
  test('方形色方案 (4色)', () => {
    const colors = getTetradicColors('#FF0000');
    if (colors.length !== 4) throw new Error(`期望4色，实际${colors.length}色`);
  });
  
  test('单色方案 (5色)', () => {
    const colors = getMonochromaticColors('#FF0000');
    if (colors.length !== 5) throw new Error(`期望5色，实际${colors.length}色`);
  });
  
  // 智能推荐测试
  console.log('\n📌 智能推荐算法测试');
  console.log('-'.repeat(50));
  
  test('推荐算法返回有效结果', () => {
    const recommendation = recommendColorScheme('#5135FF');
    if (!recommendation.scheme) throw new Error('缺少 scheme');
    if (!recommendation.colors) throw new Error('缺少 colors');
    if (!recommendation.reason) throw new Error('缺少 reason');
  });
  
  test('低饱和度推荐单色', () => {
    const recommendation = recommendColorScheme('#808080');
    if (recommendation.scheme !== 'monochromatic') {
      throw new Error(`期望 monochromatic，实际 ${recommendation.scheme}`);
    }
  });
  
  test('极暗颜色推荐互补色', () => {
    const recommendation = recommendColorScheme('#0A0A0A');
    if (recommendation.scheme !== 'complementary') {
      throw new Error(`期望 complementary，实际 ${recommendation.scheme}`);
    }
  });
  
  test('极亮颜色推荐互补色', () => {
    const recommendation = recommendColorScheme('#F5F5F5');
    if (recommendation.scheme !== 'complementary') {
      throw new Error(`期望 complementary，实际 ${recommendation.scheme}`);
    }
  });
  
  // 渐变生成测试
  console.log('\n📌 渐变生成测试');
  console.log('-'.repeat(50));
  
  test('生成4色渐变', () => {
    const colors = generateGradientColors('#FF0000', '#0000FF', 4);
    if (colors.length !== 4) throw new Error(`期望4色，实际${colors.length}色`);
    if (colors[0] !== '#FF0000') throw new Error('第一色应为红色');
    if (colors[3] !== '#0000FF') throw new Error('最后一色应为蓝色');
  });
  
  test('渐变包含起始和结束色', () => {
    const colors = generateGradientColors('#00FF00', '#FF00FF', 3);
    if (colors[0] !== '#00FF00') throw new Error('起始色错误');
    if (colors[2] !== '#FF00FF') throw new Error('结束色错误');
  });
  
  // 打印测试结果
  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 测试结果: ${passed} 通过, ${failed} 失败`);
  
  if (failed === 0) {
    console.log('\n🎉 所有测试通过！');
  } else {
    console.log(`\n⚠️ 有 ${failed} 个测试失败`);
    process.exit(1);
  }
}

// 演示功能
function demo() {
  console.log('\n' + '='.repeat(50));
  console.log('🎨 色彩方案演示');
  console.log('='.repeat(50));
  
  const testColor = '#5135FF';
  console.log(`\n基准颜色: ${testColor}`);
  
  console.log('\n📌 各种色彩方案:');
  console.log(`互补色:        ${getComplementaryColors(testColor).join(' -> ')}`);
  console.log(`类似色:        ${getAnalogousColors(testColor).join(' -> ')}`);
  console.log(`三角色:        ${getTriadicColors(testColor).join(' -> ')}`);
  console.log(`分裂互补色:    ${getSplitComplementaryColors(testColor).join(' -> ')}`);
  console.log(`方形色:        ${getTetradicColors(testColor).join(' -> ')}`);
  console.log(`单色:          ${getMonochromaticColors(testColor).join(' -> ')}`);
  
  console.log('\n📌 渐变生成演示:');
  const gradient = generateGradientColors('#FF5828', '#5135FF', 5);
  console.log(`从 #FF5828 到 #5135FF 的5色渐变:`);
  gradient.forEach((color, i) => {
    console.log(`  ${i + 1}. ${color}`);
  });
  
  console.log('\n📌 智能推荐演示:');
  const testColors = ['#FF0000', '#808080', '#0A0A0A', '#F5F5F5'];
  testColors.forEach(color => {
    const rec = recommendColorScheme(color);
    console.log(`\n  颜色 ${color}:`);
    console.log(`    推荐方案: ${rec.scheme}`);
    console.log(`    原因: ${rec.reason}`);
    console.log(`    生成颜色: ${rec.colors.join(', ')}`);
  });
}

// 运行测试和演示
runTests();
demo();

console.log('\n' + '='.repeat(50));
console.log('✨ 测试完成！');
console.log('='.repeat(50));
