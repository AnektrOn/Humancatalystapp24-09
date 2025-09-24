import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

// ========================================
// LOADING STATE COMPONENTS
// ========================================
// Reusable loading state components with proper error handling
// Prevents infinite loading loops and provides user feedback

export interface LoadingStateProps {
  loading: boolean;
  error?: string | null;
  retry?: () => void;
  canRetry?: boolean;
  isRetrying?: boolean;
  loadingText?: string;
  errorTitle?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'skeleton' | 'card';
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  loading,
  error,
  retry,
  canRetry = false,
  isRetrying = false,
  loadingText = 'Loading...',
  errorTitle = 'Error',
  className = '',
  size = 'md',
  variant = 'spinner'
}) => {
  if (loading) {
    return <LoadingSpinner 
      text={loadingText}
      isRetrying={isRetrying}
      size={size}
      variant={variant}
      className={className}
    />;
  }

  if (error) {
    return <ErrorState
      error={error}
      title={errorTitle}
      retry={retry}
      canRetry={canRetry}
      className={className}
    />;
  }

  return null;
};

export const LoadingSpinner: React.FC<{
  text?: string;
  isRetrying?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'skeleton' | 'card';
  className?: string;
}> = ({
  text = 'Loading...',
  isRetrying = false,
  size = 'md',
  variant = 'spinner',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  if (variant === 'skeleton') {
    return (
      <div className={`animate-pulse space-y-4 ${className}`}>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-4">
            <Loader2 className={`${sizeClasses[size]} animate-spin text-blue-600`} />
            <div>
              <p className={`font-medium ${textSizeClasses[size]}`}>{text}</p>
              {isRetrying && (
                <p className="text-sm text-muted-foreground">Retrying...</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`flex items-center justify-center space-x-4 ${className}`}>
      <Loader2 className={`${sizeClasses[size]} animate-spin text-blue-600`} />
      <div>
        <p className={`font-medium ${textSizeClasses[size]}`}>{text}</p>
        {isRetrying && (
          <p className="text-sm text-muted-foreground">Retrying...</p>
        )}
      </div>
    </div>
  );
};

export const ErrorState: React.FC<{
  error: string;
  title?: string;
  retry?: () => void;
  canRetry?: boolean;
  className?: string;
}> = ({
  error,
  title = 'Error',
  retry,
  canRetry = false,
  className = ''
}) => {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">{error}</p>
        {canRetry && retry && (
          <Button onClick={retry} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export const ProfileLoadingState: React.FC<{
  loading: boolean;
  error?: string | null;
  retry?: () => void;
  canRetry?: boolean;
  isRetrying?: boolean;
}> = ({ loading, error, retry, canRetry, isRetrying }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <div>
            <p className="text-lg font-medium">Loading profile...</p>
            {isRetrying && (
              <p className="text-sm text-muted-foreground">
                Retrying... Please wait
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Profile Loading Error
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{error}</p>
            {canRetry && retry && (
              <Button onClick={retry} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Retry Loading
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};

export const DataLoadingState: React.FC<{
  loading: boolean;
  error?: string | null;
  retry?: () => void;
  canRetry?: boolean;
  dataKey: string;
}> = ({ loading, error, retry, canRetry, dataKey }) => {
  return (
    <LoadingState
      loading={loading}
      error={error}
      retry={retry}
      canRetry={canRetry}
      loadingText={`Loading ${dataKey}...`}
      errorTitle={`Failed to load ${dataKey}`}
      variant="card"
    />
  );
};

export const FormLoadingState: React.FC<{
  loading: boolean;
  error?: string | null;
  retry?: () => void;
  canRetry?: boolean;
  formName: string;
}> = ({ loading, error, retry, canRetry, formName }) => {
  return (
    <LoadingState
      loading={loading}
      error={error}
      retry={retry}
      canRetry={canRetry}
      loadingText={`Saving ${formName}...`}
      errorTitle={`Failed to save ${formName}`}
      variant="spinner"
      size="sm"
    />
  );
};

// Loading overlay component
export const LoadingOverlay: React.FC<{
  loading: boolean;
  children: React.ReactNode;
  text?: string;
}> = ({ loading, children, text = 'Loading...' }) => {
  if (!loading) return <>{children}</>;

  return (
    <div className="relative">
      {children}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-sm font-medium">{text}</p>
        </div>
      </div>
    </div>
  );
};

// Skeleton loading components
export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 bg-gray-200 rounded w-48"></div>
        <div className="h-10 bg-gray-200 rounded w-24"></div>
      </div>
      
      {/* Profile card skeleton */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex gap-6">
          {/* Avatar skeleton */}
          <div className="w-32 h-32 bg-gray-200 rounded-full"></div>
          
          {/* Profile info skeleton */}
          <div className="flex-1 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="h-6 bg-gray-200 rounded w-32"></div>
              <div className="h-6 bg-gray-200 rounded w-32"></div>
              <div className="h-6 bg-gray-200 rounded w-32"></div>
              <div className="h-6 bg-gray-200 rounded w-32"></div>
            </div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
      
      {/* Stats skeleton */}
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-4">
            <div className="h-4 bg-gray-200 rounded w-16 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-12"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LoadingState;
