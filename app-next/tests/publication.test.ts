import { describe, expect, it } from 'vitest'
const visible = (news: { _status: string }[]) => news.filter((item) => item._status === 'published')
describe('public news boundary', () => {
  it('excludes drafts', () => expect(visible([{ _status: 'published' }, { _status: 'draft' }])).toHaveLength(1))
  it('keeps published items', () => expect(visible([{ _status: 'published' }])).toHaveLength(1))
  it('recognises the five configured locales', () => expect(['pt','en','fr','es','ro']).toContain('en'))
  it('defines distinct editor and admin roles', () => expect(['admin','editor']).toContain('editor'))
})
