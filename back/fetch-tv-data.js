const fs = require('fs');
const path = require('path');
const targetDirectory = 'front/available-markets';
const { buildCatalogue, countMarkets, retainSource } = require('../front/available-markets/catalogue.mjs');

const DELAY = 200;
const CAP = 10000;
const TYPES = ['stock', 'etf', 'futures', 'forex', 'crypto',
    'index', 'bond', 'cfd', 'warrant', 'crypto_futures'];
const PREFIXES = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');
const MAX_PREFIX_DEPTH = 4;
const PAGE_ATTEMPTS = 5;
const PAGE_RETRY_DELAY = 5000;
const EXCHANGE_ATTEMPTS = 3;
const EXCHANGE_RETRY_DELAY = 15000;
const MAX_RATE_WAIT = 15 * 60_000;

function rateWait(value) {
    if (!value) return 0;
    if (/^\d+$/.test(value.trim())) return Number(value) * 1000;
    return Math.max(0, Date.parse(value) - Date.now()) || 0;
}

class SearchCapError extends Error {}
class IncompletePageError extends Error {}

module.exports = async ({ fetch }) => {
    // Pace the entire sequential collector after a throttle, including discovery.
    const request = fetch;
    let penalty = 0, successes = 0;
    fetch = async (url, options) => {
        if (penalty) await sleep(penalty);
        const response = await request(url, options);
        if (response.status === 429) {
            penalty = Math.min(200, penalty + 50);
            successes = 0;
        } else if (response.ok && penalty && ++successes >= 1000) {
            penalty -= 50;
            successes = 0;
        }
        return response;
    };
    const t0 = Date.now();
    const previousPath = path.join(targetDirectory, 'data.json');
    const previous = fs.existsSync(previousPath)
        ? JSON.parse(fs.readFileSync(previousPath, 'utf8')) : {};

    console.log('Discovering exchanges...');
    const exchanges = await discoverExchanges(fetch);
    console.log(`Found ${exchanges.length} exchanges\n`);

    let allData = [];
    for (let i = 0; i < exchanges.length; i++) {
        const exchange = exchanges[i];
        let symbols;
        try {
            symbols = await fetchExchange(exchange, fetch);
        } catch (error) {
            if (!(error instanceof SearchCapError)) throw error;
            try { symbols = retainSource(previous, exchange); } catch { throw error; }
            if (!symbols.length) throw error;
            // Discard the entire partial exchange and retain its last complete
            // catalogue. Description searches can hit the cap even at max depth.
            console.warn(`::warning::${error.message}; retaining ${symbols.length} previously saved ${exchange} markets`);
        }
        allData = allData.concat(symbols);
        const pct = ((i + 1) / exchanges.length * 100).toFixed(0);
        console.log(`[${i + 1}/${exchanges.length}] ${exchange}: ${symbols.length} — ${allData.length} total (${pct}%)`);
    }

    ensureDirectory(targetDirectory);
    const grouped = buildCatalogue(allData);
    const count = countMarkets(grouped);
    if (!count) throw new Error('Refusing to publish an empty catalogue');
    if (Object.keys(previous).length) {
        const previousCount = countMarkets(previous);
        if (count < previousCount * 0.75) {
            throw new Error(`Refusing catalogue drop from ${previousCount} to ${count} markets`);
        }
    }
    writeFile('data.json', JSON.stringify(grouped));
    const elapsed = ((Date.now() - t0) / 1000).toFixed(0);
    console.log(`\nDone: ${count} unique markets in ${elapsed}s`);
};

// --- Recursive fetching with subdivision on cap ---

async function fetchExchange(exchange, fetch) {
    for (let attempt = 1; attempt <= EXCHANGE_ATTEMPTS; attempt++) {
        try {
            return await fetchExchangeOnce(exchange, fetch);
        } catch (error) {
            if (!(error instanceof IncompletePageError) || attempt === EXCHANGE_ATTEMPTS) throw error;
            const delay = EXCHANGE_RETRY_DELAY * attempt;
            console.log(`${error.message}; restarting ${exchange} after ${delay / 1000}s (attempt ${attempt + 1}/${EXCHANGE_ATTEMPTS})`);
            // Start with a fresh probe and discard every partial type/prefix.
            // Retrying only the empty page can mix different result snapshots.
            await sleep(delay);
        }
    }
}

async function fetchExchangeOnce(exchange, fetch) {
    await sleep(DELAY);
    const probe = await fetchPageSafe(exchange, '', '', 0, fetch);
    const total = probeTotal(probe);

    if (total === 0) {
        // Some exchanges need a type filter (e.g. crypto exchanges)
        console.log(`  ${exchange}: 0 broad results, trying by type`);
        return await fetchByTypes(exchange, '', fetch);
    }
    if (total >= CAP) {
        console.log(`  ${exchange}: ~${total} results, subdividing by type`);
        return await fetchByTypes(exchange, '', fetch);
    }
    return await paginateAll(probe, exchange, '', '', fetch);
}

async function fetchByTypes(exchange, text, fetch) {
    let all = [];
    for (const type of TYPES) {
        await sleep(DELAY);
        const probe = await fetchPageSafe(exchange, type, text, 0, fetch);
        const total = probeTotal(probe);
        if (total === 0) continue;
        if (total >= CAP) {
            console.log(`    ${exchange}/${type}: ~${total} results, subdividing by prefix`);
            all = all.concat(await fetchByPrefix(exchange, type, text, fetch));
        } else {
            all = all.concat(await paginateAll(probe, exchange, type, text, fetch));
        }
    }
    return all;
}

async function fetchByPrefix(exchange, type, text, fetch) {
    let all = [];
    for (const ch of PREFIXES) {
        const query = text + ch;
        await sleep(DELAY);
        const probe = await fetchPageSafe(exchange, type, query, 0, fetch);
        const total = probeTotal(probe);
        if (total === 0) continue;
        if (total >= CAP && query.length < MAX_PREFIX_DEPTH) {
            console.log(`    ${exchange}/${type}/${query}: ~${total} results, expanding`);
            all = all.concat(await fetchByPrefix(exchange, type, query, fetch));
        } else {
            if (total >= CAP) {
                throw new SearchCapError(`Incomplete catalogue: ${exchange}/${type}/${query} exceeds the search cap`);
            }
            all = all.concat(await paginateAll(probe, exchange, type, query, fetch));
        }
    }
    return all;
}

function probeTotal(probe) {
    if (!probe?.symbols?.length) return 0;
    return probe.symbols.length + (probe.symbols_remaining || 0);
}

async function paginateAll(firstPage, exchange, type, text, fetch) {
    let symbols = firstPage?.symbols ? [...firstPage.symbols] : [];
    let remaining = firstPage?.symbols_remaining || 0;
    let start = 50;
    while (remaining > 0) {
        await sleep(DELAY);
        const page = await fetchPageSafe(exchange, type, text, start, fetch);
        if (!page?.symbols?.length) throw new IncompletePageError(`Incomplete page: ${exchange}/${type}/${text}@${start}`);
        symbols.push(...page.symbols);
        remaining = page.symbols_remaining || 0;
        start += 50;
    }
    return symbols;
}

async function fetchPageSafe(exchange, type, text, start, fetch) {
    for (let attempt = 1; attempt <= PAGE_ATTEMPTS; attempt++) {
        try {
            return await fetchPage(exchange, type, text, start, fetch);
        } catch (err) {
            if (attempt === PAGE_ATTEMPTS) {
                throw new Error(`Failed ${exchange}/${type}/${text}@${start}: ${err.message}`);
            }
            const delay = err.status === 429
                ? Math.max(err.retryAfter, 60_000 * 2 ** (attempt - 1))
                : PAGE_RETRY_DELAY * 2 ** (attempt - 1);
            if (delay > MAX_RATE_WAIT) throw new Error('TradingView requested a longer cooldown; preserving the previous catalogue until the next scheduled run');
            console.log(`Retrying ${exchange}/${type}/${text}@${start} after ${err.message} in ${delay / 1000}s (attempt ${attempt + 1}/${PAGE_ATTEMPTS})`);
            await sleep(delay);
        }
    }
}

// --- Discovery ---

async function discoverExchanges(fetch) {
    const seen = new Set();
    for (const type of TYPES) {
        let start = 0;
        while (true) {
            const data = await fetchPageSafe('', type, '', start, fetch);
            data.symbols.forEach(s => {
                const exchange = s.prefix || s.source_id || s.exchange;
                if (typeof exchange !== 'string' || !exchange.trim()) throw new Error('Invalid exchange in response');
                seen.add(exchange);
            });
            if (!data.symbols_remaining) break;
            start += 50;
            await sleep(DELAY);
        }
        console.log(`  discovered ${seen.size} exchanges through ${type}`);
        await sleep(DELAY);
    }
    return [...seen].sort();
}

// --- Utilities ---

const sleep = ms => new Promise(r => setTimeout(r, ms));

function writeFile(fileName, content) {
    const destination = path.join(targetDirectory, fileName);
    const temporary = `${destination}.tmp`;
    try {
        fs.writeFileSync(temporary, content);
        fs.renameSync(temporary, destination);
    } finally {
        if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    }
}

function ensureDirectory(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function fetchPage(exchange, type, text, start, fetch) {
    const params = new URLSearchParams({
        text, hl: '0', exchange, lang: 'en',
        type, domain: 'production', sort_by_country: 'US'
    });
    if (start > 0) params.set('start', start);
    const url = `https://symbol-search.tradingview.com/s/?${params}`;
    const response = await fetch(url, { headers: HEADERS, signal: globalThis.AbortSignal?.timeout(30_000) });
    if (!response.ok) {
        const error = new Error(`HTTP ${response.status}`);
        error.status = response.status;
        error.retryAfter = rateWait(response.headers?.get('retry-after'));
        await response.body?.cancel().catch(() => {});
        throw error;
    }
    const data = await response.json();
    if (!Array.isArray(data?.symbols) || data.symbols_remaining !== undefined &&
        (!Number.isInteger(data.symbols_remaining) || data.symbols_remaining < 0)) {
        throw new Error('Invalid symbol response');
    }
    if (!data.symbols.length && data.symbols_remaining > 0) throw new Error('Missing results in response');
    return data;
}

const HEADERS = {
    Origin: 'https://www.tradingview.com',
    Referer: 'https://www.tradingview.com/'
};
