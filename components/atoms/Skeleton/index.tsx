import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, variant = 'rect' }) => {
  const baseStyles = "animate-pulse bg-gray-200 dark:bg-white/10";
  
  const variants = {
    text: "h-4 rounded w-3/4",
    rect: "rounded-xl",
    circle: "rounded-full"
  };

  return (
    <div className={twMerge(baseStyles, variants[variant], className)} />
  );
};

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="h-full flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-gray-900/60 shadow-sm border border-white/50 dark:border-white/10">
      <div className="h-56 p-8 flex items-center justify-center bg-white dark:bg-black relative">
        <Skeleton variant="rect" className="w-32 h-32" />
      </div>
      <div className="p-6 flex flex-col flex-grow bg-white/60 dark:bg-white/5 border-t border-white/20 dark:border-white/5">
        <Skeleton variant="text" className="w-3/4 mb-2 h-6" />
        <Skeleton variant="text" className="w-1/2 mb-4 h-4" />
        <div className="mt-auto flex justify-between items-center">
          <Skeleton variant="text" className="w-16 h-8" />
          <Skeleton variant="circle" className="w-12 h-6" />
        </div>
      </div>
    </div>
  );
};