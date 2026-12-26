import { createContext, useContext, useEffect, useState } from "react";
import { request } from "../services/api.js";

const AccountContext = createContext({ user: null });
export const useAccount = () => useContext(AccountContext);
export function AccountProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    request("/auth/me", { signal: controller.signal })
      .then((data) => setUser(data.user))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);
  async function auth(action, values = {}) {
    const data = await request("/auth/" + action, {
      method: "POST",
      body: JSON.stringify(values),
    });
    setUser(data.user);
    setError("");
  }
  return (
    <AccountContext.Provider value={{ user, auth, loading, error }}>
      {children}
    </AccountContext.Provider>
  );
}
