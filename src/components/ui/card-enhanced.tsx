import React from 'react';
import { cn } from '@/lib/utils';

// Enhanced Card component based on dashboard design system
interface CardEnhancedProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  elevation?: 'none' | 'low' | 'medium' | 'high';
  rounded?: 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
}

const CardEnhanced: React.FC<CardEnhancedProps> = ({
  variant = 'default',
  size = 'md',
  elevation = 'medium',
  rounded = '2xl',
  className,
  children,
  ...props
}) => {
  // Base styles
  const baseStyles = 'border transition-all duration-200';

  // Variant styles using CSS variables for theme adaptation
  const variantStyles = {
    default: 'bg-card/80 border-border text-card-foreground',
    accent: 'bg-secondary/90 border-border text-secondary-foreground',
    success: 'bg-green-50/90 dark:bg-green-950/90 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100',
    warning: 'bg-amber-50/90 dark:bg-amber-950/90 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100',
    glass: 'bg-glass-bg/70 border-glass-border backdrop-blur-md text-foreground'
  };

  // Size styles (padding)
  const sizeStyles = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  // Elevation styles (shadows)
  const elevationStyles = {
    none: 'shadow-none',
    low: 'shadow-sm hover:shadow-md',
    medium: 'shadow-md hover:shadow-lg',
    high: 'shadow-xl hover:shadow-2xl'
  };

  // Rounded styles
  const roundedStyles = {
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl'
  };

  return (
    <div
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        elevationStyles[elevation],
        roundedStyles[rounded],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// CardHeader component for consistent card headers
interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

const CardHeader: React.FC<CardHeaderProps> = ({
  icon,
  title,
  subtitle,
  action,
  className,
  ...props
}) => {
  return (
    <div className={cn('flex items-center justify-between mb-6', className)} {...props}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="flex-shrink-0">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {subtitle && (
            <p className="text-muted-foreground text-sm">{subtitle}</p>
          )}
        </div>
      </div>
      {action && (
        <div className="flex-shrink-0">
          {action}
        </div>
      )}
    </div>
  );
};

// CardContent component for consistent card content
interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const CardContent: React.FC<CardContentProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div className={cn('space-y-4', className)} {...props}>
      {children}
    </div>
  );
};

// StatCard component for dashboard-style stat displays
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning';
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'default'
}) => {
  const variantStyles = {
    default: 'bg-white/80 border-[#efe8d6]',
    primary: 'bg-blue-50/80 border-blue-200',
    success: 'bg-green-50/80 border-green-200',
    warning: 'bg-amber-50/80 border-amber-200'
  };

  return (
    <CardEnhanced 
      variant="default" 
      size="sm" 
      elevation="low"
      className={variantStyles[variant]}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-2xl font-bold text-foreground mb-1">
            {value}
          </div>
          <div className="text-xs text-muted-foreground mb-1">
            {title}
          </div>
          {subtitle && (
            <div className="text-xs text-muted-foreground/80">
              {subtitle}
            </div>
          )}
        </div>
        {icon && (
          <div className="flex-shrink-0 ml-3">
            {icon}
          </div>
        )}
      </div>
      {trend && (
        <div className={`text-xs mt-2 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
        </div>
      )}
    </CardEnhanced>
  );
};

export { CardEnhanced, CardHeader, CardContent, StatCard };
export type { CardEnhancedProps, CardHeaderProps, CardContentProps, StatCardProps };
