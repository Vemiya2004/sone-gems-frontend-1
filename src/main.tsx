import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setAuthTokenGetter, setBaseUrl } from "./api-client/custom-fetch";

const baseUrl = import.meta.env.VITE_API_URL || "https://api.sonegems.store";
setBaseUrl(baseUrl);
setAuthTokenGetter(() => localStorage.getItem("wg_token"));

// GitHub Pages serves directory entry points with a trailing slash.
if (/^\/admin(?:\/[^/]+)?\/$/.test(location.pathname)) {
  history.replaceState(history.state, "", location.pathname.slice(0, -1) + location.search + location.hash);
}

createRoot(document.getElementById("root")!).render(<App />);
