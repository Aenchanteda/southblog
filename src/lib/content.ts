import type { CollectionEntry } from 'astro:content';

export type ArticleEntry =
  | CollectionEntry<'blog'>
  | CollectionEntry<'notes'>
  | CollectionEntry<'aiPharma'>
  | CollectionEntry<'genomics'>
  | CollectionEntry<'immunology'>
  | CollectionEntry<'misc'>
  | CollectionEntry<'books'>;
export type ArticleSection = 'blog' | 'notes' | 'ai-pharma' | 'genomics' | 'immunology' | 'misc' | 'books';

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/** 2026-09-29 */
export function formatIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** 09-29 */
export function formatMonthDay(date: Date) {
  return date.toISOString().slice(5, 10);
}

export function getYear(date: Date) {
  return date.getUTCFullYear();
}

export function getEntrySlug(entry: ArticleEntry) {
  const maybeSlug = 'slug' in entry ? entry.slug : undefined;
  return maybeSlug ?? entry.id.replace(/\.(md|mdx)$/i, '');
}

export function byNewest(a: ArticleEntry, b: ArticleEntry) {
  return b.data.pubDate.getTime() - a.data.pubDate.getTime();
}

export function byOldest(a: ArticleEntry, b: ArticleEntry) {
  return a.data.pubDate.getTime() - b.data.pubDate.getTime();
}

export function byLessonOrder(a: ArticleEntry, b: ArticleEntry) {
  return (a.data.order ?? Number.MAX_SAFE_INTEGER) - (b.data.order ?? Number.MAX_SAFE_INTEGER) || byOldest(a, b);
}

/** Keep course notes in timetable order without numbering the related articles as lessons. */
export function isBciLesson(entry: ArticleEntry) {
  return isBciEntry(entry) && entry.data.order !== undefined && /^第\d+节笔记/.test(entry.data.title);
}

export function byBciOrder(a: ArticleEntry, b: ArticleEntry) {
  return Number(isBciLesson(b)) - Number(isBciLesson(a)) || byLessonOrder(a, b);
}

export function isPublished(entry: ArticleEntry) {
  return !entry.data.draft;
}

export function isBciEntry(entry: ArticleEntry) {
  const slug = getEntrySlug(entry).toLowerCase();
  const title = entry.data.title.toLowerCase();
  const tags = entry.data.tags.map((tag) => tag.toLowerCase());
  return (
    slug.includes('bci') ||
    title.includes('bci') ||
    entry.data.title.includes('脑机接口') ||
    tags.includes('bci') ||
    tags.includes('脑机接口')
  );
}

export function getOrderLabel(entry: ArticleEntry, index: number) {
  const order = entry.data.order ?? index + 1;
  return String(order).padStart(2, '0');
}

export interface ArticleLink {
  href: string;
  title: string;
}

/** Earlier entry is previous, later entry is next. `entries` must already be in reading order. */
export function adjacentLinks(
  entries: ArticleEntry[],
  currentId: string,
  hrefFor: (entry: ArticleEntry) => string,
): { prev?: ArticleLink; next?: ArticleLink } {
  const index = entries.findIndex((entry) => entry.id === currentId);
  if (index < 0) return {};
  const prevEntry = entries[index - 1];
  const nextEntry = entries[index + 1];
  return {
    prev: prevEntry ? { href: hrefFor(prevEntry), title: prevEntry.data.title } : undefined,
    next: nextEntry ? { href: hrefFor(nextEntry), title: nextEntry.data.title } : undefined,
  };
}
