// app/manifest.ts
import type { MetadataRoute } from 'next'
import { DEFAULT_SITE_NAME, DEFAULT_SUBTITLE, DEFAULT_DESCRIPTION } from '@/api/remoteApi';

export const dynamic = 'force-static' // ← Add this line

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: DEFAULT_SITE_NAME,
    short_name: DEFAULT_SUBTITLE,
    description: DEFAULT_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}