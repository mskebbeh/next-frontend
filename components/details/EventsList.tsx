'use client';

import { Calendar, Clock, MapPin } from 'lucide-react';

interface Event {
  id: number;
  event_time: string;
  event_title: string;
  event_description: string;
  created_at: string;
  updated_at: string;
}

interface EventsListProps {
  events: Event[];
  isMobile: boolean;
  isDarkMode: boolean;
}

export default function EventsList({ events, isMobile, isDarkMode }: EventsListProps) {
  if (!events || events.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        color: isDarkMode ? '#8b949e' : '#6b7280',
      }}>
        <p>No events scheduled for this post.</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    }}>
      {events.map((event, index) => (
        <div
          key={event.id}
          style={{
            background: isDarkMode ? '#0d1117' : '#f8fafc',
            borderRadius: '12px',
            padding: isMobile ? '14px 16px' : '20px 24px',
            border: `1px solid ${isDarkMode ? '#30363d' : '#e5e7eb'}`,
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = isDarkMode ? '#58a6ff' : '#2563eb';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = isDarkMode 
              ? '0 4px 12px rgba(88,166,255,0.1)'
              : '0 4px 12px rgba(37,99,235,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = isDarkMode ? '#30363d' : '#e5e7eb';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Event Header */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '8px',
          }}>
            <h4 style={{
              fontSize: isMobile ? '0.95rem' : '1.05rem',
              fontWeight: '600',
              color: isDarkMode ? '#f0f6fc' : '#1a1a1a',
              margin: 0,
            }}>
              {event.event_title}
            </h4>
            <span style={{
              fontSize: '0.6rem',
              padding: '2px 10px',
              borderRadius: '12px',
              background: isDarkMode ? '#238636' : '#22c55e',
              color: '#fff',
              fontWeight: '600',
              whiteSpace: 'nowrap',
            }}>
              Upcoming
            </span>
          </div>

          {/* Event Description */}
          {event.event_description && (
            <p style={{
              fontSize: isMobile ? '0.8rem' : '0.9rem',
              color: isDarkMode ? '#8b949e' : '#6b7280',
              lineHeight: '1.6',
              margin: '0 0 12px 0',
            }}>
              {event.event_description}
            </p>
          )}

          {/* Event Meta Info */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: isMobile ? '8px' : '16px',
            paddingTop: '12px',
            borderTop: `1px solid ${isDarkMode ? '#30363d' : '#e5e7eb'}`,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: isMobile ? '0.7rem' : '0.8rem',
              color: isDarkMode ? '#8b949e' : '#6b7280',
            }}>
              <Calendar size={isMobile ? 14 : 16} style={{ color: isDarkMode ? '#58a6ff' : '#2563eb' }} />
              <span>{formatDate(event.created_at)}</span>
            </div>

            {event.event_time && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: isMobile ? '0.7rem' : '0.8rem',
                color: isDarkMode ? '#8b949e' : '#6b7280',
              }}>
                <Clock size={isMobile ? 14 : 16} style={{ color: isDarkMode ? '#58a6ff' : '#2563eb' }} />
                <span>{event.event_time}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}