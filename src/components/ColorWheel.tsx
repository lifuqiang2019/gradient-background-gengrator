'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { hexToHsl, hslToHex, getColorWheelPosition, getHueFromPosition } from '@/lib/colorUtils';

interface ColorWheelProps {
  color: string;
  onChange: (color: string) => void;
  size?: number;
  className?: string;
}

export function ColorWheel({ color, onChange, size = 200, className }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // 绘制色轮
  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    // 清除画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色轮
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 90) * (Math.PI / 180);
      const endAngle = (angle + 1 - 90) * (Math.PI / 180);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      // 创建渐变
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.5, `hsl(${angle}, 100%, 50%)`);
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制外圈边框
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [size]);

  // 更新选择器位置
  const updatePositionFromColor = useCallback((colorValue: string) => {
    const hsl = hexToHsl(colorValue);
    const pos = getColorWheelPosition(hsl.h, hsl.s, size / 2 - 10);
    setPosition({
      x: pos.x + size / 2,
      y: pos.y + size / 2
    });
  }, [size]);

  // 初始化
  useEffect(() => {
    drawColorWheel();
    updatePositionFromColor(color);
  }, [drawColorWheel, updatePositionFromColor, color]);

  // 从鼠标位置获取颜色
  const getColorFromPosition = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return color;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const centerX = size / 2;
    const centerY = size / 2;

    // 计算距离中心的距离
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = size / 2 - 10;

    // 限制在圆内
    if (distance > maxRadius) {
      const ratio = maxRadius / distance;
      const clampedX = centerX + dx * ratio;
      const clampedY = centerY + dy * ratio;
      
      const hue = getHueFromPosition(clampedX, clampedY, centerX, centerY);
      const saturation = 100;
      const lightness = 50;
      
      return hslToHex({ h: hue, s: saturation, l: lightness });
    }

    // 计算色相和饱和度
    const hue = getHueFromPosition(x, y, centerX, centerY);
    const saturation = Math.min(100, (distance / maxRadius) * 100);
    const lightness = 50;

    return hslToHex({ h: hue, s: saturation, l: lightness });
  }, [color, size]);

  // 处理鼠标/触摸事件
  const handleStart = useCallback((clientX: number, clientY: number) => {
    setIsDragging(true);
    const newColor = getColorFromPosition(clientX, clientY);
    onChange(newColor);
    
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      setPosition({
        x: clientX - rect.left,
        y: clientY - rect.top
      });
    }
  }, [getColorFromPosition, onChange]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    
    const newColor = getColorFromPosition(clientX, clientY);
    onChange(newColor);
    
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      setPosition({
        x: clientX - rect.left,
        y: clientY - rect.top
      });
    }
  }, [isDragging, getColorFromPosition, onChange]);

  const handleEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // 鼠标事件
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX, e.clientY);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  };

  const onMouseUp = () => {
    handleEnd();
  };

  const onMouseLeave = () => {
    handleEnd();
  };

  // 触摸事件
  const onTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const onTouchEnd = () => {
    handleEnd();
  };

  return (
    <div 
      className={cn("relative inline-block", className)}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="cursor-crosshair rounded-full"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      />
      
      {/* 选择指示器 */}
      <div
        className="absolute w-4 h-4 border-2 border-white rounded-full shadow-md pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-transform"
        style={{
          left: position.x,
          top: position.y,
          backgroundColor: color,
          boxShadow: '0 0 0 2px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.2)'
        }}
      />
    </div>
  );
}
