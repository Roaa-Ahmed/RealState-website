// The assistant answers from the site's own listings. No external model and
// no API key: it reads what the visitor wrote (budget, city, rent or buy,
// bedrooms, property type) and replies with real matching listings.

import {
  filterProperties,
  getCities,
  getPropertyTypes,
  getListingCount,
} from "@/features/browser/api/localApi";
import { formatPrice, formatRent, formatArea } from "@/lib/format";

const RENT_WORDS = ["rent", "rental", "renting", "lease", "إيجار", "ايجار", "استئجار", "للإيجار"];
const BUY_WORDS = ["buy", "buying", "purchase", "sale", "for sale", "شراء", "اشتري", "أشتري", "للبيع"];

const TYPE_SYNONYMS = {
  flat: "APARTMENT",
  apartment: "APARTMENT",
  studio: "STUDIO",
  duplex: "DUPLEX",
  villa: "VILLA",
  townhouse: "TOWNHOUSE",
  "town house": "TOWNHOUSE",
  office: "OFFICE",
};

const BED_RE = /(\d+)\s*\+?\s*(?:bed|beds|bedroom|bedrooms|br|غرفة|غرف|أوض|اوض)/i;
const NUMBER_RE = /(\d[\d,.]*)\s*(million|millions|m|k|thousand|مليون|الف|ألف)?/gi;
const AREA_AFTER = /^\s*(?:2|²|sqm|sq)/i;

const hasAny = (text, words) => words.some((word) => text.includes(word));

function parseBudget(text) {
  let budget = null;

  for (const match of text.matchAll(NUMBER_RE)) {
    const raw = match[1].replace(/[,\s]/g, "");
    const multiplier = (match[2] || "").toLowerCase();
    const after = text.slice(match.index + match[0].length);

    if (multiplier === "m" && AREA_AFTER.test(after)) continue;

    let value = Number(raw);
    if (!Number.isFinite(value)) continue;

    if (["million", "millions", "m", "مليون"].includes(multiplier)) value *= 1e6;
    else if (["k", "thousand", "الف", "ألف"].includes(multiplier)) value *= 1e3;

    if (value >= 1000) budget = value;
  }

  return budget;
}

export function parseQuery(text) {
  const raw = String(text ?? "");
  const t = ` ${raw.toLowerCase()} `;

  const bedroomMatch = t.match(BED_RE);
  const bedrooms = bedroomMatch ? Number(bedroomMatch[1]) : null;

  const withoutBeds = t.replace(BED_RE, " ");

  const cities = getCities().sort((a, b) => b.length - a.length);
  const city = cities.find((name) => t.includes(name.toLowerCase())) || null;

  const types = getPropertyTypes();
  let type = types.find((name) => t.includes(name.toLowerCase())) || null;
  if (!type) {
    const synonym = Object.keys(TYPE_SYNONYMS).find((word) => t.includes(word));
    if (synonym) type = TYPE_SYNONYMS[synonym];
  }

  let status = null;
  if (hasAny(t, RENT_WORDS)) status = "FOR_RENT";
  else if (hasAny(t, BUY_WORDS)) status = "FOR_SALE";

  return {
    city,
    type,
    status,
    bedrooms,
    budget: parseBudget(withoutBeds),
  };
}

const cityList = () => getCities().join(", ");

export function helpMessage() {
  return [
    `I can search the ${getListingCount()} listings on this site for you.`,
    `Try "villa in Cairo under 5 million" or "rent in Cairo under 30k".`,
    `Cities I know: ${cityList()}.`,
  ].join("\n");
}

function describe({ city, type, status, bedrooms, budget }) {
  const parts = [];

  if (bedrooms) parts.push(`${bedrooms} bedroom`);
  if (type) parts.push(String(type).toLowerCase());
  parts.push(status === "FOR_RENT" ? "rentals" : status === "FOR_SALE" ? "properties for sale" : "properties");
  if (city) parts.push(`in ${city}`);
  if (budget) parts.push(`up to ${formatPrice(budget, "EGP")}`);

  return parts.join(" ");
}

export function answer(text) {
  const query = parseQuery(text);
  const hasFilters =
    query.city || query.type || query.status || query.bedrooms || query.budget;

  if (!hasFilters) {
    return { text: helpMessage(), listings: [] };
  }

  const byPrice = (a, b) => Number(a.price) - Number(b.price);
  const search = (status) =>
    filterProperties({
      status,
      type: query.type,
      city_like: query.city,
      price_lte: query.budget,
      bedrooms: query.bedrooms,
    }).sort(byPrice);

  let matches = search(query.status);
  let lead = null;

  // The visitor did not say rent or buy: if nothing is for sale in that
  // budget, show the rentals that fit instead of a dead end.
  if (!matches.length && !query.status) {
    const rentals = search("FOR_RENT");
    if (rentals.length) {
      matches = rentals;
      lead = `Nothing for sale fits ${describe({ ...query, status: "FOR_SALE" })}, but these rentals do. The cheapest ${Math.min(rentals.length, 4)}:`;
    }
  }

  if (!matches.length) {
    return {
      text: [
        `I couldn't find any ${describe(query)}.`,
        `There are ${getListingCount()} listings in total across ${cityList()}.`,
        `Try a higher budget or a different city.`,
      ].join(" "),
      listings: [],
    };
  }

  const top = matches.slice(0, 4);
  const intro =
    lead ||
    (matches.length === 1
      ? `I found 1 match for ${describe(query)}:`
      : `I found ${matches.length} matches for ${describe(query)}. The cheapest ${top.length}:`);

  return { text: intro, listings: top };
}

export function listingPrice(listing) {
  return listing.status === "FOR_RENT"
    ? formatRent(listing.price, listing.currency)
    : formatPrice(listing.price, listing.currency);
}

export function listingMeta(listing) {
  return [
    `${listing.bedrooms} bed`,
    `${listing.bathrooms} bath`,
    formatArea(listing.area_sqm),
  ].join(" · ");
}

// Each of these finds at least one listing in the current data.
export const SUGGESTIONS = [
  "Villa in Cairo under 5 million",
  "Studio in New Cairo",
  "Rent in Cairo under 30k",
  "Duplex in 6th of October",
];
