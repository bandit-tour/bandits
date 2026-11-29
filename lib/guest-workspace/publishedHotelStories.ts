import { workspaceOrigin } from "@/lib/workspace/client";
import type { HappeningFeedItem } from "@/lib/guest-workspace/hotelierDashboard";

type PublishedStory = {
  id?: string;
  status?: string;
  guestHeadline?: string;
  guestBody?: string;
  guestCta?: string;
  imageUrl?: string | null;
};

/** Published guest copy for one hotel. Drafts and other hotels are not returned. */
export async function loadPublishedHotelStories(slug: string): Promise<HappeningFeedItem[]> {
  const origin = workspaceOrigin();
  const hotel = slug.trim().toLowerCase();
  if (!origin || !hotel) return [];
  const res = await fetch(`${origin}/api/public/hotels/${encodeURIComponent(hotel)}/campaigns`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const json = (await res.json().catch(() => null)) as { campaigns?: PublishedStory[] } | null;
  const rows = Array.isArray(json?.campaigns) ? json.campaigns : [];
  return rows
    .filter((row) => row?.status === "published" && row.id && row.guestHeadline && row.guestBody)
    .filter((row) => !/revenue|occupancy|invoice|orchestra session/i.test(`${row.guestHeadline} ${row.guestBody}`))
    .map((row) => ({
      id: String(row.id),
      title: String(row.guestHeadline),
      detail: String(row.guestBody),
      imageUrl: typeof row.imageUrl === "string" ? row.imageUrl : "",
      module: "campaigns" as const,
      cta: String(row.guestCta || "Open"),
      contentKey: `published:${row.id}`,
      kind: "campaign" as const,
      sourceId: String(row.id),
    }));
}
