// components/common/ErrorDisplay.tsx

'use client';

import { CSSProperties, ReactNode, useState, useEffect, useMemo, useCallback, memo } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { useLanguage } from '@/context/LanguageContext';

// Add customAction to the interface
interface ErrorDisplayProps {
  title?: string;
  message?: string;
  icon?: string;
  onRetry?: () => void | Promise<void>;
  error?: Error | null;
  children?: ReactNode;
  variant?: 'error' | 'offline' | 'empty' | 'custom' | 'network' | 'server' | 'unauthorized' | 'notfound' | 'timeout';
  isNetworkError?: boolean;
  errorCode?: string | number;
  showDetails?: boolean;
  retryCount?: number;
  maxRetries?: number;
  autoRetry?: boolean;
  autoRetryDelay?: number;
  onRetrySuccess?: () => void;
  onRetryFail?: (error: Error) => void;
  className?: string;
  style?: CSSProperties;
  isTransitioning?: boolean;
  isRefetching?: boolean;
  isLoading?: boolean;
  loadingMessage?: string;
  compact?: boolean;
  // 👇 NEW: Add custom action
  customAction?: {
    label: string;
    onClick: () => void;
    icon?: string;
  };
  // 👇 NEW: Site name - pass this from the parent component
  siteName?: string;
  languageName?: string;
}

export const ErrorDisplay = memo(function ErrorDisplay({
  title,
  message,
  icon,
  onRetry,
  error,
  children,
  variant = 'error',
  isNetworkError = false,
  errorCode,
  showDetails = false,
  retryCount: externalRetryCount,
  maxRetries = 3,
  autoRetry = false,
  autoRetryDelay = 3000,
  onRetrySuccess,
  onRetryFail,
  className,
  style,
  isTransitioning = false,
  isRefetching = false,
  isLoading = false,
  loadingMessage = 'Loading...',
  compact = false,
  customAction,
  siteName: propSiteName,
  languageName: propLanguageName,
}: ErrorDisplayProps) {
  const { 
    isDarkMode, 
    siteColor, 
    textMain, 
    textSub, 
    bodyBg,
    borderLine 
  } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  const { locale, t } = useLanguage();
  
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [internalRetryCount, setInternalRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [lastRetryTime, setLastRetryTime] = useState<number | null>(null);
  const [canRetry, setCanRetry] = useState(true);
  const [retryError, setRetryError] = useState<Error | null>(null);
  
  const retryCount = externalRetryCount !== undefined ? externalRetryCount : internalRetryCount;
  const showLoading = isLoading || isTransitioning || isRefetching;

  // Use props for site and language names, or fallback to defaults
  const siteName = propSiteName || 'Website';
  const languageName = propLanguageName || (locale === 'en' ? 'English' : locale.toUpperCase());

  // ============================================================
  // DYNAMIC MESSAGES
  // ============================================================
  const getDefaultMessages = useCallback(() => ({
    error: {
      title: title || `${t('error.title') || 'Something Went Wrong'}`,
      message: message || `${t('error.noDataAvailable') || 'No data available for'} ${siteName} ${t('error.in') || 'in'} ${languageName}`,
      icon: icon || '⚠️',
    },
    network: {
      title: title || `${t('error.networkTitle') || 'Network Error'}`,
      message: message || `${t('error.networkMessage') || 'Network connection lost. Please check your internet connection and try again.'}`,
      icon: icon || '📡',
    },
    offline: {
      title: title || `${t('error.offlineTitle') || 'You Are Offline'}`,
      message: message || `${t('error.offlineMessage') || 'Please check your internet connection and try again.'}`,
      icon: icon || '📶',
    },
    server: {
      title: title || `${t('error.serverTitle') || 'Server Error'}`,
      message: message || `${t('error.serverMessage') || 'The server is currently unavailable. Please try again later.'}`,
      icon: icon || '🖥️',
    },
    timeout: {
      title: title || `${t('error.timeoutTitle') || 'Request Timeout'}`,
      message: message || `${t('error.timeoutMessage') || 'The request took too long to complete. Please try again.'}`,
      icon: icon || '⏰',
    },
    unauthorized: {
      title: title || `${t('error.unauthorizedTitle') || 'Unauthorized'}`,
      message: message || `${t('error.unauthorizedMessage') || 'You need to be logged in to access this content.'}`,
      icon: icon || '🔒',
    },
    notfound: {
      title: title || `${t('error.notfoundTitle') || 'Not Found'}`,
      message: message || `${t('error.notfoundMessage') || 'The requested content could not be found.'}`,
      icon: icon || '🔍',
    },
    empty: {
      title: title || `${t('error.emptyTitle') || 'No Content Available'}`,
      message: message || `${t('error.emptyMessage') || `No data available for ${siteName} in ${languageName}`}`,
      icon: icon || '📭',
    },
    custom: {
      title: title || `${t('error.customTitle') || 'Oops!'}`,
      message: message || `${t('error.customMessage') || `An unexpected error occurred while loading ${siteName}`}`,
      icon: icon || '💡',
    },
  }), [title, message, icon, siteName, languageName, t]);

  const defaultMessages = getDefaultMessages();

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (autoRetry && onRetry && (isNetworkError || variant === 'network' || variant === 'offline')) {
        setTimeout(() => handleRetry(), 500);
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [autoRetry, onRetry, isNetworkError, variant]);

  // Auto-retry logic
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    if (autoRetry && onRetry && !isRetrying && retryCount < maxRetries && canRetry && !showLoading) {
      const shouldAutoRetry = 
        isNetworkError || 
        variant === 'network' || 
        variant === 'offline' || 
        variant === 'timeout' ||
        error?.message?.includes('timeout') ||
        error?.message?.includes('Failed to fetch');

      if (shouldAutoRetry) {
        const delay = retryCount === 0 ? autoRetryDelay : autoRetryDelay * 2;
        timeoutId = setTimeout(() => {
          handleRetry();
        }, delay);
      }
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [autoRetry, onRetry, retryCount, maxRetries, canRetry, isRetrying, isNetworkError, variant, error, autoRetryDelay, showLoading]);

  // Network error detection helper
  const isNetworkErrorType = useCallback((err: Error | null): boolean => {
    if (!err) return false;
    const networkMessages = [
      'Failed to fetch',
      'NetworkError',
      'Network request failed',
      'net::ERR',
      'ECONNREFUSED',
      'ENOTFOUND',
      'ETIMEDOUT',
      'Network connection lost',
      'Please check your internet connection',
      'socket hang up',
      'connect ECONNREFUSED',
      'getaddrinfo ENOTFOUND',
      'NetworkError when attempting to fetch resource',
      'Load failed',
    ];
    return networkMessages.some(msg => 
      err.message?.toLowerCase().includes(msg.toLowerCase())
    );
  }, []);

  // Determine the actual variant
  const actualVariant = useMemo(() => {
    if (!isOnline) return 'offline';
    if (isNetworkError || isNetworkErrorType(error || null)) return 'network';
    if (error?.message?.includes('timeout')) return 'timeout';
    if (error?.message?.includes('401') || error?.message?.includes('unauthorized')) return 'unauthorized';
    if (error?.message?.includes('404')) return 'notfound';
    
    if (errorCode) {
      const code = typeof errorCode === 'string' ? parseInt(errorCode, 10) : errorCode;
      if (code === 401) return 'unauthorized';
      if (code === 404) return 'notfound';
      if (code === 408 || code === 504) return 'timeout';
      if (code >= 500) return 'server';
    }
    
    return variant;
  }, [isOnline, isNetworkError, isNetworkErrorType, error, errorCode, variant]);

  const currentConfig = defaultMessages[actualVariant] || defaultMessages.error;

  // Handle retry with count and cooldown
  const handleRetry = useCallback(async () => {
    if (isRetrying) return;
    if (retryCount >= maxRetries) {
      setCanRetry(false);
      return;
    }

    setIsRetrying(true);
    setRetryError(null);
    setInternalRetryCount(prev => prev + 1);
    setLastRetryTime(Date.now());

    try {
      if (onRetry) {
        const result = onRetry();
        
        if (result instanceof Promise) {
          await result;
          setIsRetrying(false);
          setCanRetry(true);
          if (onRetrySuccess) onRetrySuccess();
        } else {
          setIsRetrying(false);
          setCanRetry(true);
          if (onRetrySuccess) onRetrySuccess();
        }
      }
    } catch (err) {
      const error = err as Error;
      setIsRetrying(false);
      setRetryError(error);
      if (onRetryFail) onRetryFail(error);
      if (retryCount >= maxRetries) {
        setCanRetry(false);
      }
    }
  }, [onRetry, retryCount, maxRetries, isRetrying, onRetrySuccess, onRetryFail]);

  // Reset retry state
  const resetRetry = useCallback(() => {
    setInternalRetryCount(0);
    setCanRetry(true);
    setIsRetrying(false);
    setLastRetryTime(null);
    setRetryError(null);
  }, []);

  // Get error details for display - only used if showDetails is true
  const getErrorDetails = useCallback(() => {
    if (!error && !retryError) return null;
    const err = error || retryError;
    let details = err?.message || String(err);
    
    if (isNetworkError || !isOnline) {
      details = `Network Status: ${isOnline ? '🟢 Online' : '🔴 Offline'}\n${details}`;
    }
    
    if (errorCode) {
      details = `Error Code: ${errorCode}\n${details}`;
    }
    
    if (lastRetryTime) {
      details = `${details}\nLast Retry: ${new Date(lastRetryTime).toLocaleTimeString()}`;
    }
    
    return details;
  }, [error, retryError, isNetworkError, isOnline, errorCode, lastRetryTime]);

  // Get progress percentage for retry attempts
  const retryProgress = useMemo(() => {
    if (maxRetries === 0) return 0;
    return Math.min((retryCount / maxRetries) * 100, 100);
  }, [retryCount, maxRetries]);

  const showRetryButton = onRetry && canRetry && retryCount < maxRetries && !showLoading;
  
  // Responsive sizes
  const getPadding = () => {
    if (compact) return isSmallMobile ? '1rem' : '1.5rem';
    if (isSmallMobile) return '1.5rem';
    if (isMobile) return '2rem';
    return '3rem';
  };

  const getTitleFontSize = () => {
    if (compact) return isSmallMobile ? '0.9rem' : '1rem';
    if (isSmallMobile) return '1.2rem';
    if (isMobile) return '1.3rem';
    return '1.5rem';
  };

  const getIconSize = () => {
    if (compact) return isSmallMobile ? '2rem' : '2.5rem';
    if (isSmallMobile) return '3rem';
    if (isMobile) return '3.5rem';
    return '4rem';
  };

  const getSpinnerSize = () => {
    if (compact) return isSmallMobile ? '20px' : '24px';
    if (isSmallMobile) return '30px';
    if (isMobile) return '35px';
    return '40px';
  };

  const getMessageFontSize = () => {
    if (compact) return isSmallMobile ? '0.75rem' : '0.85rem';
    if (isSmallMobile) return '0.85rem';
    if (isMobile) return '0.9rem';
    return '1rem';
  };

  // If we're just loading/transitioning and have no error, show a loading state
  if (showLoading && !error && !retryError) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isSmallMobile ? '12px' : isMobile ? '16px' : '20px',
          backgroundColor: bodyBg,
          ...style,
        }}
        className={className}
      >
        <div
          style={{
            padding: getPadding(),
            borderRadius: isSmallMobile ? '14px' : '20px',
            textAlign: 'center',
            maxWidth: '600px',
            width: '100%',
            backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
            border: `1px solid ${borderLine}`,
            transition: 'all 0.3s ease',
          }}
        >
          <div
            style={{
              width: getSpinnerSize(),
              height: getSpinnerSize(),
              margin: '0 auto',
              border: `3px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
              borderTop: `3px solid ${siteColor}`,
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <p
            style={{
              marginTop: isSmallMobile ? '0.75rem' : '1rem',
              color: textSub,
              fontSize: getMessageFontSize(),
            }}
          >
            {isTransitioning ? 'Switching language...' : isRefetching ? 'Refreshing content...' : loadingMessage}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isSmallMobile ? '12px' : isMobile ? '16px' : '20px',
        backgroundColor: bodyBg,
        transition: 'opacity 0.3s ease',
        opacity: showLoading ? 0.7 : 1,
        ...style,
      }}
      className={className}
    >
      <div
        style={{
          background: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
          padding: getPadding(),
          borderRadius: isSmallMobile ? '14px' : '20px',
          textAlign: 'center',
          border: `1px solid ${borderLine}`,
          maxWidth: compact ? '480px' : '600px',
          width: '100%',
          boxShadow: `0 4px 30px ${isDarkMode ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.05)'}`,
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s ease',
        }}
      >
        {/* Loading overlay when transitioning */}
        {showLoading && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: isDarkMode ? 'rgba(13,17,23,0.6)' : 'rgba(248,250,252,0.6)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
              borderRadius: isSmallMobile ? '14px' : '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: isSmallMobile ? '8px' : '12px',
              }}
            >
              <div
                style={{
                  width: getSpinnerSize(),
                  height: getSpinnerSize(),
                  border: `3px solid rgba(5,98,210,0.2)`,
                  borderTop: `3px solid ${siteColor}`,
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <span
                style={{
                  color: textMain,
                  fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
                  fontWeight: '500',
                }}
              >
                {isTransitioning ? 'Switching...' : isRefetching ? 'Refreshing...' : loadingMessage}
              </span>
            </div>
          </div>
        )}

        {/* Status indicator */}
        {!isOnline && (
          <div
            style={{
              position: 'absolute',
              top: isSmallMobile ? '6px' : '10px',
              right: isSmallMobile ? '6px' : '10px',
              padding: isSmallMobile ? '2px 8px' : '4px 12px',
              borderRadius: '20px',
              fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
              fontWeight: '600',
              backgroundColor: '#ef4444',
              color: '#fff',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          >
            OFFLINE
          </div>
        )}

        {/* Retry indicator */}
        {isRetrying && (
          <div
            style={{
              position: 'absolute',
              top: isSmallMobile ? '6px' : '10px',
              left: isSmallMobile ? '6px' : '10px',
              padding: isSmallMobile ? '2px 8px' : '4px 12px',
              borderRadius: '20px',
              fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
              fontWeight: '600',
              backgroundColor: '#3b82f6',
              color: '#fff',
            }}
          >
            RETRYING...
          </div>
        )}

        {/* Icon with pulse animation */}
        <div
          style={{
            fontSize: getIconSize(),
            animation: (isNetworkError || !isOnline || isRetrying) ? 'pulse 1.5s ease-in-out infinite' : 'none',
          }}
        >
          {isRetrying ? '⏳' : currentConfig.icon}
        </div>

        <h2
          style={{
            color: textMain,
            marginTop: isSmallMobile ? '0.5rem' : '1rem',
            fontSize: getTitleFontSize(),
            marginBottom: 0,
          }}
        >
          {currentConfig.title}
        </h2>

        <p style={{ 
          color: textSub, 
          marginTop: isSmallMobile ? '0.25rem' : '0.5rem', 
          lineHeight: '1.6',
          fontSize: getMessageFontSize(),
        }}>
          {currentConfig.message}
        </p>

        {/* Network status info */}
        {(isNetworkError || !isOnline || actualVariant === 'network' || actualVariant === 'offline') && (
          <div
            style={{
              marginTop: isSmallMobile ? '0.75rem' : '1rem',
              padding: isSmallMobile ? '6px 12px' : '8px 16px',
              borderRadius: '8px',
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
              color: textSub,
              display: 'flex',
              justifyContent: 'center',
              gap: isSmallMobile ? '8px' : '16px',
              flexWrap: 'wrap',
            }}
          >
            <span>{isOnline ? '🟢 Online' : '🔴 Offline'}</span>
            {isOnline && (
              <span>📡 {isNetworkError ? 'Network Error' : 'Connection Issue'}</span>
            )}
          </div>
        )}

        {/* Retry progress bar */}
        {retryCount > 0 && (
          <div
            style={{
              marginTop: isSmallMobile ? '8px' : '12px',
              height: '4px',
              borderRadius: '2px',
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${retryProgress}%`,
                backgroundColor: siteColor,
                transition: 'width 0.3s ease',
                borderRadius: '2px',
              }}
            />
          </div>
        )}

        {/* Retry count */}
        {retryCount > 0 && (
          <div
            style={{
              marginTop: isSmallMobile ? '4px' : '6px',
              fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
              color: textSub,
              opacity: 0.6,
            }}
          >
            Attempt {Math.min(retryCount + 1, maxRetries)} of {maxRetries}
          </div>
        )}

        {children}

        {/* Retry button */}
        {showRetryButton ? (
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            style={{
              marginTop: isSmallMobile ? '1rem' : '1.5rem',
              padding: isSmallMobile ? '8px 16px' : '10px 24px',
              backgroundColor: isRetrying ? '#94a3b8' : (isNetworkError || !isOnline ? '#f59e0b' : siteColor),
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: isSmallMobile ? '0.85rem' : '1rem',
              cursor: isRetrying ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              opacity: isRetrying ? 0.7 : 1,
              minHeight: isSmallMobile ? '36px' : '44px',
              boxShadow: isRetrying ? 'none' : `0 2px 8px ${isDarkMode ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)'}`,
            }}
            onMouseOver={(e) => {
              if (!isRetrying) {
                e.currentTarget.style.backgroundColor = isNetworkError || !isOnline ? '#d97706' : `${siteColor}dd`;
                e.currentTarget.style.transform = 'scale(1.02)';
              }
            }}
            onMouseOut={(e) => {
              if (!isRetrying) {
                e.currentTarget.style.backgroundColor = isNetworkError || !isOnline ? '#f59e0b' : siteColor;
                e.currentTarget.style.transform = 'scale(1)';
              }
            }}
            onMouseDown={(e) => {
              if (!isRetrying) {
                e.currentTarget.style.transform = 'scale(0.96)';
              }
            }}
            onMouseUp={(e) => {
              if (!isRetrying) {
                e.currentTarget.style.transform = 'scale(1)';
              }
            }}
          >
            <span>{isRetrying ? '⏳' : '🔄'}</span>
            {isRetrying ? 'Retrying...' : (isNetworkError || !isOnline ? 'Try Again' : 'Retry Now')}
          </button>
        ) : (
          retryCount >= maxRetries && onRetry && !showLoading && (
            <div
              style={{
                marginTop: isSmallMobile ? '0.75rem' : '1rem',
                padding: isSmallMobile ? '6px 12px' : '8px 16px',
                borderRadius: '8px',
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
                color: textSub,
              }}
            >
              Max retry attempts reached. Please refresh the page.
            </div>
          )
        )}

        {/* Custom Action Button */}
        {customAction && !showLoading && (
          <button
            onClick={customAction.onClick}
            style={{
              marginTop: isSmallMobile ? '0.75rem' : '1rem',
              padding: isSmallMobile ? '8px 16px' : '10px 24px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: isSmallMobile ? '0.85rem' : '1rem',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              minHeight: isSmallMobile ? '36px' : '44px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              marginLeft: showRetryButton ? '8px' : '0',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#4b5563';
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#6b7280';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'scale(0.96)';
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            {customAction.icon && <span>{customAction.icon}</span>}
            {customAction.label}
          </button>
        )}

        {/* Error details - ONLY shown when showDetails is true */}
        {showDetails && (error || retryError) && !showLoading && (
          <div
            style={{
              marginTop: isSmallMobile ? '1rem' : '1.5rem',
              textAlign: 'left',
              background: isDarkMode ? '#1a1a1a' : '#fff5f5',
              padding: isSmallMobile ? '0.75rem' : '1rem',
              borderRadius: isSmallMobile ? '8px' : '12px',
              overflow: 'auto',
              fontSize: isSmallMobile ? '0.75rem' : '0.85rem',
              color: isDarkMode ? '#e0e0e0' : '#333',
              border: `1px solid ${isDarkMode ? '#333' : '#f0c0c0'}`,
              maxHeight: isSmallMobile ? '120px' : '200px',
            }}
          >
            <div style={{ fontWeight: '600', marginBottom: '8px' }}>Error Details:</div>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {getErrorDetails() || (error || retryError)?.message || String(error || retryError)}
            </pre>
          </div>
        )}

        {/* Error code badge */}
        {errorCode && !showLoading && (
          <div
            style={{
              marginTop: isSmallMobile ? '0.75rem' : '1rem',
              padding: isSmallMobile ? '2px 8px' : '4px 12px',
              borderRadius: '20px',
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              fontSize: isSmallMobile ? '0.6rem' : '0.7rem',
              color: textSub,
              display: 'inline-block',
            }}
          >
            Error Code: {errorCode}
          </div>
        )}

        {/* Support text */}
        {!showRetryButton && !customAction && !children && !showLoading && (
          <p
            style={{
              marginTop: isSmallMobile ? '0.75rem' : '1rem',
              fontSize: isSmallMobile ? '0.7rem' : '0.8rem',
              color: textSub,
              opacity: 0.6,
            }}
          >
            If the problem persists, please contact support.
          </p>
        )}
      </div>

      {/* Add animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
});

ErrorDisplay.displayName = 'ErrorDisplay';

export default ErrorDisplay;