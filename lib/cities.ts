export const cities = [
  {
    id: "prague",
    name: "Прага",
    inName: "в Праге",
    country: "cz",
    countryName: "Чехия",
    path: "/",
    currency: "CZK",
    timeZone: "Europe/Prague",
  },
  {
    id: "brno",
    name: "Брно",
    inName: "в Брно",
    country: "cz",
    countryName: "Чехия",
    path: "/cz/brno",
    currency: "CZK",
    timeZone: "Europe/Prague",
  },
  {
    id: "bratislava",
    name: "Братислава",
    inName: "в Братиславе",
    country: "sk",
    countryName: "Словакия",
    path: "/sk/bratislava",
    currency: "EUR",
    timeZone: "Europe/Bratislava",
  },
  {
    id: "warsaw",
    name: "Варшава",
    inName: "в Варшаве",
    country: "pl",
    countryName: "Польша",
    path: "/pl/warsaw",
    currency: "PLN",
    timeZone: "Europe/Warsaw",
  },
] as const;
export type City = (typeof cities)[number];
export type CityId = City["id"];
export function getCity(id: string): City {
  return cities.find((city) => city.id === id) ?? cities[0];
}
export function cityPath(city: City, section?: string) {
  return section
    ? `${city.path === "/" ? "" : city.path}/${section}`
    : city.path;
}
const currencySymbols = { CZK: "Kč", EUR: "€", PLN: "zł" } as const;

function formatPriceAmount(amount: number) {
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPrice(amount: number, city: City) {
  return `${formatPriceAmount(amount)} ${currencySymbols[city.currency]}`;
}

export function formatPriceRange(min: number, max: number, city: City) {
  if (min === 0 && max === 0) return "Бесплатно";
  if (min === max) return formatPrice(min, city);
  return `От ${formatPriceAmount(min)} до ${formatPrice(max, city)}`;
}
