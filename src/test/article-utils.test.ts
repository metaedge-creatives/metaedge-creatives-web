import { describe, it, expect } from 'vitest';
import { articleStats, articleHeadings, articleText, articleCover } from '@/lib/article-utils';
describe('article documents',()=>{
  it('counts visible JSON text, not formatting and image addresses',()=>{
    const content=JSON.stringify({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'One two three',marks:[{type:'bold'}]}]},{type:'image',attrs:{src:'https://example.com/photo.png'}}]});
    expect(articleStats(content)).toEqual({words:3,minutes:1});
  });
  it('preserves legacy headings and excludes image addresses',()=>{
    expect(articleHeadings('## First\nA paragraph\n### Second')).toEqual(['First','Second']);
    expect(articleText('![alt](https://example.com/photo.png)\nA story')).not.toContain('example.com');
  });
  it('retains a selected featured image rather than replacing it',()=>{
    expect(articleCover({title:'An article',coverImage:'https://example.com/cover.png'})).toBe('https://example.com/cover.png');
  });
});
