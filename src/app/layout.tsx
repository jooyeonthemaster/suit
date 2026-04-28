import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'J.JINHOMME ATELIER · Bespoke Intelligence',
  description:
    '제이진옴므의 매장 전용 AI 분석 시스템. 고객의 체형·스타일을 분석하여 단 하나뿐인 비스포크 수트를 제안합니다.',
  icons: { icon: '/favicon.svg' }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#ffffff'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
