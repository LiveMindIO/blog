import { posts } from "../posts";

export async function GET(context) {
  const urls = ["/", ...posts.map((post) => post.url)]
    .map((path) => new URL(path, context.site).href)
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
