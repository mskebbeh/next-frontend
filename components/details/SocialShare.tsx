// components/SocialShare.tsx
'use client';

import { useState } from 'react';
import { Icon } from '@/components/common/Icon';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLanguage } from '@/context/LanguageContext';

interface SocialShareProps {
  post: any;
  isMobile?: boolean;
}

export default function SocialShare({ post, isMobile = false }: SocialShareProps) {
  const { t } = useLanguage();
  const { textMain, textSub, borderLine, isDarkMode } = useAppTheme();
  const [isHovered, setIsHovered] = useState<string | null>(null);

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const text = post.title;
    let shareUrl = '';
    
    switch(platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent('Check out this post: ' + url)}`;
        break;
    }
    if (shareUrl) window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const socialPlatforms = [
    { name: 'Facebook', platform: 'facebook', color: '#1877f2' },
    { name: 'Twitter', platform: 'twitter', color: '#000000' },
    { name: 'WhatsApp', platform: 'whatsapp', color: '#25d366' },
    { name: 'LinkedIn', platform: 'linkedin', color: '#0a66c2' },
    { name: 'Email', platform: 'email', color: '#ea4335' },
  ];

  return (
    <div style={{
      marginTop: '20px',
      paddingTop: '20px',
      borderTop: `1px solid ${borderLine}`,
    }}>
      <div style={{ 
        fontSize: isMobile ? '0.6rem' : '0.7rem', 
        color: textSub, 
        textTransform: 'uppercase', 
        fontWeight: '600', 
        letterSpacing: '0.5px', 
        marginBottom: '14px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <Icon name="share" size={isMobile ? 14 : 16} color={textSub} />
        {t('post.share')}
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)',
        gap: isMobile ? '6px' : '8px',
      }}>
        {socialPlatforms.map((item) => {
          const isHoveredItem = isHovered === item.platform;
          return (
            <button
              key={item.name}
              onClick={() => handleShare(item.platform)}
              onMouseEnter={() => setIsHovered(item.platform)}
              onMouseLeave={() => setIsHovered(null)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                padding: isMobile ? '8px 4px' : '10px 4px',
                borderRadius: '12px',
                border: isHoveredItem ? 'none' : `1px solid ${borderLine}`,
                background: isHoveredItem ? item.color : (isDarkMode ? 'rgba(255,255,255,0.03)' : '#ffffff'),
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                color: isHoveredItem ? '#ffffff' : textMain,
                width: '100%',
                minHeight: isMobile ? '50px' : '60px',
                transform: isHoveredItem ? 'translateY(-3px)' : 'none',
                boxShadow: isHoveredItem ? `0 8px 24px ${item.color}40` : 'none',
              }}
            >
              <Icon name={item.platform} size={isMobile ? 18 : 24} color={isHoveredItem ? '#ffffff' : item.color} />
              <span style={{
                fontSize: isMobile ? '0.5rem' : '0.65rem',
                fontWeight: '500',
                lineHeight: '1.2',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}>
                {isMobile ? item.name.substring(0, 3) : item.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}