import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className = '', ...props }) => {
  const base = "px-6 py-3 rounded-full transition-all duration-300 font-medium flex items-center justify-center gap-2 active:scale-95";
  const variants = {
    primary: "bg-black text-white hover:bg-gray-800 hover:shadow-lg",
    outline: "border border-gray-300 text-slate-900 hover:bg-white hover:border-gray-400 bg-transparent dark:text-white dark:border-white/30 dark:hover:bg-white dark:hover:text-black",
    ghost: "text-slate-900 hover:bg-gray-100/50 dark:text-white dark:hover:bg-white/10",
  };

  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
};