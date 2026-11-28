export interface BlogPostLike {
  id: string;
  data: { pubDate: Date; draft: boolean };
}

export function parseBlogEntryId(id: string): { slug: string; lang: string } {
  const separatorIndex = id.lastIndexOf('/');
  if (separatorIndex < 1) {
    throw new Error(`Blog entry "${id}" must live in src/content/blog/<slug>/<lang>.md`);
  }
  return { slug: id.slice(0, separatorIndex), lang: id.slice(separatorIndex + 1) };
}

export interface VisibilityOptions {
  includeUnpublished: boolean;
  now: Date;
}

export function selectVisiblePosts<T extends BlogPostLike>(posts: T[], lang: string, options: VisibilityOptions): T[] {
  return posts
    .filter((post) => parseBlogEntryId(post.id).lang === lang)
    .filter((post) => options.includeUnpublished || isPublished(post, options.now))
    .sort((first, second) => second.data.pubDate.getTime() - first.data.pubDate.getTime());
}

function isPublished(post: BlogPostLike, now: Date): boolean {
  return !post.data.draft && post.data.pubDate.getTime() <= now.getTime();
}

export function findMissingTranslations(posts: BlogPostLike[], langs: string[]): string[] {
  const existingIds = new Set(posts.map((post) => post.id));
  const slugs = new Set(posts.map((post) => parseBlogEntryId(post.id).slug));
  return [...slugs]
    .flatMap((slug) => langs.map((lang) => `${slug}/${lang}`))
    .filter((id) => !existingIds.has(id));
}
