import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setAuthTokenGetter, setBaseUrl } from "./api-client/custom-fetch";

const baseUrl = import.meta.env.VITE_API_URL || "https://api.sonegems.store";
setBaseUrl(baseUrl);
// Retire the legacy bearer session on first load after the cookie migration.
localStorage.removeItem("wg_token");
if (!localStorage.getItem("wg_session")?.startsWith("web.")) {
  for (const key of ["wg_session", "wg_user", "wg_permissions"]) localStorage.removeItem(key);
}
setAuthTokenGetter(() => localStorage.getItem("wg_session"));

// GitHub Pages serves directory entry points with a trailing slash.
if (/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/$/.test(location.pathname)) {
  history.replaceState(history.state, "", location.pathname.slice(0, -1) + location.search + location.hash);
}

createRoot(document.getElementById("root")!).render(<App />);
