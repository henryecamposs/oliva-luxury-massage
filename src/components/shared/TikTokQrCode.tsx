// Fecha y hora: 2026-12-19 15:54:00-04:00
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { siteConfig } from '@/config/site';

export function TikTokQrCode() {
  const [svgData, setSvgData] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toString(siteConfig.social.tiktokUrl, {
      type: 'svg',
      margin: 1,
      width: 96,
      color: {
        dark: '#2C3E1F',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (active) setSvgData(svg);
      })
      .catch(() => {
        if (active) setSvgData('');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <a
      href={siteConfig.social.tiktokUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Abrir perfil de TikTok de Oliva Luxury Massage"
      className="inline-flex h-[84px] w-[84px] items-center justify-center rounded-lg bg-white p-1.5 shadow-sm ring-1 ring-gold-300/60 transition-transform hover:scale-[1.03]"
    >
      {svgData ? (
        <span
          className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: svgData }}
        />
      ) : (
        <span className="text-[10px] font-semibold text-olive-900 text-center">TikTok</span>
      )}
    </a>
  );
}
