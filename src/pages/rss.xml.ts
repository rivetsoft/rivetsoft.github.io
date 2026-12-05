import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

import { blogCategory } from "../data/blog";

export async function GET(context) {
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
  return rss({
    title: "Rivetsoft",
    description: "Notes from Rivetsoft: progress, releases, guides and comparisons for the Rivet Linux desktop and its apps.",
    site: "https://rivetsoft.github.io",
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/blog/${post.id}/`,
      categories: [blogCategory(post.data.category)?.label ?? post.data.category, ...post.data.keywords],
    })),
    customData: `<language>en-us</language>`,
    trailingSlash: true,
  });
}
