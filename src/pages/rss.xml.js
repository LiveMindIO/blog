import rss from "@astrojs/rss";
import { posts } from "../posts";

export async function GET(context) {
  return rss({
    title: "LiveMindIO Field Notes",
    description: "Field notes on experimental media, audience interaction, and the systems behind them.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.frontmatter.title,
      description: post.frontmatter.description,
      pubDate: new Date(post.frontmatter.published),
      link: post.url,
    })),
  });
}
