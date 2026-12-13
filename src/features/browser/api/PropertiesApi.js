import axios from "axios";
import { queryProperties, getProperty, getAgent } from "./localApi";

// Set VITE_API_URL in .env to use an HTTP API (e.g. `npm run start:api`
// serving db.json on http://localhost:5175). Without it the app reads the
// bundled db.json, so `npm run dev` alone is enough.
export const API_URL = import.meta.env.VITE_API_URL || "";

export function buildPropertyParams({ status, page, sort, search, filters, limit }) {
  const p = {};

  const setIf = (key, val) => {
    if (val !== "" && val !== null && val !== undefined) p[key] = String(val);
  };

  // BUY & RENT
  setIf("status", status);

  // FILTERS
  setIf("bedrooms", filters?.bedrooms);
  setIf("bathrooms", filters?.bathrooms);
  setIf("area_sqm_gte", filters?.area_sqm_gte);
  setIf("area_sqm_lte", filters?.area_sqm_lte);

  // SORT
  setIf("_sort", sort?.sort);
  setIf("_order", sort?.order ? String(sort.order).toLowerCase() : "");

  // SEARCH
  setIf("type", search?.type ? String(search.type).toUpperCase() : "");
  setIf("price_gte", search?.price_gte);
  setIf("price_lte", search?.price_lte);
  setIf("city_like", search?.city_like);

  // PAGINATION
  setIf("_limit", limit);
  setIf("_page", page);

  return p;
}

const fetchProperties = async ({
  signal,
  status,
  page,
  sort,
  search,
  filters,
  limit,
}) => {
  const params = buildPropertyParams({
    status,
    page,
    sort,
    search,
    filters,
    limit,
  });

  if (!API_URL) {
    return queryProperties(params);
  }

  return axios.get(`${API_URL}/properties`, { signal, params });
};

export async function fetchPropertyById(id) {
  if (!API_URL) return getProperty(id);
  const res = await axios.get(`${API_URL}/properties/${id}`);
  return res.data;
}

export async function fetchAgentById(id) {
  if (id === null || id === undefined) return null;
  if (!API_URL) return getAgent(id);
  const res = await axios.get(`${API_URL}/agents/${id}`);
  return res.data;
}

export default fetchProperties;
