import type { MarkdownInstance } from "astro";

interface Frontmatter {
  title: string;
  description: string;
  published: string;
  updated?: string;
  number: string;
  readingTime: string;
  draft?: boolean;
}

export type PostModule = MarkdownInstance<Frontmatter>;

const modules = import.meta.glob<PostModule>("./content/posts/*.md", { eager: true });

// Markdown outside src/pages has no Astro URL. Use the same slug for every consumer.
export const posts = Object.entries(modules)
  .filter(([, post]) => !post.frontmatter.draft)
  .map(([path, post]) => {
    const slug = path.slice(path.lastIndexOf("/") + 1, -".md".length);
    return { post, frontmatter: post.frontmatter, slug, url: `/posts/${slug}/` };
  })
  .sort((a, b) => Date.parse(b.frontmatter.published) - Date.parse(a.frontmatter.published));
