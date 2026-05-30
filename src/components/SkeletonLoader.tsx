import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({ 
  className = '', 
  variant = 'rect' 
}) => {
  const { theme } = useTheme();
  
  const pulseClass = theme === 'dark'
    ? 'bg-white/5 animate-pulse'
    : 'bg-slate-200 animate-pulse';

  const shapeClass = {
    text: 'h-4 w-3/4 rounded',
    circle: 'h-10 w-10 rounded-full',
    rect: 'rounded-xl h-24 w-full',
  }[variant];

  return (
    <div className={`${pulseClass} ${shapeClass} ${className}`} />
  );
};
export default SkeletonLoader;
