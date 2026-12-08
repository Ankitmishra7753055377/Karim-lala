export type PlatformId = 'gemspace' | 'telegram' | 'whatsapp';

export interface PlatformButtonConfig {
  id: PlatformId;
  label: string;
  sublabel: string;
  url: string;
}

export interface InfoCardConfig {
  code: string;
  title: string;
  description: string;
}

export const BRAND = {
  name: 'KARIM LALA',
  heroEyebrow: 'THE OFFICIAL COMMUNITY',
  heroPrefix: 'Welcome to',
  heroHighlight: 'KARIM LALA.',
  heroDescription:
    'Connect with our community, explore updates and stay connected across our official platforms.',
  aboutEyebrow: 'ABOUT US',
  aboutHeading: 'Beyond the ordinary.',
  aboutDescription:
    'Welcome to the official digital space of Karim Lala. Explore our community, connect with us and stay updated through our official channels.',
  stayConnectedHeading: 'Stay Connected.',
  footerTagline: 'Stay Connected. Stay Inspired.',
  copyright: 'Copyright © 2026 Karim Lala. All Rights Reserved.',
} as const;

export const DEFAULT_BG_VIDEO_URL = '/assets/aistudio/VID-20261208-WA0005_639e354c.mp4';
export const DEFAULT_BG_VIDEO_NAME = 'KARIM LALA Official Background Video';
export const DEFAULT_BG_VIDEO_LOOP_END = 16.8;

export const PLATFORM_BUTTONS: readonly PlatformButtonConfig[] = [
  {
    id: 'gemspace',
    label: 'JOIN GEMSPACE',
    sublabel: 'Official Gemspace Hub',
    url: 'https://links.gemspace.com/join/d7da95ac86b9c1c182c8b907d087caa3',
  },
  {
    id: 'telegram',
    label: 'JOIN TELEGRAM',
    sublabel: 'Official Telegram Community',
    url: 'https://t.me/+SO2Os8FsgUI1NzE1',
  },
  {
    id: 'whatsapp',
    label: 'JOIN WHATSAPP',
    sublabel: 'Official WhatsApp Channel',
    url: 'https://whatsapp.com/channel/0029Vb2DhFU5K3zc9GqDwQ28',
  },
] as const;

export const INFO_CARDS: readonly InfoCardConfig[] = [
  {
    code: '01 / COMMUNITY',
    title: 'Stay Connected',
    description: 'Join our official platforms and become part of the community.',
  },
  {
    code: '02 / UPDATES',
    title: 'Latest Updates',
    description: 'Stay connected and explore the latest community announcements.',
  },
  {
    code: '03 / EXPERIENCE',
    title: 'Premium Experience',
    description: 'Discover a beautifully connected digital community.',
  },
] as const;
