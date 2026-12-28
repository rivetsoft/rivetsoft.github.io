/**
 * The blog's categories. Every post has one (`category` in its frontmatter), shown on the post
 * and its card, with a page of its own at /blog/category/<id>/. The order here is the order of
 * the blog's filter.
 */
export const blogCategories = [
  { id: "progress", label: "Progress", description: "Where Rivetsoft is: what landed lately, and what comes next." },
  { id: "releases", label: "Releases", description: "What's new in a release, and how to get it." },
  { id: "guides", label: "Guides", description: "One thing done with Rivetsoft, step by step." },
  { id: "comparisons", label: "Comparisons", description: "Rivetsoft's apps beside other apps: how each is built, and where each fits." },
  { id: "behind-the-build", label: "Behind the build", description: "How a piece of Rivetsoft was made, and why." },
] as const;

export type BlogCategoryId = (typeof blogCategories)[number]["id"];

export const blogCategoryIds = blogCategories.map((category) => category.id) as [BlogCategoryId, ...BlogCategoryId[]];

export function blogCategory(id: string) {
  return blogCategories.find((category) => category.id === id);
}
