import * as constants from "../constants.mjs?v=cb6b3a5e1412";
import * as dimensions from "../dimensions.mjs?v=cb6b3a5e1412";
import { normalizeCharts } from "./state.mjs?v=cb6b3a5e1412";

const safeEncode = value => encodeURIComponent(String(value));
const DEFAULT_INTERVAL = "60";
const GITHUB_PAGES_BASE = "/charts";

const getBasePath = () => {
  const path = window.location.pathname;
  return path === GITHUB_PAGES_BASE || path.startsWith(`${GITHUB_PAGES_BASE}/`)
    ? GITHUB_PAGES_BASE
    : "";
};

const getPathCharts = () => {
  const basePath = getBasePath();
  const path = window.location.pathname.slice(basePath.length).replace(/^\/+/, "");
  if (!path || path === "index.html" || path === "404.html") return null;
  return path;
};

const parseGridSpec = raw => {
  if (!raw) return null;
  const value = raw.trim();
  const match = value.match(/^(\d+)x(\d+)$/);
  if (!match) return null;
  const x = Number(match[1]);
  const y = Number(match[2]);
  const isValid = [x, y].every(value =>
    Number.isInteger(value)
    && value >= constants.MIN_DIMENSION
    && value <= constants.MAX_DIMENSION
  );
  return isValid ? { x, y } : null;
};

const parseCompactCharts = encoded => normalizeCharts(encoded
  .split(",")
  .filter(Boolean)
  .map(part => {
    const fields = part.split(":");
    if (fields.length < 2) return null;
    return {
      exchange: decodeURIComponent(fields[0]),
      symbol: decodeURIComponent(fields[1]),
      interval: fields[2] ? decodeURIComponent(fields[2]) : DEFAULT_INTERVAL,
    };
  })
  .filter(Boolean));

const serializeChart = ({ exchange, symbol, interval }) => {
  const parts = [safeEncode(exchange), safeEncode(symbol)];
  if (String(interval) !== DEFAULT_INTERVAL) parts.push(safeEncode(interval));
  return parts.join(":");
};

export const getState = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("charts") ?? getPathCharts();
    if (!encoded) return null;
    const charts = parseCompactCharts(encoded);
    if (!charts.length) return null;
    return { charts, grid: parseGridSpec(params.get("g")) };
  } catch (err) {
    console.warn("Could not parse charts from URL:", err);
    return null;
  }
};

export const update = charts => {
  try {
    const parts = charts.map(serializeChart);
    const grid = dimensions.getGrid();
    const url = new URL(window.location.href);
    // GitHub Pages serves arbitrary chart paths through a 404 fallback.
    // Keep shared layouts on the real entry point so preview crawlers get 200.
    url.pathname = `${getBasePath()}/`;
    url.search = "";
    if (parts.length) {
      url.searchParams.set("charts", parts.join(","));
      url.searchParams.set("g", `${grid.x}x${grid.y}`);
    }
    url.hash = "";
    history.replaceState(null, "", url.toString());
  } catch (err) {
    console.warn("Could not update URL with charts:", err);
  }
};
