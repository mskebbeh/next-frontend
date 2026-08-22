// app/ClientLayout.tsx
'use client';

import { ReactNode } from 'react';
import { LanguageProvider } from '@/context/LanguageContext';
import { WebsiteProvider } from '@/context/WebsiteContext';
import { DataProvider } from '@/context/DataContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { CategoryProvider } from '@/context/CategoryContext';
import { TagProvider } from '@/context/TagContext';
import { ThemeColorUpdater } from '@/components/ThemeColorUpdater';
// ✅ Import the new Header wrapper
import Header from '@/components/Header';
// ✅ Import Footer wrapper
import Footer from '@/components/Footer';
import InstallButton from '@/components/InstallButton';
import '@/style/InstallButton.css';

interface ClientLayoutProps {
  children: ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <ThemeProvider>
      <WebsiteProvider>
        <LanguageProvider>
          <DataProvider>
            <CategoryProvider>
              <TagProvider>
                <ThemeColorUpdater />
                <div className="app-wrapper">
                  {/* 
                    Choose your header: 
                    'default' - Full featured with mega menu
                    'minimal' - Simple and clean
                    'centered' - Logo centered, nav below
                    'transparent' - Fixed transparent overlay
                    'compact' - Small and space-efficient
                  */}
                  <Header 
                    headerType="minimal" 
                    menuPosition="center"
                    showSubtitle={true} // ✅ Hide subtitle
                  />
                  
                  <main className="main-content">
                    {children}
                  </main>
                  
                  {/* 
                    Choose your footer:
                    'default' - Full featured with trust badges
                    'one' - Simple/minimal
                    'two' - 3-column grid
                    'three' - Modern with stats
                    'four' - Side-by-side cards
                  */}
                  <Footer footerType="default" />
                  
                  <InstallButton />
                </div>
              </TagProvider>
            </CategoryProvider>
          </DataProvider>
        </LanguageProvider>
      </WebsiteProvider>
    </ThemeProvider>
  );
}