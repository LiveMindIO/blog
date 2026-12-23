import rss from "@astrojs/rss";

export async function GET(context) {
  const posts = Object.values(import.meta.glob("../content/posts/*.md", { eager: true }))
    .filter((post) => !post.frontmatter.draft)
    .sort((a, b) => Date.parse(b.frontmatter.published) - Date.parse(a.frontmatter.published));

  return rss({
    title: "LiveMindIO Field Notes",
    description: "How Twitch chat coaches our Melee bots and how we debug the game in Dolphin.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.frontmatter.title,
      description: post.frontmatter.description,
      pubDate: new Date(post.frontmatter.published),
      link: post.url,
    })),
  });
}
