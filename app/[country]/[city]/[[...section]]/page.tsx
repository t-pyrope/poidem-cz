import { getEventCounts } from "@/lib/event-counts";
import { notFound } from "next/navigation";
import { cities } from "@/lib/cities";
import { getTagPage } from "@/lib/event-tags";
import { eventPageMetadata } from "@/lib/seo";
import {
  EventsPage,
  type EventSearchParams,
} from "@/app/components/EventsPage";
import type { EventPeriod } from "@/lib/event-period";

type Params = { country: string; city: string; section?: string[] };
function resolve(params: Params) {
  const city = cities.find(
    (city) =>
      city.id !== "prague" &&
      city.id === params.city &&
      city.country === params.country,
  );
  if (!city || (params.section?.length ?? 0) > 1) notFound();
  const section = params.section?.[0];
  const period = ["today", "tomorrow", "weekend"].includes(section ?? "")
    ? (section as EventPeriod)
    : undefined;
  const tagPage = section && !period ? getTagPage(section, city) : undefined;
  if (section && !period && !tagPage) notFound();
  return { city, period, tagPage };
}
export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { city, period, tagPage } = resolve(await params);
  const when = period
    ? { today: " сегодня", tomorrow: " завтра", weekend: " на выходных" }[
        period
      ]
    : "";
  const path = tagPage?.path ?? `${city.path}${period ? `/${period}` : ""}`;
  const counts = await getEventCounts(city.id);
  const count = tagPage
    ? (counts.tags[tagPage.tag] ?? 0)
    : period
      ? counts[period]
      : counts.total;
  return {
    ...eventPageMetadata(
      path,
      `${tagPage?.title ?? `Афиша мероприятий ${city.inName}${when}`} — Пойдём`,
      tagPage?.description ??
        `Куда сходить ${city.inName}${when}? Концерты, встречи, выставки и спектакли с датами, адресами и ценами.`,
    ),
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}
export default async function CityPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<EventSearchParams>;
}) {
  return <EventsPage {...resolve(await params)} searchParams={searchParams} />;
}
