'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  hexToHsl,
  hslToHex,
  getAllColorRecommendations,
  getBestColorRecommendation,
  type ColorRecommendation
} from '@/lib/colorHarmony';
import { Palette, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ColorWheelPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

type SelectionMode = 'free' | 'recommended';

export default function ColorWheelPicker({ colors, onChange }: ColorWheelPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedColorIndex, setSelectedColorIndex] = useState<number>(0);
  const [baseColor, setBaseColor] = useState<string>(colors[0] || '#FF0000');
  const [tempColor, setTempColor] = useState<string>(colors[0] || '#FF0000');
  const [recommendations, setRecommendations] = useState<ColorRecommendation[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState<ColorRecommendation | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDragging = useRef(false);

  useEffect(() => {
    if (mode === 'recommended' && baseColor) {
      const recs = getAllColorRecommendations(baseColor);
      setRecommendations(recs);
      const bestRec = getBestColorRecommendation(baseColor);
      setSelectedRecommendation(bestRec);
    }
  }, [baseColor, mode]);

  useEffect(() => {
    if (mode === 'free' && colors.length > 0 && selectedColorIndex < colors.length) {
      setTempColor(colors[selectedColorIndex]);
      setBaseColor(colors[selectedColorIndex]);
    }
  }, [colors, selectedColorIndex, mode]);

  useEffect(() => {
    drawColorWheel();
  }, [canvasRef.current]);

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;

    ctx.clearRect(0, 0, width, height);

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 0.5) * Math.PI / 180;
      const endAngle = (angle + 0.5) * Math.PI / 180;

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, 'white');
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }, []);

  const getColorFromPosition = (x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '#FF0000';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 2 - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    let distance = Math.sqrt(dx * dx + dy * dy);
    distance = Math.min(distance, radius);

    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    angle = (angle + 360) % 360;

    const saturation = (distance / radius) * 100;
    const lightness = 50;

    return hslToHex({ h: angle, s: saturation, l: lightness });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    handleCanvasInteraction(e);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging.current) {
      handleCanvasInteraction(e);
    }
  };

  const handleCanvasMouseUp = () => {
    isDragging.current = false;
  };

  const handleCanvasMouseLeave = () => {
    isDragging.current = false;
  };

  const handleCanvasInteraction = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const color = getColorFromPosition(x, y);
    setTempColor(color);
    setBaseColor(color);

    if (mode === 'free') {
      const newColors = [...colors];
      newColors[selectedColorIndex] = color;
      onChange(newColors);
    }
  };

  const handleColorInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setTempColor(color);
    setBaseColor(color);

    if (mode === 'free') {
      const newColors = [...colors];
      newColors[selectedColorIndex] = color;
      onChange(newColors);
    }
  };

  const handleSelectColor = (index: number) => {
    setSelectedColorIndex(index);
    setTempColor(colors[index]);
    setBaseColor(colors[index]);
  };

  const handleAddColor = () => {
    if (colors.length < 8) {
      const newColors = [...colors, '#000000'];
      onChange(newColors);
      setSelectedColorIndex(newColors.length - 1);
      setTempColor('#000000');
      setBaseColor('#000000');
    }
  };

  const handleRemoveColor = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (colors.length > 2) {
      const newColors = colors.filter((_, i) => i !== index);
      onChange(newColors);
      if (selectedColorIndex >= index && selectedColorIndex > 0) {
        setSelectedColorIndex(selectedColorIndex - 1);
      }
    }
  };

  const applyRecommendation = (rec: ColorRecommendation) => {
    setSelectedRecommendation(rec);
    onChange(rec.colors.slice(0, Math.min(rec.colors.length, 8)));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">色彩选择</h2>
        </div>
        <div className="flex bg-muted rounded-lg p-1">
          <Button
            variant={mode === 'free' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('free')}
            className="rounded-md text-xs"
          >
            自由选择
          </Button>
          <Button
            variant={mode === 'recommended' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('recommended')}
            className="rounded-md text-xs"
          >
            <Sparkles className="w-4 h-4 mr-1" />
            推荐模式
          </Button>
        </div>
      </div>

      <div className="flex flex-col items-center space-y-4">
        <canvas
          ref={canvasRef}
          width={250}
          height={250}
          className="w-full max-w-[250px] rounded-full cursor-pointer border-2 border-primary/20 hover:border-primary/50 transition-colors"
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseLeave}
        />

        <div className="flex items-center gap-4 w-full">
          <div
            className="w-16 h-16 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: tempColor }}
          />
          <div className="flex-1">
            <Input
              type="color"
              value={tempColor}
              onChange={handleColorInputChange}
              className="w-full h-12 cursor-pointer"
            />
          </div>
          <Input
            type="text"
            value={tempColor.toUpperCase()}
            onChange={handleColorInputChange}
            className="font-mono text-sm w-28"
          />
        </div>
      </div>

      {mode === 'free' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">已选择颜色 ({colors.length}/8)</span>
          {colors.length < 8 && (
            <Button onClick={handleAddColor} size="sm" variant="ghost">
              + 添加颜色
            </Button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {colors.map((color, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-lg border-2 transition-all hover:scale-105 cursor-pointer"
              onClick={() => handleSelectColor(index)}
            >
              <div
                className={cn(
                  "w-full h-full rounded-lg",
                  selectedColorIndex === index ? "ring-2 ring-primary ring-offset-2" : ""
                )}
                style={{ backgroundColor: color, border: selectedColorIndex === index ? "2px solid hsl(var(--primary))" : "2px solid hsl(var(--border))" }}
              />
              {colors.length > 2 && (
                <button
                  onClick={(e) => handleRemoveColor(index, e)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-destructive text-destructive-foreground rounded-full text-xs flex items-center justify-center hover:bg-destructive/90 z-10"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        </div>
      )}

      {mode === 'recommended' && (
        <div className="space-y-4">
          <div className="text-sm font-medium text-muted-foreground">色彩和谐推荐</div>
          <div className="grid grid-cols-1 gap-3">
            {recommendations.map((rec) => (
              <button
                key={rec.type}
                onClick={() => applyRecommendation(rec)}
                className={cn(
                "p-3 rounded-lg border-2 transition-all hover:shadow-md",
                selectedRecommendation?.type === rec.type
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/30"
              )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{rec.label}</span>
                </div>
                <div className="flex gap-1">
                  {rec.colors.map((color, i) => (
                    <div
                      key={i}
                      className="flex-1 h-8 rounded-md"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
