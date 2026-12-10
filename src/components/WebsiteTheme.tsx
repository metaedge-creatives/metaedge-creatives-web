import { useEffect } from 'react';
import { useWebsiteConfig } from '@/hooks/use-website-config';
const fonts = new Set(['Plus Jakarta Sans', 'Playfair Display', 'Arial', 'Georgia']);
const hexHsl = (value: string) => {
  if (!/^#[0-9a-f]{6}$/i.test(value)) return '';
  const n = parseInt(value.slice(1), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `${h * 60} ${d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0}% ${l * 100}%`;
};
export default function WebsiteTheme() {
  const { data } = useWebsiteConfig();
  useEffect(() => {
    if (!data?.seo.verification) return;
    const tag = document.createElement('meta'); tag.name = 'google-site-verification'; tag.content = data.seo.verification; document.head.appendChild(tag);
    return () => tag.remove();
  }, [data?.seo.verification]);
  if (!data) return null;
  const s = data.styles;
  const vars = [['primary', s.primary], ['foreground', s.text], ['background', s.background]].map(([k, v]) => { const color = hexHsl(v ?? ''); return color ? `--${k}:${color};` : ''; }).join('');
  const body = fonts.has(s.bodyFont) ? `font-family:"${s.bodyFont}",sans-serif;` : '';
  const heading = fonts.has(s.headingFont) ? `.website-public :is(h1,h2,h3,h4,h5,h6){font-family:"${s.headingFont}",serif;}` : '';
  const css = `.website-public{${vars}${body}--radius:${Math.max(0, Math.min(32, s.radius))}px;font-size:${Math.max(12, Math.min(24, s.baseSize))}px;${s.background ? 'background:hsl(var(--background));' : ''}}${heading}`;
  return <><style>{css}</style>{data.seo.businessName && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: data.seo.businessName, telephone: data.seo.phone, address: data.seo.address }).replace(/</g, '\\u003c') }} />}</>;
}
