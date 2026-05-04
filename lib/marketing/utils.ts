import type { MagazinePost } from "@/lib/marketing/types";

export function formatMagazineDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(parsedDate);
}

export function sortMagazinePosts(posts: MagazinePost[]) {
  return [...posts].sort((leftPost, rightPost) => {
    const leftDate = new Date(leftPost.date).getTime();
    const rightDate = new Date(rightPost.date).getTime();

    return rightDate - leftDate;
  });
}
