import { describe, expect, it } from 'vitest';
import { mergeWebsiteConfig, reorderMenu, safeWebsiteLink, validateRedirect } from '@/lib/website-config';
describe('Website editor configuration', () => {
  it('keeps existing website settings when no override was published', () => {
    const config = mergeWebsiteConfig();
    expect(config.header.showAccounts).toBe(true);
    expect(config.menus.header).toBeUndefined();
    expect(config.seo.redirects).toEqual([]);
  });
  it('reorders a menu without changing item visibility or destination', () => {
    const items = [{ id: 'home', name: 'Home', href: '/', visible: true }, { id: 'blog', name: 'Blog', href: '/blog', visible: false }];
    expect(reorderMenu(items, 1, 0)).toEqual([items[1], items[0]]);
    expect(items[0]?.id).toBe('home');
  });
  it('accepts public redirect paths and rejects redirect loops', () => {
    expect(validateRedirect('/old-page', '/new-page', [])).toBeNull();
    expect(validateRedirect('/old-page', '/old-page', [])).not.toBeNull();
    expect(validateRedirect('/new-page', '/old-page', [{ id: 'r', from: '/old-page', to: '/new-page', status: 301 }])).not.toBeNull();
  });
  it('cannot redirect administration or managed email endpoints', () => {
    expect(validateRedirect('/admin', '/contact', [])).not.toBeNull();
    expect(validateRedirect('/lovable/email/transactional/preview', '/contact', [])).not.toBeNull();
  });
  it('rejects script and protocol-relative menu links', () => {
    expect(safeWebsiteLink('javascript:alert(1)')).toBe(false);
    expect(safeWebsiteLink('//external.test')).toBe(false);
    expect(safeWebsiteLink('/contact')).toBe(true);
  });
});
