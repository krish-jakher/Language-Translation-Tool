import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  hoverGlow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hoverGlow = false,
  ...props 
}) => {
  const { theme } = useTheme();
  
  const cardClasses = theme === 'dark' 
    ? `glass text-white shadow-2xl ${hoverGlow ? 'hover:border-brand-500/30 hover:shadow-brand-500/5 transition-all duration-300' : ''}` 
    : `glass-light text-slate-800 shadow-md ${hoverGlow ? 'hover:border-brand-500/20 hover:shadow-brand-500/5 transition-all duration-300' : ''}`;

  return (
    <motion.div 
      className={`rounded-2xl overflow-hidden ${cardClasses} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
export default GlassCard;
