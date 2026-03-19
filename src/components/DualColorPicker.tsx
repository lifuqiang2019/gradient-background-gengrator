'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  generateGradientColors,
  recommendColorScheme,
  generateColorScheme,
  colorSchemes,
  ColorScheme,
  isValidHexColor,
  getRandomColor,
  hexToHsl,
  hslToHex
} from '@/lib/colorUtils';
import { 
  Shuffle, 
  Sparkles, 
  Palette, 
  Wand2, 
  ChevronDown, 
  Check,
  Lightbulb,
  RefreshCw
} from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

interface DualColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  className?: string;
}

export function DualColorPicker({ colors, onColorsChange, className }: DualColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState(colors[1] || '#FF5828');
  const [showSchemeMenu, setShowSchemeMenu] = useState(false);
  const [recommendedScheme, setRecommendedScheme] = useState<{
    scheme: ColorScheme;
    colors: string[];
    reason: string;
  } | null>(null);
  const [selectedScheme, setSelectedScheme] = useState<ColorScheme>('analogous');
  const [saturation, setSaturation] = useState(80);
  const [lightness, setLightness] = useState(50);
  
  // 使用 ref 来防止循环更新
  const isUpdatingRef = useRef(false);
  const prevColorsRef = useRef(colors);

  // 当外部 colors 变化时更新内部状态（仅在初始化或外部强制改变时）
  useEffect(() => {
    // 检查 colors 是否真的改变了
    const colorsChanged = JSON.stringify(colors) !== JSON.stringify(prevColorsRef.current);
    if (colorsChanged && colors.length >= 2 && !isUpdatingRef.current) {
      setPrimaryColor(colors[0]);
      setSecondaryColor(colors[1]);
      prevColorsRef.current = colors;
    }
  }, [colors]);

  // 生成最终的颜色数组 - 只在用户交互时调用，不自动触发
  const generateFinalColors = useCallback(() => {
    if (isUpdatingRef.current) return;
    
    isUpdatingRef.current = true;
    
    if (mode === 'free') {
      // 自由选择模式：基于两种颜色生成渐变
      const gradientColors = generateGradientColors(primaryColor, secondaryColor, 4);
      prevColorsRef.current = gradientColors;
      onColorsChange(gradientColors);
    } else {
      // 推荐选择模式
      if (recommendedScheme) {
        prevColorsRef.current = recommendedScheme.colors;
        onColorsChange(recommendedScheme.colors);
      }
    }
    
    // 延迟重置标志
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 0);
  }, [mode, primaryColor, secondaryColor, recommendedScheme, onColorsChange]);

  // 获取推荐方案
  const updateRecommendation = useCallback(() => {
    const recommendation = recommendColorScheme(primaryColor);
    setRecommendedScheme(recommendation);
    setSelectedScheme(recommendation.scheme);
  }, [primaryColor]);

  // 切换到推荐模式时更新推荐
  useEffect(() => {
    if (mode === 'recommend') {
      updateRecommendation();
    }
  }, [mode, updateRecommendation]);

  // 处理主色变化
  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);
    const hsl = hexToHsl(color);
    setSaturation(hsl.s);
    setLightness(hsl.l);
  };

  // 处理次色变化
  const handleSecondaryColorChange = (color: string) => {
    setSecondaryColor(color);
  };

  // 随机颜色
  const handleRandomColors = () => {
    const newPrimary = getRandomColor();
    const newSecondary = getRandomColor();
    setPrimaryColor(newPrimary);
    setSecondaryColor(newSecondary);
    const hsl = hexToHsl(newPrimary);
    setSaturation(hsl.s);
    setLightness(hsl.l);
  };

  // 应用特定方案
  const applyScheme = (scheme: ColorScheme) => {
    const schemeColors = generateColorScheme(primaryColor, scheme);
    setSelectedScheme(scheme);
    setRecommendedScheme({
      scheme,
      colors: schemeColors,
      reason: colorSchemes.find(s => s.type === scheme)?.description || ''
    });
    setShowSchemeMenu(false);
  };

  // 调整饱和度
  const handleSaturationChange = (value: number) => {
    setSaturation(value);
    const hsl = hexToHsl(primaryColor);
    const newColor = hslToHex({ ...hsl, s: value });
    setPrimaryColor(newColor);
  };

  // 调整亮度
  const handleLightnessChange = (value: number) => {
    setLightness(value);
    const hsl = hexToHsl(primaryColor);
    const newColor = hslToHex({ ...hsl, l: value });
    setPrimaryColor(newColor);
  };

  // 应用颜色变化到父组件
  const handleApplyColors = () => {
    generateFinalColors();
  };

  // 计算当前显示的颜色
  const displayColors = mode === 'free' 
    ? generateGradientColors(primaryColor, secondaryColor, 4)
    : (recommendedScheme?.colors || [primaryColor]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* 模式切换 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Color Selection</h2>
        </div>
        <div className="flex bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode('free')}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
              mode === 'free' 
                ? "bg-background text-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              Free
            </span>
          </button>
          <button
            onClick={() => setMode('recommend')}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
              mode === 'recommend' 
                ? "bg-background text-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Recommend
            </span>
          </button>
        </div>
      </div>

      {/* 色轮区域 */}
      <div className="flex flex-col sm:flex-row gap-6 items-center justify-center">
        {/* 主色色轮 */}
        <div className="flex flex-col items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">Primary Color</span>
          <ColorWheel
            color={primaryColor}
            onChange={handlePrimaryColorChange}
            size={160}
          />
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg border-2 border-border shadow-sm"
              style={{ backgroundColor: primaryColor }}
            />
            <Input
              type="text"
              value={primaryColor.toUpperCase()}
              onChange={(e) => {
                const value = e.target.value;
                if (isValidHexColor(value)) {
                  handlePrimaryColorChange(value);
                }
              }}
              className="w-24 font-mono text-sm"
            />
          </div>
        </div>

        {/* 连接指示器 */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <div 
              className="w-12 h-1 rounded-full"
              style={{ 
                background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` 
              }}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRandomColors}
            className="text-muted-foreground hover:text-foreground"
          >
            <Shuffle className="w-4 h-4 mr-1" />
            Random
          </Button>
        </div>

        {/* 次色色轮 - 仅在自由选择模式显示 */}
        <div className="flex flex-col items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            {mode === 'free' ? 'Secondary Color' : 'Recommended'}
          </span>
          {mode === 'free' ? (
            <>
              <ColorWheel
                color={secondaryColor}
                onChange={handleSecondaryColorChange}
                size={160}
              />
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-lg border-2 border-border shadow-sm"
                  style={{ backgroundColor: secondaryColor }}
                />
                <Input
                  type="text"
                  value={secondaryColor.toUpperCase()}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (isValidHexColor(value)) {
                      handleSecondaryColorChange(value);
                    }
                  }}
                  className="w-24 font-mono text-sm"
                />
              </div>
            </>
          ) : (
            <div className="w-[160px] h-[160px] rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/30">
              {recommendedScheme ? (
                <div className="text-center p-4">
                  <Sparkles className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    {colorSchemes.find(s => s.type === recommendedScheme.scheme)?.name}
                  </p>
                </div>
              ) : (
                <Wand2 className="w-8 h-8 text-muted-foreground/50" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* 饱和度/亮度调节 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Saturation</span>
          <span className="text-xs text-muted-foreground font-mono">{saturation}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={saturation}
          onChange={(e) => handleSaturationChange(Number(e.target.value))}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
        />
        
        <div className="flex items-center justify-between mt-3">
          <span className="text-sm font-medium">Lightness</span>
          <span className="text-xs text-muted-foreground font-mono">{lightness}%</span>
        </div>
        <input
          type="range"
          min="10"
          max="90"
          value={lightness}
          onChange={(e) => handleLightnessChange(Number(e.target.value))}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
        />
      </div>

      {/* 推荐模式下的方案选择 */}
      {mode === 'recommend' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-chart-2" />
              <span className="text-sm font-medium">Color Scheme</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={updateRecommendation}
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              Refresh
            </Button>
          </div>

          {recommendedScheme && (
            <div className="bg-muted/50 rounded-lg p-3 text-sm">
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">
                  {colorSchemes.find(s => s.type === recommendedScheme.scheme)?.name}
                </span>
                ：{recommendedScheme.reason}
              </p>
            </div>
          )}

          {/* 方案选择下拉菜单 */}
          <div className="relative">
            <button
              onClick={() => setShowSchemeMenu(!showSchemeMenu)}
              className="w-full flex items-center justify-between p-3 bg-card border border-border rounded-lg hover:border-primary transition-colors"
            >
              <span className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full"
                  style={{ background: primaryColor }}
                />
                <span className="font-medium">
                  {colorSchemes.find(s => s.type === selectedScheme)?.name || 'Select Scheme'}
                </span>
              </span>
              <ChevronDown className={cn("w-4 h-4 transition-transform", showSchemeMenu && "rotate-180")} />
            </button>

            {showSchemeMenu && (
              <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg overflow-hidden">
                {colorSchemes.map((scheme) => (
                  <button
                    key={scheme.type}
                    onClick={() => applyScheme(scheme.type)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 text-left hover:bg-muted transition-colors",
                      selectedScheme === scheme.type && "bg-muted"
                    )}
                  >
                    <div className="flex -space-x-1">
                      {generateColorScheme(primaryColor, scheme.type).slice(0, 3).map((color, i) => (
                        <div
                          key={i}
                          className="w-5 h-5 rounded-full border-2 border-card"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{scheme.name}</p>
                      <p className="text-xs text-muted-foreground">{scheme.description}</p>
                    </div>
                    {selectedScheme === scheme.type && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 当前颜色预览 */}
      <div className="space-y-3">
        <span className="text-sm font-medium">Generated Colors</span>
        <div className="flex gap-2">
          {displayColors.map((color, index) => (
            <div
              key={index}
              className="flex-1 h-12 rounded-lg border-2 border-border shadow-sm transition-transform hover:scale-105"
              style={{ backgroundColor: color }}
              title={color.toUpperCase()}
            />
          ))}
        </div>
      </div>

      {/* 应用按钮 */}
      <Button 
        onClick={handleApplyColors}
        className="w-full"
        size="lg"
      >
        <Sparkles className="w-4 h-4 mr-2" />
        Apply Colors
      </Button>

      {/* 点击外部关闭下拉菜单 */}
      {showSchemeMenu && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowSchemeMenu(false)}
        />
      )}
    </div>
  );
}
