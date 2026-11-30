import assert from "node:assert/strict";
import test from "node:test";

let importId = 0;

const importFresh = path => import(`${path}?test=${importId++}`);

const setupBrowser = (url = "http://localhost:3000/") => {
  const styleValues = new Map();
  const storageValues = new Map();
  let gridChangeCount = 0;

  globalThis.CustomEvent = class CustomEvent {
    constructor(type) {
      this.type = type;
    }
  };
  globalThis.window = {
    innerWidth: 1600,
    innerHeight: 900,
    location: new URL(url),
    crypto: {
      getRandomValues(values) {
        values.fill(7);
        return values;
      },
    },
    dispatchEvent(event) {
      if (event.type === "gridchange") gridChangeCount += 1;
    },
    get gridChangeCount() {
      return gridChangeCount;
    },
  };
  globalThis.history = {
    replaceState(_state, _title, nextUrl) {
      window.location = new URL(nextUrl);
    },
  };
  globalThis.localStorage = {
    getItem(key) {
      return storageValues.get(key) || null;
    },
    setItem(key, value) {
      storageValues.set(key, String(value));
    },
  };
  globalThis.document = {
    documentElement: {
      style: {
        getPropertyValue(key) {
          return styleValues.get(key) || "";
        },
        setProperty(key, value) {
          styleValues.set(key, String(value));
        },
      },
    },
    getElementById() {
      return null;
    },
  };

  return { styleValues, storageValues };
};

test("auto grid uses compact, readable layouts for common chart counts", async () => {
  setupBrowser();
  const dimensions = await importFresh("../front/dimensions.mjs");
  const expected = new Map([
    [1, { x: 1, y: 1 }],
    [2, { x: 2, y: 1 }],
    [3, { x: 2, y: 2 }],
    [4, { x: 2, y: 2 }],
    [5, { x: 3, y: 2 }],
    [6, { x: 3, y: 2 }],
    [7, { x: 4, y: 2 }],
    [8, { x: 4, y: 2 }],
    [9, { x: 3, y: 3 }],
    [10, { x: 4, y: 3 }],
    [12, { x: 4, y: 3 }],
  ]);

  for (const [count, grid] of expected) {
    assert.deepEqual(dimensions.getReasonableGrid(count), grid);
  }
});

test("setGrid can initialize quietly or notify listeners", async () => {
  const { styleValues, storageValues } = setupBrowser();
  const dimensions = await importFresh("../front/dimensions.mjs");

  dimensions.setGrid(2, 4, false);
  assert.equal(window.gridChangeCount, 0);
  assert.equal(styleValues.get("--x"), "2");
  assert.equal(styleValues.get("--y"), "4");
  assert.equal(storageValues.get("x"), "2");
  assert.equal(storageValues.get("y"), "4");

  dimensions.setGrid(3, 2);
  assert.equal(window.gridChangeCount, 1);
});

test("URL state parses path charts and short grid", async () => {
  setupBrowser("https://glipitch.github.io/charts/Binance:BTCUSDT,NYSE:DOW:240?g=2x4");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");

  const state = urlState.getState();

  assert.deepEqual(state.grid, { x: 2, y: 4 });
  assert.equal(state.charts[0].exchange, "BINANCE");
  assert.equal(state.charts[0].symbol, "BTCUSDT");
  assert.equal(state.charts[0].interval, "60");
  assert.equal(state.charts[1].exchange, "NYSE");
  assert.equal(state.charts[1].symbol, "DOW");
  assert.equal(state.charts[1].interval, "240");
});

test("URL state reads a daily chart from a crawler-friendly root query", async () => {
  setupBrowser("https://glipitch.github.io/charts/?charts=BINANCE:BTCUSDT:D&g=1x1");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");
  const state = urlState.getState();
  assert.deepEqual(state.grid, { x: 1, y: 1 });
  assert.equal(state.charts.length, 1);
  assert.equal(state.charts[0].exchange, "BINANCE");
  assert.equal(state.charts[0].symbol, "BTCUSDT");
  assert.equal(state.charts[0].interval, "D");
});

test("a compact daily chart link omits the default grid and keeps readable separators", async () => {
  setupBrowser("https://glipitch.github.io/charts/");
  const dimensions = await importFresh("../front/dimensions.mjs");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");
  dimensions.setGrid(1, 1, false);
  urlState.update([{ exchange: "BINANCE", symbol: "BTCUSDT", interval: "D" }]);
  assert.equal(window.location.href, "https://glipitch.github.io/charts/?BINANCE:BTCUSDT:D");
  const state = urlState.getState();
  assert.deepEqual(state.grid, { x: 1, y: 1 });
  assert.equal(state.charts[0].interval, "D");
  assert.equal(state.charts[0].symbol, "BTCUSDT");
});

test("compact links preserve non-default grids and hidden charts", async () => {
  setupBrowser("https://glipitch.github.io/charts/");
  const dimensions = await importFresh("../front/dimensions.mjs");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");
  const chart = { exchange: "BINANCE", symbol: "BTCUSDT", interval: "D" };
  dimensions.setGrid(1, 6, false);
  urlState.update([chart]);
  assert.equal(window.location.href, "https://glipitch.github.io/charts/?BINANCE:BTCUSDT:D&g=1x6");
  assert.deepEqual(urlState.getState().grid, { x: 1, y: 6 });
  dimensions.setGrid(1, 1, false);
  urlState.update([chart, { exchange: "NASDAQ", symbol: "AAPL", interval: "60" }]);
  assert.equal(window.location.href, "https://glipitch.github.io/charts/?BINANCE:BTCUSDT:D,NASDAQ:AAPL&g=1x1");
  assert.deepEqual(urlState.getState().grid, { x: 1, y: 1 });
  assert.equal(urlState.getState().charts.length, 2);
});

test("query layouts round-trip reserved characters without treating them as chart separators", async () => {
  for (const origin of ["https://glipitch.github.io/charts/", "http://localhost:3000/"]) {
    setupBrowser(origin);
    const dimensions = await importFresh("../front/dimensions.mjs");
    const urlState = await importFresh("../front/current-markets/url-state.mjs");
    dimensions.setGrid(2, 1, false);
    const charts = [
      { exchange: "TEST", symbol: "BTC:USDT,A+B&X%/Y?Z=#雪", interval: "D" },
      { exchange: "NASDAQ", symbol: "AAPL", interval: "60" },
    ];
    urlState.update(charts);
    assert.equal(window.location.pathname, new URL(origin).pathname);
    const state = urlState.getState();
    assert.deepEqual(state.grid, { x: 2, y: 1 });
    assert.deepEqual(state.charts.map(({ exchange, symbol, interval }) => ({ exchange, symbol, interval })), charts);
  }
});

test("URL state keeps encoded separators inside chart fields", async () => {
  setupBrowser("http://localhost:3000/Binance:BTC%3AUSDT,NYSE:DOW");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");

  const state = urlState.getState();

  assert.equal(state.charts[0].symbol, "BTC:USDT");
  assert.equal(state.charts[1].interval, "60");
});

test("URL state migrates highlighted symbols from old shared links", async () => {
  setupBrowser("http://localhost:3000/BBG:%3Cem%3EG%3C%2Fem%3ECOMIJ");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");
  assert.equal(urlState.getState().charts[0].symbol, "GCOMIJ");
});

test("URL state omits :60 when serializing default intervals", async () => {
  setupBrowser("https://glipitch.github.io/charts/Binance:OLD");
  const dimensions = await importFresh("../front/dimensions.mjs");
  const urlState = await importFresh("../front/current-markets/url-state.mjs");

  dimensions.setGrid(2, 2, false);
  urlState.update([
    { exchange: "Binance", symbol: "BTCUSDT", interval: "60" },
    { exchange: "Binance", symbol: "ETHUSDT", interval: "240" },
  ]);

  assert.equal(
    window.location.href,
    "https://glipitch.github.io/charts/?Binance:BTCUSDT,Binance:ETHUSDT:240&g=2x2",
  );
});

test("TradingView does not keep the initial page load open", async () => {
  let loadPage;
  let tradingViewScript;
  const widgetOptions = [];
  const main = {
    appendChild(element) {
      element.isConnected = true;
    },
  };

  globalThis.window = {
    addEventListener(type, listener) {
      if (type === "load") loadPage = listener;
    },
  };
  globalThis.document = {
    readyState: "loading",
    documentElement: { dataset: { theme: "dark" } },
    head: {
      appendChild(element) {
        tradingViewScript = element;
      },
    },
    querySelector(selector) {
      return selector === "main" ? main : null;
    },
    createElement(tagName) {
      const listeners = new Map();
      return {
        tagName,
        classList: { add() {} },
        setAttribute() {},
        replaceChildren() {},
        addEventListener(type, listener) {
          listeners.set(type, listener);
        },
        dispatch(type) {
          listeners.get(type)?.();
        },
      };
    },
  };

  const widget = await importFresh("../front/current-markets/widget.mjs");
  const pendingWidget = widget.addWidget({
    id: "first-load",
    exchange: "NASDAQ",
    symbol: "AAPL",
    interval: "60",
  });

  assert.equal(tradingViewScript, undefined);
  loadPage();
  await Promise.resolve();
  assert.equal(tradingViewScript.src, "https://s3.tradingview.com/tv.js");

  window.TradingView = {
    widget: function (options) {
      widgetOptions.push(options);
    },
  };
  tradingViewScript.dispatch("load");
  await pendingWidget;

  assert.equal(widgetOptions.length, 1);
  assert.equal(widgetOptions[0].symbol, "NASDAQ:AAPL");
});
