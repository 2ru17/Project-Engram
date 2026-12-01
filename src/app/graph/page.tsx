import { redirect } from "next/navigation";

export default async function GraphRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawFocus = Array.isArray(params?.focus) ? params.focus[0] : params?.focus;
  const target = rawFocus
    ? `/notes?view=graph&focus=${encodeURIComponent(rawFocus)}`
    : "/notes?view=graph";

  redirect(target);
}
