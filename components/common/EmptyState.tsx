// app/components/EmptyState.tsx
'use client';

import React from 'react';

interface EmptyStateProps {
  theme: any;
  locale?: string; // Add this optional prop
}

const EmptyState = ({ theme, locale }: EmptyStateProps) => (
  <div style={{ 
    textAlign: 'center',
    padding: '60px 20px',
    borderRadius: '12px',
    border: '1px solid',
    display: 'flex',
    flexDirection: 'column' as React.CSSProperties['flexDirection'],
    alignItems: 'center',
    gap: '10px',
    backgroundColor: theme.isDarkMode ? '#161b22' : '#ffffff',
    borderColor: theme.borderLine
  }}>
    <span style={{ fontSize: '3rem' }}>🚗</span>
    <h3 style={{ color: theme.textMain, margin: '10px 0' }}>
      {locale === 'fr' ? 'Aucun résultat trouvé' : 'No Results Found'}
    </h3>
    <p style={{ color: theme.textSub }}>
      {locale === 'fr' 
        ? 'Aucun résultat ne correspond à vos critères de recherche.' 
        : 'No result match your search criteria.'}
    </p>
  </div>
);

export default EmptyState;