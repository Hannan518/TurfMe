import { useEffect, useState } from "react";
import { request } from "../services/api.js";

export default function useResource(path) {
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    async function load() {
      try {
        const data = await request(path, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ path, data });
      } catch (error) {
        if (!controller.signal.aborted)
          setResult({ path, issue: error.message });
      }
    }
    load();
    return () => controller.abort();
  }, [path, attempt]);

  function refresh() {
    setResult({});
    setAttempt((count) => count + 1);
  }

  // Never show the previous date's slots while another date loads.
  if (result.path !== path) return { refresh };
  return { data: result.data, issue: result.issue, refresh };
}
