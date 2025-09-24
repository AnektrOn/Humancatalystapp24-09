import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// Enhanced Button component based on dashboard design system
interface ButtonEnhancedProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'accent' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'md' | 'lg' | 'xl' | 'full';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const ButtonEnhanced: React.FC<ButtonEnhancedProps> = ({
  variant = 'primary',
  size = 'md',
  rounded = 'full',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  children,
  ...props
}) => {
  // Base styles with dashboard design language
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

  // Variant styles based on dashboard color palette
  const variantStyles = {
    primary: 'bg-[#737B4C] text-white hover:bg-[#737B4C]/90 focus:ring-[#737B4C]/20 shadow-sm hover:shadow-md',
    secondary: 'bg-[#B88D6A] text-white hover:bg-[#B88D6A]/90 focus:ring-[#B88D6A]/20 shadow-sm hover:shadow-md',
    accent: 'bg-[#A05035] text-white hover:bg-[#A05035]/90 focus:ring-[#A05035]/20 shadow-sm hover:shadow-md',
    outline: 'border-2 border-[#efe8d6] bg-transparent text-foreground hover:bg-white hover:border-[#B88D6A] focus:ring-[#B88D6A]/20',
    ghost: 'bg-transparent text-foreground hover:bg-white/80 hover:text-foreground focus:ring-ring',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500/20 shadow-sm hover:shadow-md',
    warning: 'bg-amber-600 text-white hover:bg-amber-700 focus:ring-amber-500/20 shadow-sm hover:shadow-md',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/20 shadow-sm hover:shadow-md'
  };

  // Size styles
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg'
  };

  // Rounded styles
  const roundedStyles = {
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full'
  };

  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        roundedStyles[rounded],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!isLoading && leftIcon && leftIcon}
      {children}
      {!isLoading && rightIcon && rightIcon}
    </button>
  );
};

// Pill Navigation Button for dashboard-style navigation
interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean;
  children: React.ReactNode;
}

const PillButton: React.FC<PillButtonProps> = ({
  isActive = false,
  className,
  children,
  ...props
}) => {
  return (
    <button
      className={cn(
        'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-[#2f2f2f] text-white shadow-sm'
          : 'text-foreground hover:bg-white hover:text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// Icon Button for dashboard-style icon buttons
interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon: React.ReactNode;
  label?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
  variant = 'default',
  size = 'md',
  icon,
  label,
  className,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white shadow border border-[#efe8d6] text-foreground hover:shadow-lg',
    primary: 'bg-[#737B4C] text-white shadow hover:bg-[#737B4C]/90 hover:shadow-lg',
    ghost: 'bg-transparent text-foreground hover:bg-white/80'
  };

  const sizeStyles = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11'
  };

  const iconSizeStyles = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <button
      className={cn(
        'rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#737B4C]/20',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      aria-label={label}
      {...props}
    >
      <span className={iconSizeStyles[size]}>
        {icon}
      </span>
    </button>
  );
};

// Floating Action Button
interface FABProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  label?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

const FAB: React.FC<FABProps> = ({
  icon,
  label,
  position = 'bottom-right',
  className,
  ...props
}) => {
  const positionStyles = {
    'bottom-right': 'fixed bottom-6 right-6',
    'bottom-left': 'fixed bottom-6 left-6',
    'top-right': 'fixed top-6 right-6',
    'top-left': 'fixed top-6 left-6'
  };

  return (
    <button
      className={cn(
        'w-14 h-14 rounded-full bg-[#737B4C] text-white shadow-xl hover:shadow-2xl hover:bg-[#737B4C]/90 transition-all duration-200 flex items-center justify-center z-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#737B4C]/20',
        positionStyles[position],
        className
      )}
      aria-label={label}
      {...props}
    >
      {icon}
    </button>
  );
};

export { ButtonEnhanced, PillButton, IconButton, FAB };
export type { ButtonEnhancedProps, PillButtonProps, IconButtonProps, FABProps };
