// Local data source for the property listings.
//
// The project ships with db.json, which is the same data json-server serves,
// plus any listing added through the "Sell / List Property" form (kept in
// localStorage). Reading both directly means the app works with a single
// `npm run dev` (no second process, no CORS, no dead production API). If
// VITE_API_URL is set, the app talks to that HTTP API instead.

import db from "../../../../db.json";
import { getUserListings } from "@/features/listings/store";

const SEED = Array.isArray(db?.properties) ? db.properties : [];
const AGENTS = Array.isArray(db?.agents) ? db.agents : [];

const all = () => {
  const mine = getUserListings();
  return mine.length ? [...mine, ...SEED] : SEED;
};

const num = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const str = (value) =>
  value === null || value === undefined ? "" : String(value);

function sortValue(item, field) {
  const value = item[field];
  if (typeof value === "number") return value;
  if (typeof value === "string") return value.toLowerCase();
  return value ?? "";
}

function compare(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en");
}

export function filterProperties(params = {}) {
  const status = str(params.status);
  const type = str(params.type).toUpperCase();
  const city = str(params.city_like).trim().toLowerCase();
  const priceGte = num(params.price_gte);
  const priceLte = num(params.price_lte);
  const bedrooms = num(params.bedrooms);
  const bathrooms = num(params.bathrooms);
  const areaGte = num(params.area_sqm_gte);
  const areaLte = num(params.area_sqm_lte);

  return all().filter((item) => {
    if (status && item.status !== status) return false;
    if (type && str(item.type).toUpperCase() !== type) return false;
    if (
      city &&
      !`${str(item.city)} ${str(item.address)} ${str(item.title)}`
        .toLowerCase()
        .includes(city)
    ) {
      return false;
    }
    if (priceGte !== null && Number(item.price) < priceGte) return false;
    if (priceLte !== null && Number(item.price) > priceLte) return false;
    if (bedrooms !== null && Number(item.bedrooms) !== bedrooms) return false;
    if (bathrooms !== null && Number(item.bathrooms) !== bathrooms) return false;
    if (areaGte !== null && Number(item.area_sqm) < areaGte) return false;
    if (areaLte !== null && Number(item.area_sqm) > areaLte) return false;
    return true;
  });
}

function paginate(items, params = {}) {
  const limit = num(params._limit);
  const page = num(params._page);

  if (limit === null) return items;

  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(items.length / safeLimit));
  const current = page === null ? 1 : Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * safeLimit;

  return items.slice(start, start + safeLimit);
}

// Mirrors the parts of the json-server API the app relies on, so the
// axios-shaped result ({ data, headers }) is identical either way.
export function queryProperties(params = {}) {
  let items = filterProperties(params);

  const sortField = str(params._sort);
  const order = str(params._order).toLowerCase() === "desc" ? -1 : 1;
  if (sortField) {
    items = [...items].sort(
      (a, b) => compare(sortValue(a, sortField), sortValue(b, sortField)) * order
    );
  }

  const total = items.length;

  return {
    data: paginate(items, params),
    headers: { "x-total-count": String(total) },
    status: 200,
  };
}

export function getProperty(id) {
  return all().find((item) => String(item.id) === String(id)) || null;
}

export function getPropertiesByIds(ids = []) {
  const wanted = new Set(ids.map(String));
  return all().filter((item) => wanted.has(String(item.id)));
}

export function getAgent(id) {
  return AGENTS.find((agent) => String(agent.id) === String(id)) || null;
}

export function getFeaturedProperties(count = 3) {
  const items = all();
  const preferred = items.filter(
    (item) => item.badge === "premium" || item.badge === "primum"
  );
  const pool = preferred.length >= count ? preferred : items;
  return [...pool]
    .sort((a, b) => new Date(b.listed_at) - new Date(a.listed_at))
    .slice(0, count);
}

export function getCities() {
  return [...new Set(all().map((item) => item.city).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "en")
  );
}

export function getPropertyTypes() {
  return [...new Set(all().map((item) => item.type).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "en")
  );
}

// Per-city numbers for the Regions page.
export function getCityStats() {
  const map = new Map();

  all().forEach((item) => {
    const city = str(item.city).trim();
    if (!city) return;

    if (!map.has(city)) {
      map.set(city, {
        city,
        total: 0,
        sale: 0,
        rent: 0,
        fromSale: null,
        fromRent: null,
        image: null,
      });
    }

    const entry = map.get(city);
    entry.total += 1;
    if (!entry.image && item.images?.[0]) entry.image = item.images[0];

    if (item.status === "FOR_RENT") {
      entry.rent += 1;
      entry.fromRent =
        entry.fromRent === null ? Number(item.price) : Math.min(entry.fromRent, Number(item.price));
    } else {
      entry.sale += 1;
      entry.fromSale =
        entry.fromSale === null ? Number(item.price) : Math.min(entry.fromSale, Number(item.price));
    }
  });

  return [...map.values()].sort((a, b) => b.total - a.total);
}

// Rough centre of a city, taken from the listings that already sit in it.
export function getCityCenter(city) {
  const points = all()
    .filter((item) => str(item.city).toLowerCase() === str(city).toLowerCase())
    .map((item) => item.coordinates)
    .filter((c) => c && Number.isFinite(Number(c.lat)) && Number.isFinite(Number(c.lng)));

  if (!points.length) {
    return { lat: 30.0444, lng: 31.2357 }; // Cairo
  }

  const lat = points.reduce((sum, c) => sum + Number(c.lat), 0) / points.length;
  const lng = points.reduce((sum, c) => sum + Number(c.lng), 0) / points.length;

  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

export function getListingCount() {
  return all().length;
}
