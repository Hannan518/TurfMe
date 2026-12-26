import { useEffect, useState } from "react";

import { request } from "../services/api.js";
import { demoVenues } from "../data/site.js";

export default function useVenues(query) {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState({
    venues: [],
    loading: true,
    error: "",
    demo: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: "" }));
    request(`/venues?${query}`, { signal: controller.signal })
      .then((data) =>
        setState({
          venues: data.data,
          total: data.total,
          loading: false,
          error: "",
          demo: false,
        }),
      )
      .catch((error) => {
        if (error.name === "AbortError") return;
        if (import.meta.env.DEV && [0, 503].includes(error.status)) {
          const venues = filterDemoVenues(query);
          setState({ venues, loading: false, error: "", demo: true });
        } else
          setState({
            venues: [],
            loading: false,
            error: error.message,
            demo: false,
          });
      });
    return () => controller.abort();
  }, [query, retry]);
  return { ...state, retry: () => setRetry((v) => v + 1) };
}

function filterDemoVenues(query) {
  const filters = new URLSearchParams(query);
  const venues = demoVenues.filter(
    (venue) =>
      (!filters.get("sport") ||
        venue.grounds.some(
          (ground) => ground.sport === filters.get("sport"),
        )) &&
      (!filters.get("area") || venue.area === filters.get("area")) &&
      (!filters.get("search") ||
        `${venue.name} ${venue.area}`
          .toLowerCase()
          .includes(filters.get("search").toLowerCase())),
  );
  if (filters.get("sort") === "price")
    venues.sort((a, b) => a.grounds[0].hourlyRate - b.grounds[0].hourlyRate);
  return venues;
}
