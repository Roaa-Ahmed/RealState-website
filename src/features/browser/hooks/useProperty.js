import { useQuery } from "@tanstack/react-query";
import { fetchPropertyById, fetchAgentById } from "../api/PropertiesApi";

export default function usePropertyQuery(id) {
  return useQuery({
    queryKey: ["property", String(id ?? "")],
    queryFn: () => fetchPropertyById(id),
    enabled: Boolean(id),
  });
}

export function useAgentQuery(id) {
  return useQuery({
    queryKey: ["agent", String(id ?? "")],
    queryFn: () => fetchAgentById(id),
    enabled: Boolean(id),
  });
}
