import React from 'react';

interface TextProps {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';
  className?: string;
  color?: 'dark' | 'light' | 'inherit';
}

export const Text: React.FC<TextProps> = ({ children, variant = 'body', className = '', color = 'dark' }) => {
  const styles = {
    h1: 'text-4xl md:text-5xl font-bold tracking-tight',
    h2: 'text-2xl md:text-3xl font-semibold tracking-tight',
    h3: 'text-xl font-medium tracking-tight',
    body: 'text-base leading-relaxed',
    caption: 'text-sm',
    label: 'text-xs font-bold uppercase tracking-widest',
  };

  const colors = {
    dark: variant === 'caption' ? 'text-gray-500 dark:text-gray-400' : 'text-slate-900 dark:text-white',
    light: 'text-white',
    inherit: 'text-inherit',
  };

  return <div className={`${styles[variant]} ${colors[color]} ${className}`}>{children}</div>;
};