// components/InstallButton.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { lightenColor, darkenColor } from '@/lib/colorUtils';
import { DEFAULT_SITE_NAME } from '@/api/remoteApi';

export default function InstallButton() {
  const { isDarkMode, cardBg, textMain, textSub, siteColor } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();
  
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isDeviceMobile, setIsDeviceMobile] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  // Helper function to check if we should show the prompt
  const shouldShowPrompt = () => {
    // Check if installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return false;
    }

    // Check if dismissed (24 hours cooldown)
    const dismissed = localStorage.getItem('installDismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;
      if (now - dismissedTime < oneDay) {
        return false;
      }
      localStorage.removeItem('installDismissed');
    }

    // Check if declined (7 days cooldown)
    const declined = localStorage.getItem('installDeclined');
    if (declined) {
      const declinedTime = parseInt(declined);
      const now = Date.now();
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      if (now - declinedTime < sevenDays) {
        return false;
      }
      localStorage.removeItem('installDeclined');
    }

    return true;
  };

  useEffect(() => {
    // Check if mobile device
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
      setIsDeviceMobile(mobileRegex.test(userAgent));
    };
    
    checkMobile();

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      if (isDeviceMobile && shouldShowPrompt()) {
        setShowPrompt(true);
        setTimeout(() => setIsVisible(true), 50);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    const installedHandler = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setIsVisible(false);
      setDeferredPrompt(null);
      localStorage.removeItem('installDeclined');
      localStorage.removeItem('installDismissed');
    };

    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, [isDeviceMobile]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    setIsInstalling(true);
    
    deferredPrompt.prompt();
    
    const result = await deferredPrompt.userChoice;
    
    if (result.outcome === 'accepted') {
      console.log('App installed successfully');
      setIsInstalled(true);
      setShowPrompt(false);
      setIsVisible(false);
      localStorage.removeItem('installDeclined');
      localStorage.removeItem('installDismissed');
    } else {
      console.log('User declined installation');
      localStorage.setItem('installDeclined', Date.now().toString());
      setShowPrompt(false);
      setIsVisible(false);
    }
    
    setIsInstalling(false);
    setDeferredPrompt(null);
  };

  const handleCancel = () => {
    setIsVisible(false);
    setTimeout(() => {
      setShowPrompt(false);
      localStorage.setItem('installDismissed', Date.now().toString());
      console.log('Install dismissed, will show again after 24 hours');
    }, 400);
  };

  // Don't render if installed or not on mobile
  if (isInstalled || !isDeviceMobile || !showPrompt) {
    return null;
  }

  if (!shouldShowPrompt()) {
    return null;
  }

  // Icon gradient based on theme
  const getIconGradient = () => {
    if (isDarkMode) {
      return `linear-gradient(135deg, ${siteColor}, ${lightenColor(siteColor, 40)})`;
    }
    return `linear-gradient(135deg, ${siteColor}, ${darkenColor(siteColor, 20)})`;
  };

  // Get button colors based on theme and site color
  const getPrimaryButtonColors = () => {
    if (isDarkMode) {
      return {
        background: siteColor,
        hoverBackground: lightenColor(siteColor, 20),
        shadow: `0 2px 8px ${siteColor}40`,
      };
    }
    return {
      background: siteColor,
      hoverBackground: darkenColor(siteColor, 20),
      shadow: `0 2px 8px ${siteColor}30`,
    };
  };

  // Responsive sizes
  const getCardPadding = () => {
    if (isSmallMobile) return '16px 12px 20px';
    if (isMobile) return '20px 16px 24px';
    return '24px 20px 30px';
  };

  const getCardBorderRadius = () => {
    if (isSmallMobile) return '16px 16px 0 0';
    if (isMobile) return '18px 18px 0 0';
    return '20px 20px 0 0';
  };

  const getAppIconSize = () => {
    if (isSmallMobile) return '38px';
    if (isMobile) return '44px';
    return '52px';
  };

  const getIconSize = () => {
    if (isSmallMobile) return '18px';
    if (isMobile) return '22px';
    return '26px';
  };

  const getTitleFontSize = () => {
    if (isSmallMobile) return '0.85rem';
    if (isMobile) return '1rem';
    return '1.1rem';
  };

  const getSubtitleFontSize = () => {
    if (isSmallMobile) return '0.65rem';
    if (isMobile) return '0.75rem';
    return '0.85rem';
  };

  const getDescriptionFontSize = () => {
    if (isSmallMobile) return '0.7rem';
    if (isMobile) return '0.8rem';
    return '0.9rem';
  };

  const getButtonFontSize = () => {
    if (isSmallMobile) return '0.75rem';
    if (isMobile) return '0.85rem';
    return '0.95rem';
  };

  const getButtonPadding = () => {
    if (isSmallMobile) return '8px 12px';
    if (isMobile) return '10px 16px';
    return '12px 20px';
  };

  const getButtonMinHeight = () => {
    if (isSmallMobile) return '38px';
    if (isMobile) return '44px';
    return '48px';
  };

  const iconGradient = getIconGradient();
  const primaryColors = getPrimaryButtonColors();

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`install-backdrop ${isVisible ? 'visible' : ''}`}
        style={{
          background: isDarkMode ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.5)',
        }}
        onClick={handleCancel}
      />
      
      {/* Bottom Card */}
      <div 
        className={`install-bottom-card ${isVisible ? 'visible' : ''}`}
        style={{
          background: cardBg,
          boxShadow: isDarkMode 
            ? '0 10px 40px rgba(0, 0, 0, 0.4)'
            : '0 10px 40px rgba(0, 0, 0, 0.2)',
          padding: getCardPadding(),
          borderRadius: getCardBorderRadius(),
          maxWidth: isSmallMobile ? '100%' : '500px',
        }}
      >
        <div className="install-card-content">
          {/* Header Row */}
          <div className="install-header-row">
            <div 
              className="install-app-icon"
              style={{
                background: iconGradient,
                boxShadow: isDarkMode
                  ? `0 4px 12px ${siteColor}50`
                  : `0 4px 12px ${siteColor}40`,
                width: getAppIconSize(),
                height: getAppIconSize(),
              }}
            >
              <svg 
                className="download-icon" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                style={{ 
                  color: 'white',
                  width: getIconSize(),
                  height: getIconSize(),
                }}
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
            <div className="install-header-text">
              <h3 
                className="install-title"
                style={{ 
                  color: textMain,
                  fontSize: getTitleFontSize(),
                }}
              >
                Install {DEFAULT_SITE_NAME}
              </h3>
              <p 
                className="install-subtitle"
                style={{ 
                  color: textSub,
                  fontSize: getSubtitleFontSize(),
                }}
              >
                Add to home screen
              </p>
            </div>
          </div>
          
          <p 
            className="install-description"
            style={{ 
              color: textSub,
              fontSize: getDescriptionFontSize(),
            }}
          >
            Add to your home screen for quick access.
          </p>
          
          <div className="install-actions-row" style={{
            gap: isSmallMobile ? '6px' : '10px',
          }}>
            <button 
              className="install-btn primary" 
              onClick={handleInstall}
              disabled={isInstalling}
              style={{
                background: primaryColors.background,
                boxShadow: primaryColors.shadow,
                fontSize: getButtonFontSize(),
                padding: getButtonPadding(),
                minHeight: getButtonMinHeight(),
              }}
              onMouseEnter={(e) => {
                if (!isInstalling) {
                  e.currentTarget.style.background = primaryColors.hoverBackground;
                }
              }}
              onMouseLeave={(e) => {
                if (!isInstalling) {
                  e.currentTarget.style.background = primaryColors.background;
                }
              }}
            >
              {isInstalling ? (
                <>
                  <span className="spinner" />
                  Installing...
                </>
              ) : (
                'Install'
              )}
            </button>
            
            <button 
              className="install-btn secondary" 
              onClick={handleCancel}
              disabled={isInstalling}
              style={{
                color: textSub,
                fontSize: getButtonFontSize(),
                padding: getButtonPadding(),
                minHeight: getButtonMinHeight(),
                flex: isSmallMobile ? '0.5' : '0.6',
              }}
              onMouseEnter={(e) => {
                if (!isInstalling) {
                  e.currentTarget.style.color = isDarkMode ? '#e5e7eb' : '#374151';
                  e.currentTarget.style.background = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isInstalling) {
                  e.currentTarget.style.color = textSub;
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              {isSmallMobile ? 'Cancel' : 'Not now'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .install-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 99998;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        
        .install-backdrop.visible {
          opacity: 1;
          pointer-events: all;
        }
        
        .install-bottom-card {
          position: fixed;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%) translateY(100%);
          z-index: 99999;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          width: 100%;
        }
        
        .install-bottom-card.visible {
          transform: translateX(-50%) translateY(0);
        }
        
        .install-card-content {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .install-header-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        
        .install-app-icon {
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .install-title {
          font-weight: 700;
          margin: 0;
          line-height: 1.3;
        }
        
        .install-subtitle {
          margin: 0;
          opacity: 0.7;
        }
        
        .install-description {
          margin: 0;
          opacity: 0.7;
          line-height: 1.4;
        }
        
        .install-actions-row {
          display: flex;
          margin-top: 4px;
        }
        
        .install-btn {
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .install-btn.primary {
          color: white;
          flex: 1;
        }
        
        .install-btn.primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .install-btn.secondary {
          background: transparent;
          border: 1px solid transparent;
        }
        
        .install-btn.secondary:hover {
          border-color: rgba(255,255,255,0.1);
        }
        
        .spinner {
          display: inline-block;
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top: 2px solid #ffffff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}