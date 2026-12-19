import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

/** Legacy route — canonical post search is `/community`. */
export default async function PostsSearchRedirectPage({
  searchParams,
}: PageProps) {
  const sp = await searchParams;
  const next = new URLSearchParams();
  const q = first(sp.q).trim();
  const hashtag = first(sp.hashtag).trim().replace(/^#/, "");
  const sort = first(sp.sort).trim();
  const spaceId = first(sp.spaceId).trim();

  if (q) next.set("q", q);
  if (hashtag) next.set("hashtag", hashtag);
  if (sort === "top" || sort === "latest") next.set("sort", sort);
  if (spaceId) next.set("spaceId", spaceId);

  const qs = next.toString();
  redirect(qs ? `/community?${qs}` : "/community");
}