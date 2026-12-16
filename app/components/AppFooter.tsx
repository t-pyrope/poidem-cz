import { getCity, type City } from "@/lib/cities";
import { getEventCounts } from "@/lib/event-counts";
import { FooterLinks } from "@/app/components/FooterLinks";

export const AppFooter = async ({
  city = getCity("prague"),
}: {
  city?: City;
}) => {
  const counts = await getEventCounts(city.id);
  return <FooterLinks counts={counts} city={city} />;
};
