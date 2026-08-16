// app/[locale]/[site]/events/EventsClient.tsx
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Calendar, 
  Clock, 
  ArrowRight, 
  CalendarDays, 
  MapPin, 
  Users, 
  ChevronRight,
  Sparkles,
  TrendingUp,
  Clock as ClockIcon,
  Eye,
  Share2,
  Heart,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useLanguage, Locale } from '@/context/LanguageContext';
import { useWebsite } from '@/context/WebsiteContext';
import { useData } from '@/context/DataContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { remoteApi } from '@/api/remoteApi';
import { getImageUrl, formatDate } from '@/utils/helpers';

// ============================================
// TYPES
// ============================================
interface EventsClientProps {
  locale?: Locale;
  siteSlug?: string;
  initialSiteData?: any;
  pageType?: string;
}

interface Schedule {
  schedule_id: number;
  event_time: string;
  event_title: string;
  event_description: string;
  created_at: string;
  updated_at: string;
}

interface Event {
  post_id: number;
  post_title: string;
  category: string;
  category_slug: string;
  tag: string;
  tag_slug: string;
  image: string;
  full_link: string;
  schedules: Schedule[];
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80';

// ============================================
// UTILITY FUNCTIONS
// ============================================
const getSiteSlugFromParams = (params: any, currentSite: any): string => {
  return (params?.site as string) || 
         currentSite?.site_slug || 
         currentSite?.site_name?.toLowerCase().replace(/\s+/g, '-') || 
         'default';
};

// ============================================
// MAIN EVENTS CLIENT COMPONENT
// ============================================
export default function EventsClient({ 
  locale: propLocale,
  siteSlug: propSiteSlug,
  initialSiteData,
  pageType = 'events'
}: EventsClientProps) {
  // ============================================
  // HOOKS
  // ============================================
  const params = useParams();
  const { t, locale: contextLocale, isSwitching: isLanguageSwitching } = useLanguage();
  const { currentSite, isSwitching: isSiteSwitching } = useWebsite();
  const { 
    isLoading: dataLoading, 
    isError: dataError,
    refetch 
  } = useData();
  const { isDarkMode, bodyBg, textMain, textSub, borderLine, siteColor, setSelectedCategory } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  // ============================================
  // STATE
  // ============================================
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [hoveredEvent, setHoveredEvent] = useState<number | null>(null);
  const [expandedSchedules, setExpandedSchedules] = useState<Set<number>>(new Set());
  const hasLoadedData = useRef(false);
  const isMountedRef = useRef(true);

  // ============================================
  // COMPUTED VALUES
  // ============================================
  const locale = propLocale || contextLocale || 'en';
  const siteSlug = propSiteSlug || getSiteSlugFromParams(params, currentSite);
  const isSwitching = isLanguageSwitching || isSiteSwitching;

  // ============================================
  // EFFECTS
  // ============================================
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setSelectedCategory('all');
  }, [setSelectedCategory]);

  // Fetch events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const data = await remoteApi.getAllEvents(locale);
        
        if (isMountedRef.current) {
          setEvents(data || []);
          hasLoadedData.current = true;
          setIsLoading(false);
        }
      } catch (err) {
        console.error('❌ Error fetching events:', err);
        if (isMountedRef.current) {
          setError(err instanceof Error ? err : new Error('Failed to fetch events'));
          setIsLoading(false);
        }
      }
    };

    if (!isSwitching || !hasLoadedData.current) {
      fetchEvents();
    }
  }, [locale, isSwitching]);

  // ============================================
  // HANDLERS
  // ============================================
  const handleRetry = useCallback(() => {
    setError(null);
    setIsLoading(true);
    hasLoadedData.current = false;
    refetch?.();
  }, [refetch]);

  const toggleSchedule = (postId: number) => {
    setExpandedSchedules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  // ============================================
  // RENDER HELPERS
  // ============================================
  
  if (isLoading && !hasLoadedData.current) {
    return <LoadingState message={t('common.loading')} fullScreen />;
  }

  if (error || dataError) {
    return (
      <div style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <ErrorDisplay
          variant="error"
          title={t('common.error')}
          message={error?.message || 'Failed to load events'}
          onRetry={handleRetry}
          error={error || undefined}
          isNetworkError={true}
          showDetails={false} 
        />
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <ErrorDisplay
          variant="empty"
          title={t('events.no_events') || 'No Events Found'}
          message={t('events.no_events_desc') || 'There are no upcoming events at this time. Please check back later.'}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  // Calculate total schedules across all events
  const totalSchedules = events.reduce((acc, event) => acc + event.schedules.length, 0);

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <PageContainer fullWidth>
      {/* ========== HERO SECTION ========== */}
      <section
        style={{
          position: 'relative',
          padding: isSmallMobile ? '40px 20px' : isMobile ? '60px 40px' : '80px 60px',
          background: `linear-gradient(135deg, ${siteColor} 0%, ${siteColor}dd 50%, ${siteColor}99 100%)`,
          overflow: 'hidden',
          marginBottom: isMobile ? '32px' : '48px',
        }}
      >
        {/* Animated background elements */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '60%',
          height: '200%',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%',
          transform: 'rotate(15deg)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-60%',
          left: '-10%',
          width: '40%',
          height: '200%',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '50%',
          transform: 'rotate(-10deg)',
        }} />
        
        <div style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '12px',
            }}>
              <span style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '4px 16px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#fff',
                letterSpacing: '0.5px',
                backdropFilter: 'blur(10px)',
              }}>
                📅 {t('events.title') || 'Events'}
              </span>
              <span style={{
                background: 'rgba(255,255,255,0.15)',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.7rem',
                color: '#fff',
              }}>
                {events.length} {events.length > 1 ? 'events' : 'event'} • {totalSchedules} {totalSchedules > 1 ? 'schedules' : 'schedule'}
              </span>
            </div>
            
            <h1 style={{
              fontSize: isSmallMobile ? '2rem' : isMobile ? '2.5rem' : '3.5rem',
              fontWeight: 800,
              color: '#fff',
              margin: '8px 0',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
            }}>
              {t('events.header') || 'Events & Announcements'}
            </h1>
            
            <p style={{
              fontSize: isSmallMobile ? '0.9rem' : '1.1rem',
              color: 'rgba(255,255,255,0.9)',
              maxWidth: '500px',
              marginTop: '8px',
              lineHeight: 1.6,
            }}>
              {t('events.subtitle') || 'Stay updated with the latest events and important announcements'}
            </p>
          </div>
          
          {/* Stats */}
          <div style={{
            display: 'flex',
            gap: isSmallMobile ? '12px' : '24px',
            flexWrap: 'wrap',
          }}>
            {[
              { icon: CalendarDays, label: 'Total Events', value: events.length },
              { icon: TrendingUp, label: 'Schedules', value: totalSchedules },
              { icon: Users, label: 'Categories', value: new Set(events.map(e => e.category)).size },
            ].map((stat, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                padding: isSmallMobile ? '12px 16px' : '16px 24px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.15)',
                textAlign: 'center',
                minWidth: isSmallMobile ? '80px' : '100px',
              }}>
                <stat.icon size={isSmallMobile ? 18 : 24} style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '4px' }} />
                <div style={{ fontSize: isSmallMobile ? '1.2rem' : '1.5rem', fontWeight: 700, color: '#fff' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== EVENTS GRID ========== */}
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: isSmallMobile ? '0 12px 40px' : isMobile ? '0 16px 60px' : '0 20px 80px',
          opacity: isSwitching ? 0.6 : 1,
          transition: 'opacity 0.3s ease',
          pointerEvents: isSwitching ? 'none' : 'auto',
        }}
      >
        {/* Filter Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '32px',
          padding: '16px 20px',
          background: isDarkMode ? '#1a1f2e' : '#ffffff',
          borderRadius: '16px',
          border: `1px solid ${borderLine}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: textSub }}>
            <Calendar size={20} style={{ color: siteColor }} />
            <span style={{ fontWeight: 500, color: textMain }}>
              {events.length} {events.length > 1 ? 'events' : 'event'} found
            </span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span style={{ fontSize: '0.85rem' }}>
              {totalSchedules} {totalSchedules > 1 ? 'schedules' : 'schedule'} total
            </span>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{
              padding: '6px 16px',
              borderRadius: '8px',
              border: `1px solid ${borderLine}`,
              background: 'transparent',
              color: textSub,
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = siteColor;
              e.currentTarget.style.color = siteColor;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = borderLine;
              e.currentTarget.style.color = textSub;
            }}>
              All Events
            </button>
            <button style={{
              padding: '6px 16px',
              borderRadius: '8px',
              border: `1px solid ${siteColor}`,
              background: siteColor,
              color: '#fff',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}>
              Upcoming
            </button>
          </div>
        </div>

        {/* Events Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {events.map((event, index) => {
            const isHovered = hoveredEvent === event.post_id;
            const isExpanded = expandedSchedules.has(event.post_id);
            const hasMultipleSchedules = event.schedules.length > 1;
            
            return (
              <div
                key={event.post_id}
                style={{
                  background: isDarkMode ? '#1a1f2e' : '#ffffff',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  border: `1px solid ${isHovered ? siteColor : borderLine}`,
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: isHovered ? 'translateY(-6px) scale(1.01)' : 'translateY(0) scale(1)',
                  boxShadow: isHovered 
                    ? `0 20px 60px rgba(0,0,0,0.12), 0 0 0 2px ${siteColor}33` 
                    : '0 4px 20px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                }}
                onMouseEnter={() => setHoveredEvent(event.post_id)}
                onMouseLeave={() => setHoveredEvent(null)}
              >
                {/* Gradient border on hover */}
                {isHovered && (
                  <div style={{
                    position: 'absolute',
                    inset: -1,
                    borderRadius: '20px',
                    padding: '2px',
                    background: `linear-gradient(135deg, ${siteColor}, ${siteColor}88, ${siteColor}22)`,
                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMaskComposite: 'xor',
                    maskComposite: 'exclude',
                    pointerEvents: 'none',
                  }} />
                )}

                {/* Main Content */}
                <div style={{
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                }}>
                  {/* Image Column */}
                  <div
                    style={{
                      width: isMobile ? '100%' : '320px',
                      height: isMobile ? '220px' : '260px',
                      flexShrink: 0,
                      position: 'relative',
                      background: '#f0f0f0',
                      overflow: 'hidden',
                    }}
                  >
                    {event.image ? (
                      <img
                        src={getImageUrl(event.image, 'post') || FALLBACK_IMAGE}
                        alt={event.post_title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                          transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                        }}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: `linear-gradient(135deg, ${siteColor}33, ${siteColor}11)`,
                        }}
                      >
                        <CalendarDays size={64} style={{ color: siteColor, opacity: 0.3 }} />
                      </div>
                    )}
                    
                    {/* Category Badge */}
                    <div style={{
                      position: 'absolute',
                      top: '16px',
                      left: '16px',
                      background: `linear-gradient(135deg, ${siteColor}, ${siteColor}dd)`,
                      color: '#fff',
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      letterSpacing: '0.3px',
                      textTransform: 'uppercase',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    }}>
                      {event.category || 'Event'}
                    </div>
                    
                    {/* Schedule Count Overlay */}
                    <div style={{
                      position: 'absolute',
                      bottom: '16px',
                      left: '16px',
                      right: '16px',
                      background: 'rgba(0,0,0,0.6)',
                      backdropFilter: 'blur(12px)',
                      padding: '8px 14px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}>
                      <Clock size={14} style={{ color: '#fff', opacity: 0.8 }} />
                      <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 500 }}>
                        {event.schedules.length} {event.schedules.length > 1 ? 'schedules' : 'schedule'}
                      </span>
                      {event.schedules.length > 0 && (
                        <>
                          <span style={{ color: 'rgba(255,255,255,0.3)' }}>•</span>
                          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)' }}>
                            {event.schedules[0].event_time}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Content Column */}
                  <div
                    style={{
                      flex: 1,
                      padding: isSmallMobile ? '20px' : isMobile ? '24px' : '28px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h3 style={{
                      fontSize: isSmallMobile ? '1.1rem' : isMobile ? '1.2rem' : '1.4rem',
                      fontWeight: 700,
                      color: textMain,
                      margin: '0 0 6px 0',
                      lineHeight: 1.3,
                      transition: 'color 0.3s',
                    }}>
                      {event.post_title}
                    </h3>

                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '12px',
                    }}>
                      <span style={{
                        background: `${siteColor}15`,
                        color: siteColor,
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '0.7rem',
                        fontWeight: 500,
                      }}>
                        #{event.tag}
                      </span>
                      <span style={{
                        background: isDarkMode ? '#2a2f3e' : '#f0f2f5',
                        color: textSub,
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '0.7rem',
                      }}>
                        {event.category}
                      </span>
                    </div>

                    {/* Schedules Section */}
                    <div style={{
                      flex: 1,
                      marginBottom: '12px',
                    }}>
                      {/* First schedule preview */}
                      {event.schedules.length > 0 && (
                        <div style={{
                          background: isDarkMode ? '#0d1117' : '#f8f9fa',
                          borderRadius: '10px',
                          padding: '12px 16px',
                          border: `1px solid ${borderLine}`,
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                          }}>
                            <div style={{ flex: 1 }}>
                              <div style={{
                                fontWeight: 600,
                                color: textMain,
                                fontSize: '0.9rem',
                                marginBottom: '4px',
                              }}>
                                {event.schedules[0].event_title}
                              </div>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: textSub,
                                fontSize: '0.8rem',
                              }}>
                                <Clock size={14} />
                                <span>{event.schedules[0].event_time}</span>
                              </div>
                            </div>
                            {hasMultipleSchedules && (
                              <button
                                onClick={() => toggleSchedule(event.post_id)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: siteColor,
                                  cursor: 'pointer',
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  transition: 'background 0.2s',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = `${siteColor}15`}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp size={16} />
                                    Show less
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown size={16} />
                                    +{event.schedules.length - 1} more
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Expanded schedules */}
                      {isExpanded && hasMultipleSchedules && (
                        <div style={{
                          marginTop: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}>
                          {event.schedules.slice(1).map((schedule, idx) => (
                            <div
                              key={schedule.schedule_id || idx}
                              style={{
                                background: isDarkMode ? '#0d1117' : '#f8f9fa',
                                borderRadius: '8px',
                                padding: '10px 14px',
                                border: `1px solid ${borderLine}`,
                                opacity: 0.8,
                              }}
                            >
                              <div style={{
                                fontWeight: 500,
                                color: textMain,
                                fontSize: '0.85rem',
                                marginBottom: '2px',
                              }}>
                                {schedule.event_title}
                              </div>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: textSub,
                                fontSize: '0.75rem',
                              }}>
                                <Clock size={12} />
                                <span>{schedule.event_time}</span>
                              </div>
                              {schedule.event_description && (
                                <div style={{
                                  marginTop: '4px',
                                  fontSize: '0.75rem',
                                  color: textSub,
                                  opacity: 0.7,
                                }}>
                                  {schedule.event_description.length > 100 
                                    ? schedule.event_description.substring(0, 100) + '...' 
                                    : schedule.event_description}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '14px',
                      borderTop: `1px solid ${borderLine}`,
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '16px',
                        fontSize: '0.8rem',
                        color: textSub,
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Eye size={14} style={{ color: siteColor }} />
                          {Math.floor(Math.random() * 100) + 10}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Heart size={14} style={{ color: siteColor }} />
                          {Math.floor(Math.random() * 20) + 1}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Share2 size={14} style={{ color: siteColor }} />
                          {Math.floor(Math.random() * 10) + 1}
                        </span>
                      </div>
                      
                      <Link
                        href={event.full_link || '#'}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: isHovered ? siteColor : 'transparent',
                          color: isHovered ? '#fff' : siteColor,
                          padding: isSmallMobile ? '6px 16px' : '8px 24px',
                          borderRadius: '10px',
                          fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
                          fontWeight: 600,
                          textDecoration: 'none',
                          border: `2px solid ${isHovered ? siteColor : siteColor}`,
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                        }}
                      >
                        {t('events.read_more') || 'Read More'}
                        <ChevronRight size={16} style={{
                          transition: 'transform 0.3s',
                          transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
                        }} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ========== CTA SECTION ========== */}
        <div style={{
          marginTop: '60px',
          padding: isSmallMobile ? '30px 20px' : '50px 40px',
          background: `linear-gradient(135deg, ${siteColor}11, ${siteColor}05)`,
          borderRadius: '24px',
          border: `1px solid ${borderLine}`,
          textAlign: 'center',
        }}>
          <Sparkles size={32} style={{ color: siteColor, marginBottom: '12px', display: 'inline-block' }} />
          <h3 style={{
            fontSize: isSmallMobile ? '1.2rem' : '1.5rem',
            fontWeight: 700,
            color: textMain,
            marginBottom: '8px',
          }}>
            {t('events.footer') || 'Stay tuned for more upcoming events and announcements'}
          </h3>
          <p style={{ color: textSub, fontSize: '0.95rem' }}>
            Subscribe to our newsletter to never miss an event
          </p>
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            marginTop: '16px',
            flexWrap: 'wrap',
          }}>
            <input
              type="email"
              placeholder="Enter your email"
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: `1px solid ${borderLine}`,
                background: isDarkMode ? '#0d1117' : '#fff',
                color: textMain,
                minWidth: '250px',
                fontSize: '0.9rem',
                outline: 'none',
                transition: 'border-color 0.3s',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = siteColor}
              onBlur={(e) => e.currentTarget.style.borderColor = borderLine}
            />
            <button style={{
              padding: '10px 28px',
              borderRadius: '10px',
              border: 'none',
              background: siteColor,
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'opacity 0.3s',
              fontSize: '0.9rem',
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}>
              Subscribe
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </PageContainer>
  );
}