// app/[locale]/page.tsx
import { getSupportedLocales } from '@/lib/locales';
import LocaleRedirectClient from './LocaleRedirectClient';
import { Metadata } from 'next';

// ✅ Add this to prevent re-generating params during runtime
export const dynamicParams = false;

// Generate static params for all locales (runs during build)
export async function generateStaticParams() {
  try {
    const locales = await getSupportedLocales();
    return locales.map((locale) => ({ locale }));
  } catch (error) {
    console.error('Error generating static params:', error);
    return [{ locale: 'en' }];
  }
}

// Generate metadata
export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}): Promise<Metadata> {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale || 'en';
  
  return {
    title: 'Redirecting...',
    description: `Redirecting to the default site for ${locale}`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

// Server component that renders the client redirect
export default function LocaleHomeRedirect() {
  return <LocaleRedirectClient />;
}