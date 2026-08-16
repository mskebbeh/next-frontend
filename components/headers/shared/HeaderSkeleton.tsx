// components/headers/shared/HeaderSkeleton.tsx
'use client';

import React from 'react';

interface HeaderSkeletonProps {
  variant?: 'default' | 'minimal' | 'centered' | 'transparent' | 'compact';
  isDarkMode?: boolean;
  siteColor?: string;
}

function HeaderSkeletonComponent({ 
  variant = 'default',
  isDarkMode = false,
  siteColor = '#0f3860'
}: HeaderSkeletonProps) {
  
  // Get background color based on variant and dark mode
  const getBackgroundColor = () => {
    if (variant === 'transparent') {
      return isDarkMode ? '#161b22' : siteColor;
    }
    return isDarkMode ? '#161b22' : siteColor;
  };

  const bgColor = getBackgroundColor();
  const textColor = '#ffffff';
  const borderColor = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.15)';
  const pulseColor = isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.15)';

  // Default variant with full navigation
  if (variant === 'default') {
    return (
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: bgColor,
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* Logo Skeleton */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
            <div
              style={{
                width: '80px',
                height: '16px',
                background: pulseColor,
                borderRadius: '4px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.1s',
              }}
            />
          </div>

          {/* Navigation Skeleton - Home, Menu Items, About, Contact */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              flex: 1,
              justifyContent: 'center',
              padding: '0 16px',
            }}
          >
            {/* Home Link */}
            <div
              style={{
                width: '50px',
                height: '32px',
                background: pulseColor,
                borderRadius: '8px',
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />

            {/* Horizontal Menu Items - 5 items like the actual menu */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 0' }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    width: '60px',
                    height: '32px',
                    background: pulseColor,
                    borderRadius: '8px',
                    animation: 'pulse 1.5s ease-in-out infinite',
                    animationDelay: `${i * 0.1 + 0.2}s`,
                  }}
                />
              ))}
            </div>

            {/* About Link */}
            <div
              style={{
                width: '50px',
                height: '32px',
                background: pulseColor,
                borderRadius: '8px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.7s',
              }}
            />

            {/* Contact Link */}
            <div
              style={{
                width: '60px',
                height: '32px',
                background: pulseColor,
                borderRadius: '8px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.8s',
              }}
            />
          </div>

          {/* Actions Skeleton */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {/* Theme Toggle */}
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.9s',
              }}
            />
            {/* Site Selector */}
            <div
              style={{
                width: '80px',
                height: '34px',
                borderRadius: '20px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '1s',
              }}
            />
            {/* Language Selector */}
            <div
              style={{
                width: '60px',
                height: '34px',
                borderRadius: '20px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '1.1s',
              }}
            />
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          @media (max-width: 768px) {
            header > div > div:nth-child(2),
            header > div > div:last-child {
              display: none !important;
            }
          }
        `}</style>
      </header>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: bgColor,
          height: '52px',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
            <div
              style={{
                width: '60px',
                height: '14px',
                background: pulseColor,
                borderRadius: '4px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.1s',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  width: '40px',
                  height: '20px',
                  background: pulseColor,
                  borderRadius: '4px',
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: `${i * 0.1 + 0.2}s`,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.5s',
              }}
            />
            <div
              style={{
                width: '60px',
                height: '30px',
                borderRadius: '20px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.6s',
              }}
            />
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          @media (max-width: 768px) {
            header > div > div:nth-child(2),
            header > div > div:last-child {
              display: none !important;
            }
          }
        `}</style>
      </header>
    );
  }

  // Centered variant
  if (variant === 'centered') {
    return (
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: bgColor,
          padding: '8px 16px',
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {/* Top Row: Logo + Actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <div style={{ width: '80px' }} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '8px',
                  background: pulseColor,
                  animation: 'pulse 1.5s ease-in-out infinite',
                }}
              />
              <div
                style={{
                  width: '100px',
                  height: '18px',
                  background: pulseColor,
                  borderRadius: '4px',
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: '0.1s',
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: pulseColor,
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: '0.2s',
                }}
              />
              <div
                style={{
                  width: '80px',
                  height: '34px',
                  borderRadius: '20px',
                  background: pulseColor,
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: '0.3s',
                }}
              />
            </div>
          </div>

          {/* Bottom Row: Navigation */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                style={{
                  width: i === 3 ? '80px' : '50px',
                  height: '28px',
                  background: pulseColor,
                  borderRadius: '6px',
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: `${i * 0.1 + 0.4}s`,
                }}
              />
            ))}
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
        `}</style>
      </header>
    );
  }

  // Transparent variant
  if (variant === 'transparent') {
    return (
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          backgroundColor: bgColor,
          backdropFilter: isDarkMode ? 'blur(0px)' : 'blur(12px)',
          WebkitBackdropFilter: isDarkMode ? 'blur(0px)' : 'blur(12px)',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderBottom: `1px solid ${borderColor}`,
          boxShadow: isDarkMode ? '0 4px 24px rgba(0,0,0,0.4)' : 'none',
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
            <div
              style={{
                width: '80px',
                height: '16px',
                background: pulseColor,
                borderRadius: '4px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.1s',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  width: '50px',
                  height: '20px',
                  background: pulseColor,
                  borderRadius: '4px',
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: `${i * 0.1 + 0.2}s`,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.6s',
              }}
            />
            <div
              style={{
                width: '80px',
                height: '34px',
                borderRadius: '20px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.7s',
              }}
            />
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          @media (max-width: 768px) {
            header > div > div:nth-child(2),
            header > div > div:last-child {
              display: none !important;
            }
          }
        `}</style>
      </header>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
          backgroundColor: bgColor,
          height: '44px',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div
          style={{
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
            <div
              style={{
                width: '60px',
                height: '12px',
                background: pulseColor,
                borderRadius: '4px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.1s',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  width: '35px',
                  height: '16px',
                  background: pulseColor,
                  borderRadius: '4px',
                  animation: 'pulse 1.5s ease-in-out infinite',
                  animationDelay: `${i * 0.1 + 0.2}s`,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.6s',
              }}
            />
            <div
              style={{
                width: '60px',
                height: '28px',
                borderRadius: '20px',
                background: pulseColor,
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: '0.7s',
              }}
            />
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          @media (max-width: 768px) {
            header > div > div:nth-child(2),
            header > div > div:last-child {
              display: none !important;
            }
          }
        `}</style>
      </header>
    );
  }

  // Default fallback
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 9999,
        backgroundColor: bgColor,
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        borderBottom: `1px solid ${borderColor}`,
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '100px',
            height: '28px',
            background: pulseColor,
            borderRadius: '4px',
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        />
        <div style={{ display: 'flex', gap: '24px' }}>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                width: '50px',
                height: '16px',
                background: pulseColor,
                borderRadius: '4px',
                animation: 'pulse 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
        <div
          style={{
            width: '80px',
            height: '32px',
            background: pulseColor,
            borderRadius: '8px',
            animation: 'pulse 1.5s ease-in-out infinite',
            animationDelay: '0.4s',
          }}
        />
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </header>
  );
}

// ✅ Only export as default
export default HeaderSkeletonComponent;