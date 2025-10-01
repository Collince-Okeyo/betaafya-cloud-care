
import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  withText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ 
  className, 
  size = 'md',
  withText = true 
}) => {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn(
        'relative rounded-lg overflow-hidden flex items-center justify-center text-primary-foreground',
        sizeClasses[size]
      )}>
        <div className="absolute inset-0 bg-primary rounded-lg"></div>
        <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-secondary rounded-tl-lg"></div>
        <span className="font-bold relative z-10 text-white">B</span>
      </div>
      {withText && (
        <span className={cn(
          'font-semibold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary',
          textSizes[size]
        )}>
          BetaAfya
        </span>
      )}
    </div>
  );
};

export default Logo;
