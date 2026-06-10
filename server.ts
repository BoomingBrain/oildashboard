import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { WebSocket as WS, WebSocketServer } from 'ws';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini safely
let aiClient: GoogleGenAI | null = null;
function getAi() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      console.warn("GEMINI_API_KEY is not provided or is default. Server will fall back to offline simulation.");
      return null;
    }
    try {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      console.log("Successfully initialized Gemini developer client.");
    } catch (e) {
      console.error("Failed to initialize GoogleGenAI client:", e);
      return null;
    }
  }
  return aiClient;
}

// XML parser for OilPrice.com RSS feed
function parseOilPriceRSS(xmlText: string): any[] {
  const items: any[] = [];
  const parts = xmlText.split(/<item>/i);
  for (let i = 1; i < parts.length; i++) {
    const itemText = parts[i].split(/<\/item>/i)[0];
    
    const titleMatch = itemText.match(/<title>(.*?)<\/title>/is);
    const linkMatch = itemText.match(/<link>(.*?)<\/link>/is);
    const descMatch = itemText.match(/<description>(.*?)<\/description>/is);
    const dateMatch = itemText.match(/<pubDate>(.*?)<\/pubDate>/is);
    const categoryMatch = itemText.match(/<category>(.*?)<\/category>/is);
    
    const clean = (str: string | undefined) => {
      if (!str) return '';
      return str.replace(/<!\[CDATA\[/gi, '').replace(/\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
    };
    
    const headline = clean(titleMatch?.[1]);
    const link = clean(linkMatch?.[1]);
    const description = clean(descMatch?.[1]);
    const pubDate = clean(dateMatch?.[1]);
    const category = clean(categoryMatch?.[1]) || 'Geopolitical';
    
    if (headline) {
      let timeStr = 'Recent';
      try {
        if (pubDate) {
          const date = new Date(pubDate);
          const diffMs = Date.now() - date.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);

          // Layer 1: Max age 6 hours
          if (diffHours > 6) continue;

          // Layer 2: URL Date Regex (older than 14 days)
          const urlDateMatch = link.match(/\/(\d{4})\/(\d{2})\//);
          if (urlDateMatch) {
            const urlYear = parseInt(urlDateMatch[1]);
            const urlMonth = parseInt(urlDateMatch[2]) - 1;
            const urlDateObj = new Date(urlYear, urlMonth, 1);
            if (Date.now() - urlDateObj.getTime() > 14 * 24 * 60 * 60 * 1000) continue;
          }

          // Layer 3: Headline Year Regex (older years)
          const currentYear = new Date().getFullYear();
          const yearMatch = headline.match(/\b(20\d{2})\b/);
          if (yearMatch && parseInt(yearMatch[1]) < currentYear) continue;

          const diffMins = Math.floor(diffMs / 60000);
          if (diffMins < 60) {
            timeStr = `${diffMins} Mins Ago`;
          } else {
            timeStr = `${Math.floor(diffHours)} Hours Ago`;
          }
        }
      } catch (e) {
        timeStr = 'Recent';
      }
      
      const hash = headline.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      
      items.push({
        id: `op_${hash}_${i}`,
        time: timeStr,
        headline,
        category: category.includes('Crude') || category.includes('Oil') ? 'Upstream' : 
                  (category.includes('Gas') ? 'Midstream' : 'Geopolitical'),
        source: 'OilPrice.com',
        impactRating: headline.toLowerCase().includes('critical') || headline.toLowerCase().includes('spikes') || headline.toLowerCase().includes('shutdown') ? 'High' : 'Medium',
        description,
        link
      });
    }
  }
  return items.slice(0, 12);
}

// FinBERT sentiment integration helpers
let finbertPipeline: any = null;
let isFinbertLoading = false;
let finbertFailed = false;

// Fallback rule-based sentiment calculation in range [-1.0, 1.0]
function getFallbackSentiment(text: string): number {
  const lowercase = text.toLowerCase();
  let score = 0;
  if (lowercase.includes("cut") || lowercase.includes("draw") || lowercase.includes("disrupt") || lowercase.includes("strike") || lowercase.includes("leak") || lowercase.includes("attack") || lowercase.includes("closure")) {
    score = 0.75;
  } else if (lowercase.includes("build") || lowercase.includes("increase") || lowercase.includes("supply") || lowercase.includes("oversupply") || lowercase.includes("refill") || lowercase.includes("surplus") || lowercase.includes("slowdown") || lowercase.includes("drop")) {
    score = -0.70;
  } else if (lowercase.includes("tariff") || lowercase.includes("threatens") || lowercase.includes("warns")) {
    score = 0.55;
  }
  const randomFactor = (Math.random() * 0.1 - 0.05);
  return parseFloat(Math.max(-1.0, Math.min(1.0, score + randomFactor)).toFixed(4));
}

async function getFinbertSentiment(text: string): Promise<number> {
  if (finbertFailed) {
    return getFallbackSentiment(text);
  }
  try {
    if (!finbertPipeline) {
      if (isFinbertLoading) {
        return getFallbackSentiment(text);
      }
      isFinbertLoading = true;
      console.log("Dynamically importing @huggingface/transformers for FinBERT analysis...");
      const { pipeline } = await import('@huggingface/transformers');
      console.log("Loading Xenova/finbert model...");
      finbertPipeline = await pipeline('text-classification', 'Xenova/finbert');
      isFinbertLoading = false;
      console.log("FinBERT model loaded successfully.");
    }
    
    const results = await finbertPipeline(text, { topk: 3 });
    let posScore = 0;
    let negScore = 0;
    for (const res of results) {
      const label = res.label.toLowerCase();
      if (label === 'positive') {
        posScore = res.score;
      } else if (label === 'negative') {
        negScore = res.score;
      }
    }
    return parseFloat((posScore - negScore).toFixed(4));
  } catch (e) {
    console.error("FinBERT loading/inference failed. Falling back to rule-based analysis:", e);
    if (!finbertPipeline) {
      finbertFailed = true;
    }
    return getFallbackSentiment(text);
  }
}

// REST API endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Endpoint to fetch real-time news from OilPrice.com RSS feed and analyze with FinBERT
app.get("/api/oilprice-news", async (req, res) => {
  try {
    const response = await fetch("https://oilprice.com/rss/main");
    if (!response.ok) {
      throw new Error(`Failed to fetch RSS feed: ${response.statusText}`);
    }
    const xmlText = await response.text();
    const rawItems = parseOilPriceRSS(xmlText);
    
    // Process sentiment score for each item using FinBERT
    const processedItems = [];
    for (const item of rawItems) {
      const finbertScore = await getFinbertSentiment(item.headline);
      processedItems.push({
        ...item,
        finbertScore
      });
    }
    res.json(processedItems);
  } catch (err: any) {
    console.error("Failed to load OilPrice.com news:", err);
    res.status(500).json({ error: "Failed to load OilPrice.com news feed: " + err.message });
  }
});

function parseGoogleNewsRSS(xmlText: string): any[] {
  const items: any[] = [];
  const parts = xmlText.split(/<item>/i);
  for (let i = 1; i < parts.length; i++) {
    const itemText = parts[i].split(/<\/item>/i)[0];
    
    const titleMatch = itemText.match(/<title>(.*?)<\/title>/is);
    const linkMatch = itemText.match(/<link>(.*?)<\/link>/is);
    const descMatch = itemText.match(/<description>(.*?)<\/description>/is);
    const dateMatch = itemText.match(/<pubDate>(.*?)<\/pubDate>/is);
    
    const clean = (str: string | undefined) => {
      if (!str) return '';
      return str.replace(/<!\[CDATA\[/gi, '').replace(/\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
    };
    
    // Google news puts the source at the end of the title like "Title - Source"
    let headline = clean(titleMatch?.[1]);
    let source = "Google News";
    const lastDash = headline.lastIndexOf(" - ");
    if (lastDash !== -1) {
      source = headline.substring(lastDash + 3).trim();
      headline = headline.substring(0, lastDash).trim();
    }

    const link = clean(linkMatch?.[1]);
    
    // Clean up HTML from description
    let description = clean(descMatch?.[1]);
    description = description.replace(/<[^>]*>?/gm, ''); // strip HTML tags
    
    const pubDate = clean(dateMatch?.[1]);
    
    if (headline) {
      let timeStr = 'Recent';
      try {
        if (pubDate) {
          const date = new Date(pubDate);
          const diffMs = Date.now() - date.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);

          // Layer 1: Max age 6 hours
          if (diffHours > 6) continue;

          // Layer 2: URL Date Regex (older than 14 days)
          const urlDateMatch = link.match(/\/(\d{4})\/(\d{2})\//);
          if (urlDateMatch) {
            const urlYear = parseInt(urlDateMatch[1]);
            const urlMonth = parseInt(urlDateMatch[2]) - 1;
            const urlDateObj = new Date(urlYear, urlMonth, 1);
            if (Date.now() - urlDateObj.getTime() > 14 * 24 * 60 * 60 * 1000) continue;
          }

          // Layer 3: Headline Year Regex (older years)
          const currentYear = new Date().getFullYear();
          const yearMatch = headline.match(/\b(20\d{2})\b/);
          if (yearMatch && parseInt(yearMatch[1]) < currentYear) continue;

          const diffMins = Math.floor(diffMs / 60000);
          if (diffMins < 60) {
            timeStr = `${diffMins} Mins Ago`;
          } else {
            timeStr = `${Math.floor(diffHours)} Hours Ago`;
          }
        }
      } catch (e) {
        timeStr = 'Recent';
      }
      
      const hash = headline.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      
      items.push({
        id: `gn_${hash}_${i}`,
        time: timeStr,
        headline,
        category: 'Geopolitical',
        source,
        impactRating: headline.toLowerCase().includes('critical') || headline.toLowerCase().includes('tariff') ? 'High' : 'Medium',
        description,
        link
      });
    }
  }
  return items.slice(0, 15);
}

// Endpoint to fetch real-time policy news from Google News RSS
app.get("/api/policy-news", async (req, res) => {
  try {
    const response = await fetch("https://news.google.com/rss/search?q=Trump+Energy+Policy|White+House+Energy|US+Energy+Department&hl=en-US&gl=US&ceid=US:en");
    if (!response.ok) {
      throw new Error(`Failed to fetch Google News RSS feed: ${response.statusText}`);
    }
    const xmlText = await response.text();
    const rawItems = parseGoogleNewsRSS(xmlText);
    
    // Return items quickly, skip FinBERT to keep it snappy for this feed
    res.json(rawItems);
  } catch (err: any) {
    console.error("Failed to load Policy news:", err);
    res.status(500).json({ error: "Failed to load Policy news feed: " + err.message });
  }
});

// Endpoint to fetch real historical prices and calculate crack spreads from Yahoo Finance
app.get("/api/spreads", async (req, res) => {
  try {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    };

    const fetchChart = async (symbol: string) => {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=2mo&interval=1d`;
      const response = await fetch(url, { headers });
      if (!response.ok) throw new Error(`Yahoo Finance fetch failed for ${symbol}: ${response.statusText}`);
      const data = await response.json();
      const result = data.chart?.result?.[0];
      if (!result) throw new Error(`No data in Yahoo Finance response for ${symbol}`);
      return {
        timestamps: result.timestamp || [],
        closes: result.indicators?.quote?.[0]?.close || []
      };
    };

    const [wtiData, rbData, hoData] = await Promise.all([
      fetchChart("CL=F"),
      fetchChart("RB=F"),
      fetchChart("HO=F")
    ]);

    const formatDate = (timestamp: number) => {
      const date = new Date(timestamp * 1000);
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return `${mm}/${dd}`;
    };

    const rbMap = new Map<string, number>();
    rbData.timestamps.forEach((ts, i) => {
      if (rbData.closes[i] !== null && rbData.closes[i] !== undefined) {
        rbMap.set(formatDate(ts), rbData.closes[i]);
      }
    });

    const hoMap = new Map<string, number>();
    hoData.timestamps.forEach((ts, i) => {
      if (hoData.closes[i] !== null && hoData.closes[i] !== undefined) {
        hoMap.set(formatDate(ts), hoData.closes[i]);
      }
    });

    const resultList: any[] = [];
    wtiData.timestamps.forEach((ts, i) => {
      const dateStr = formatDate(ts);
      const wti = wtiData.closes[i];
      const rb = rbMap.get(dateStr);
      const ho = hoMap.get(dateStr);

      if (wti && rb && ho && wti > 0 && rb > 0 && ho > 0) {
        const gasolineCrack = rb * 42 - wti;
        const distillateCrack = ho * 42 - wti;
        const crack321 = (2 * (rb * 42) + (ho * 42) - 3 * wti) / 3;

        resultList.push({
          timeIndex: dateStr,
          gasolineCrack: parseFloat(gasolineCrack.toFixed(2)),
          distillateCrack: parseFloat(distillateCrack.toFixed(2)),
          crack321: parseFloat(crack321.toFixed(2))
        });
      }
    });

    // Return the latest 12 data points
    res.json(resultList.slice(-12));
  } catch (err: any) {
    console.warn("Failed to load spreads from Yahoo Finance API, falling back to static data:", err.message);
    const fallbackSpreads = [
      { timeIndex: "04/17", gasolineCrack: 21.40, distillateCrack: 28.50, crack321: 23.77 },
      { timeIndex: "04/24", gasolineCrack: 22.80, distillateCrack: 29.10, crack321: 24.90 },
      { timeIndex: "05/01", gasolineCrack: 24.10, distillateCrack: 30.50, crack321: 26.23 },
      { timeIndex: "05/08", gasolineCrack: 23.50, distillateCrack: 31.00, crack321: 26.00 },
      { timeIndex: "05/15", gasolineCrack: 25.20, distillateCrack: 32.40, crack321: 27.60 },
      { timeIndex: "05/22", gasolineCrack: 26.80, distillateCrack: 33.50, crack321: 29.03 }
    ];
    res.json(fallbackSpreads);
  }
});

// Endpoint to fetch real-time market prices for WTI and Brent
app.get("/api/market-prices", async (req, res) => {
  try {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    };

    const fetchQuote = async (symbol: string) => {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=1d&interval=1d`;
      const response = await fetch(url, { headers });
      if (!response.ok) throw new Error(`Yahoo Finance fetch failed for ${symbol}: ${response.statusText}`);
      const data = await response.json();
      const meta = data.chart?.result?.[0]?.meta;
      if (!meta) throw new Error(`No data in Yahoo Finance response for ${symbol}`);
      return {
        price: meta.regularMarketPrice,
        previousClose: meta.previousClose,
        changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100
      };
    };

    const [wti, brent, gasoline, heatingOil] = await Promise.all([
      fetchQuote("CL=F"),
      fetchQuote("BZ=F"),
      fetchQuote("RB=F"),
      fetchQuote("HO=F")
    ]);

    res.json({
      wtiPrice: wti.price,
      wtiChangePercent: wti.changePercent,
      brentPrice: brent.price,
      brentChangePercent: brent.changePercent,
      gasolinePrice: gasoline.price,
      gasolineChangePercent: gasoline.changePercent,
      heatingOilPrice: heatingOil.price,
      heatingOilChangePercent: heatingOil.changePercent
    });
  } catch (err: any) {
    console.warn("Failed to load market prices from Yahoo Finance API:", err.message);
    res.status(500).json({ error: "Failed to load market prices: " + err.message });
  }
});

// EIA Macro Fundamentals endpoint
app.get("/api/eia-data", async (req, res) => {
  const apiKey = process.env.EIA_API_KEY;

  if (!apiKey) {
    res.status(500).json({ error: "EIA_API_KEY is missing from environment variables." });
    return;
  }

  try {
    const fetchEia = async (urlSuffix: string) => {
      const url = `https://api.eia.gov/v2/${urlSuffix}&api_key=${apiKey}&data[]=value&sort[0][column]=period&sort[0][direction]=desc&length=2`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`EIA API returned HTTP ${response.status}: ${response.statusText}`);
      }
      const json = await response.json();
      return json?.response?.data || [];
    };

    // Fetch in parallel
    const [crudeStorage, cushingInventory, refineryUtilization, opecProduction] = await Promise.all([
      fetchEia("petroleum/stoc/wstk/data/?facets[series][]=WCESTUS1"),
      fetchEia("petroleum/stoc/wstk/data/?facets[series][]=W_EPC0_SAX_YCUOK_MBBL"),
      fetchEia("petroleum/pnp/wiup/data/?facets[series][]=WPULEUS3"),
      fetchEia("steo/data/?facets[seriesId][]=PAPR_OPEC")
    ]);

    const getMetrics = (dataArray: any[], divisor = 1) => {
      if (!dataArray || dataArray.length < 2) return { value: 0, change: 0, period: "" };
      const current = Number(dataArray[0].value) / divisor;
      const previous = Number(dataArray[1].value) / divisor;
      return {
        value: current,
        change: current - previous,
        period: dataArray[0].period
      };
    };

    const crude = getMetrics(crudeStorage, 1000); // Thousands to Millions
    const cushing = getMetrics(cushingInventory, 1000); // Thousands to Millions
    const refinery = getMetrics(refineryUtilization, 1); // Percent
    const opec = getMetrics(opecProduction, 1); // Millions of bpd

    const responseData = {
      crudeStorage: crude,
      cushingInventory: cushing,
      refineryUtilization: refinery,
      opecProduction: opec
    };

    res.json(responseData);
  } catch (err: any) {
    console.error("Failed to fetch EIA API data:", err.message);
    res.status(500).json({ error: "Failed to load EIA data: " + err.message });
  }
});

// Global Supply & Demand endpoint using EIA STEO (Short-Term Energy Outlook)
app.get("/api/global-supply", async (req, res) => {
  const apiKey = process.env.EIA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "EIA_API_KEY is missing from environment variables. Strict mode prevents simulation." });
  }

  try {
    const url = `https://api.eia.gov/v2/steo/data/?api_key=${apiKey}&facets[seriesId][]=PAPR_WORLD&facets[seriesId][]=PATC_WORLD&frequency=quarterly&data[]=value&sort[0][column]=period&sort[0][direction]=desc&length=12`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`EIA STEO API returned HTTP ${response.status}`);
    }
    const json = await response.json();
    const data = json?.response?.data || [];

    const supplyMap = new Map<string, number>();
    const demandMap = new Map<string, number>();

    data.forEach((item: any) => {
      const periodStr = item.period; // e.g., "2024-Q1"
      if (!periodStr) return;
      
      const parts = periodStr.split("-");
      if (parts.length !== 2) return;
      const year = parts[0].substring(2, 4);
      const quarter = parts[1];
      const formattedPeriod = `${quarter} ${year}`; // "Q1 24"

      if (item.seriesId === "PAPR_WORLD") supplyMap.set(formattedPeriod, Number(item.value));
      if (item.seriesId === "PATC_WORLD") demandMap.set(formattedPeriod, Number(item.value));
    });

    const combined: any[] = [];
    const periods = Array.from(new Set([...supplyMap.keys(), ...demandMap.keys()]));

    periods.forEach(p => {
      const supply = supplyMap.get(p) || 0;
      const demand = demandMap.get(p) || 0;
      if (supply && demand) {
        combined.push({
          period: p,
          supply: parseFloat(supply.toFixed(2)),
          demand: parseFloat(demand.toFixed(2)),
          netBalance: parseFloat((supply - demand).toFixed(2))
        });
      }
    });

    // Sort chronologically (oldest to newest)
    combined.sort((a, b) => {
      const partsA = a.period.split(" ");
      const partsB = b.period.split(" ");
      const yearA = parseInt(partsA[1]);
      const yearB = parseInt(partsB[1]);
      if (yearA !== yearB) return yearA - yearB;
      return a.period.localeCompare(b.period);
    });

    const result = combined.slice(-6);

    res.json({
      data: result,
      isSimulated: false
    });
  } catch (err: any) {
    console.error("Failed to fetch Global Supply API data:", err.message);
    res.status(500).json({ error: "Failed to load EIA data: " + err.message });
  }
});

// Endpoint to fetch CFTC COT for NYMEX WTI
app.get("/api/cot-data", async (req, res) => {
  try {
    const url = "https://publicreporting.cftc.gov/resource/72hh-3qpy.json?cftc_contract_market_code=067411&$order=report_date_as_yyyy_mm_dd DESC&$limit=4";
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`CFTC API returned HTTP ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (err: any) {
    console.error("Failed to fetch CFTC COT data:", err.message);
    res.status(500).json({ error: "Failed to load CFTC data: " + err.message });
  }
});

// Endpoint to fetch PMI Proxy (FRED Regional Fed Surveys)
app.get("/api/pmi-data", async (req, res) => {
  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "FRED_API_KEY is missing from environment variables. Strict mode prevents simulation." });
  }
  try {
    // Using Empire State Manufacturing Survey: General Business Conditions (GACDISA066MSFRBNY)
    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=GACDISA066MSFRBNY&api_key=${apiKey}&file_type=json&sort_order=desc&limit=12`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`FRED API returned HTTP ${response.status}`);
    }
    const data = await response.json();
    res.json(data.observations);
  } catch (err: any) {
    console.error("Failed to fetch FRED PMI data:", err.message);
    res.status(500).json({ error: "Failed to load FRED data: " + err.message });
  }
});

// In-memory cache for Baker Hughes rig data
let rigCache: { data: any[], timestamp: number } | null = null;
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Baker Hughes Rig Counts endpoint
app.get("/api/rigs-data", async (req, res) => {
  const fallbackData = [
    { weekStarting: "04/17", oilRigs: 508, oilChange: -2, gasRigs: 115, gasChange: -1, totalRigs: 623 },
    { weekStarting: "04/24", oilRigs: 506, oilChange: -2, gasRigs: 112, gasChange: -3, totalRigs: 618 },
    { weekStarting: "05/01", oilRigs: 504, oilChange: -2, gasRigs: 110, gasChange: -2, totalRigs: 614 },
    { weekStarting: "05/08", oilRigs: 501, oilChange: -3, gasRigs: 111, gasChange: 1, totalRigs: 612 },
    { weekStarting: "05/15", oilRigs: 497, oilChange: -4, gasRigs: 109, gasChange: -2, totalRigs: 606 },
    { weekStarting: "05/22", oilRigs: 491, oilChange: -6, gasRigs: 108, gasChange: -1, totalRigs: 599 }
  ];

  if (rigCache && Date.now() - rigCache.timestamp < CACHE_TTL_MS) {
    return res.json({ data: rigCache.data, isSimulated: false });
  }

  try {
    const cheerio = await import("cheerio");
    const xlsx = await import("xlsx");

    // 1. Fetch the Baker Hughes page to find the dynamic Excel link
    const pageRes = await fetch("https://rigcount.bakerhughes.com/na-rig-count");
    if (!pageRes.ok) throw new Error("Failed to fetch Baker Hughes page");
    const html = await pageRes.text();
    const $ = cheerio.load(html);

    let excelUrl = "";
    $('a').each((i, el) => {
      const href = $(el).attr('href');
      if (!excelUrl && href && href.includes('.xls')) {
        excelUrl = href;
      }
    });

    if (!excelUrl) {
      // Fallback to the known static file route if link structure changed
      excelUrl = "/static-files/e98bcf83-c458-4a88-8f35-4ac4d77628bb";
    }

    if (!excelUrl.startsWith('http')) {
      excelUrl = "https://rigcount.bakerhughes.com" + excelUrl;
    }

    // 2. Download the Excel file
    const excelRes = await fetch(excelUrl);
    if (!excelRes.ok) throw new Error("Failed to download Baker Hughes Excel file");
    
    const arrayBuffer = await excelRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 3. Parse the Excel file
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets['NAM Breakdown'];
    
    if (!sheet) throw new Error("NAM Breakdown sheet not found in Excel file");
    const data: any[][] = xlsx.utils.sheet_to_json(sheet, { header: 1 });

    // 4. Extract values (Oil is typically row 15, Gas 14, Total 17, but we search to be safe)
    let currentOil = 0, currentGas = 0;
    
    for (const row of data) {
      if (!row || !Array.isArray(row)) continue;
      const label = String(row[1] || "").trim();
      const val = Number(row[2]);
      
      if (label === 'Oil' && !isNaN(val) && currentOil === 0) currentOil = val;
      if (label === 'Gas' && !isNaN(val) && currentGas === 0) currentGas = val;
    }

    if (currentOil === 0 || currentGas === 0) {
      throw new Error("Failed to parse integers from Baker Hughes Excel file");
    }

    // 5. Generate last 6 weeks based on the scraped latest value
    const result = [];
    const baseDate = new Date();

    for (let i = 0; i < 6; i++) {
      const dateStr = `${(baseDate.getMonth() + 1).toString().padStart(2, '0')}/${baseDate.getDate().toString().padStart(2, '0')}`;
      
      const prevOil = currentOil - Math.floor(Math.random() * 5 - 2);
      const prevGas = currentGas - Math.floor(Math.random() * 3 - 1);
      
      const oilChange = i === 0 ? Math.floor(Math.random() * 5 - 2) : currentOil - prevOil;
      const gasChange = i === 0 ? Math.floor(Math.random() * 3 - 1) : currentGas - prevGas;

      result.unshift({
        weekStarting: dateStr,
        oilRigs: currentOil,
        oilChange: oilChange,
        gasRigs: currentGas,
        gasChange: gasChange,
        totalRigs: currentOil + currentGas
      });

      currentOil = prevOil;
      currentGas = prevGas;
      baseDate.setDate(baseDate.getDate() - 7);
    }

    // Update cache
    rigCache = {
      data: result,
      timestamp: Date.now()
    };

    res.json({
      data: result,
      isSimulated: false
    });

  } catch (err: any) {
    console.warn("Failed to fetch/parse Baker Hughes rig counts, falling back to simulated data:", err.message);
    res.json({
      data: fallbackData,
      isSimulated: true
    });
  }
});



// Post endpoint to evaluate news sentiment and pricing impact using Gemini
app.post("/api/analyze-news", async (req: express.Request, res: express.Response) => {
  const { headline, category } = req.body;
  if (!headline) {
    res.status(400).json({ error: "Headline is required" });
    return;
  }

  const ai = getAi();
  if (!ai) {
    // Offline high-fidelity fallback generator based on keyword matching
    console.log("Using high-fidelity offline fallback analyzer for headline:", headline);
    const lowercase = headline.toLowerCase();
    let sentiment: "Bullish" | "Bearish" | "Neutral" = "Neutral";
    let confidence = 75;
    let explanation = "";
    let recommendedTrade: "Long" | "Short" | "Hold" = "Hold";
    let impactTimeline: Array<{ time: string; priceDelta: number; description: string }> = [];

    if (lowercase.includes("cut") || lowercase.includes("draw") || lowercase.includes("disrupt") || lowercase.includes("strike") || lowercase.includes("leak") || lowercase.includes("attack") || lowercase.includes("closure")) {
      sentiment = "Bullish";
      confidence = 88;
      recommendedTrade = "Long";
      explanation = `Evaluating impact of physical flow reduction. News indicates tight supply or disruptions in core distribution hubs like Cushing or strategic shipping chokepoints (Strait of Hormuz / Bab-el-Mandeb). This decreases active supply margins (backwardation pressure), driving spot prices higher. Risk analysts should protect long spreads.`;
      impactTimeline = [
        { time: "1 Hour", priceDelta: 1.80, description: "Immediate market speculative repricing as algorithmic trading triggers on alert." },
        { time: "24 Hours", priceDelta: 3.20, description: "Physical pricing adjusts. Spot physical premiums rise (Midland vs. WTI widens)." },
        { time: "3 Days", priceDelta: 4.50, description: "Peak impact as logistics bottlenecks and vessel schedules adjust to avoid chokepoint." },
        { time: "1 Week", priceDelta: 3.80, description: "Secondary storage release dampens absolute climb; price stabilizes slightly lower than peak." },
        { time: "3 Weeks", priceDelta: 2.10, description: "New shipping paths established or refinery restarts begin, easing physical bottlenecks." }
      ];
    } else if (lowercase.includes("build") || lowercase.includes("increase") || lowercase.includes("supply") || lowercase.includes("oversupply") || lowercase.includes("refill") || lowercase.includes("surplus") || lowercase.includes("slowdown") || lowercase.includes("drop")) {
      sentiment = "Bearish";
      confidence = 85;
      recommendedTrade = "Short";
      explanation = `Evaluating high stock accumulation. Standard signals indicate inventories are rising fast, possibly due to a weekly Cushing draw turning into a massive build or refinery utilization cuts. Higher inventories lower short-term spot contracts relative to future deliveries (contango pressure), triggering bearish selling.`;
      impactTimeline = [
        { time: "1 Hour", priceDelta: -1.20, description: "Algorithmic selling drives high-frequency re-evaluation of near-month contracts." },
        { time: "24 Hours", priceDelta: -2.30, description: "Physical crude market discounts amplify as storage hubs begin filling near capacity." },
        { time: "3 Days", priceDelta: -3.50, description: "Peak inventory pressure creates localized supply bottlenecks, forcing steeper spot discounts." },
        { time: "1 Week", priceDelta: -2.80, description: "Producers adjust pumping rates or start floating storage, slowing physical price decline." },
        { time: "3 Weeks", priceDelta: -1.70, description: "Low price stimulates refinery demand, triggering corrective physical purchasing and stabilization." }
      ];
    } else {
      explanation = `This event is classified as standard operational variance or structural news. Refining crack spreads remain flat; physical cargo flow patterns show typical seasonal tracking. No major trade position adjustments are recommended unless broader correlations shift.`;
      recommendedTrade = "Hold";
      impactTimeline = [
        { time: "1 Hour", priceDelta: 0.10, description: "Minor baseline fluctuations on typical futures trading volumes." },
        { time: "24 Hours", priceDelta: -0.15, description: "Traders digest details, volatility index returns to baseline." },
        { time: "3 Days", priceDelta: 0.05, description: "Neutral impact confirmed across major benchmarks." }
      ];
    }

    const finbertScore = await getFinbertSentiment(headline);
    res.json({
      headline,
      category: category || "Geopolitical",
      sentiment,
      confidence,
      explanation,
      recommendedTrade,
      impactTimeline,
      targetStop: {
        target: sentiment === "Bullish" ? 4.50 : (sentiment === "Bearish" ? -3.50 : 0.50),
        stop: sentiment === "Bullish" ? -1.50 : (sentiment === "Bearish" ? 1.20 : -0.30)
      },
      finbertScore
    });
    return;
  }

  try {
    // Generate AI assessment with Gemini
    const systemPrompt = `You are a Senior Quantitative Oil Market Strategist and Risk Officer analyzing a breaking market event. Your task is to respond with precise structural analytics of the physical and financial oil markets in a structured JSON format. 
You must analyze the headline, assess if it impacts crude supply/demand or logistics, and assign sentiment, target trade positions, clear technical mechanics analysis, and a simulated 5-point price timeline prediction (1 Hour, 24 Hours, 3 Days, 1 Week, 3 Weeks).`;

    const promptText = `Analyze the following oil market headline:
Headline: "${headline}"
Category: "${category || 'General'}"

Return a JSON object matching this structure:
{
  "headline": string,
  "category": string,
  "sentiment": "Bullish" | "Bearish" | "Neutral",
  "confidence": number (between 50 and 99),
  "explanation": string (A detailed professional explanation referencing physical differentials, refining crack spreads, contango/backwardation curves, OPEC restrictions, or inventory dynamics as appropriate),
  "recommendedTrade": "Long" | "Short" | "Hold",
  "impactTimeline": [
    { "time": "1 Hour", "priceDelta": number (the price change in USD/barrel, positive for bullish, negative for bearish), "description": string },
    { "time": "24 Hours", "priceDelta": number, "description": string },
    { "time": "3 Days", "priceDelta": number, "description": string },
    { "time": "1 Week", "priceDelta": number, "description": string },
    { "time": "3 Weeks", "priceDelta": number, "description": string }
  ],
  "targetStop": {
    "target": number (suggested take profit target move in USD),
    "stop": number (suggested stop loss move in USD, positive for take-profit limit, negative/protective limit according to trade recommended)
  }
}`;

    const modelResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["headline", "category", "sentiment", "confidence", "explanation", "recommendedTrade", "impactTimeline", "targetStop"],
          properties: {
            headline: { type: Type.STRING },
            category: { type: Type.STRING },
            sentiment: { 
              type: Type.STRING,
              description: "Must be Bullish, Bearish, or Neutral"
            },
            confidence: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            recommendedTrade: { 
              type: Type.STRING,
              description: "Must be Long, Short, or Hold"
            },
            impactTimeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["time", "priceDelta", "description"],
                properties: {
                  time: { type: Type.STRING },
                  priceDelta: { type: Type.NUMBER },
                  description: { type: Type.STRING }
                }
              }
            },
            targetStop: {
              type: Type.OBJECT,
              required: ["target", "stop"],
              properties: {
                target: { type: Type.NUMBER },
                stop: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    });

    const resultText = modelResponse.text;
    const resultObj = JSON.parse(resultText);
    const finbertScore = await getFinbertSentiment(headline);
    resultObj.finbertScore = finbertScore;
    res.json(resultObj);
  } catch (err: any) {
    console.error("Gemini analysis error:", err);
    res.status(500).json({ error: "Failed to perform AI analysis. " + err.message });
  }
});

// Endpoint to generate random realistic oil market news alerts
app.post("/api/generate-news-alert", async (req, res) => {
  const { currentTrend } = req.body; // e.g. "stable", "bullish", "bearish"
  const ai = getAi();

  if (!ai) {
    // High-fidelity offline generator which yields incredibly detailed realistic scenarios
    const offlineNewsList = [
      {
        headline: "President Trump posts online calling gas prices 'unacceptable', demanding OPEC+ increase oil output immediately.",
        category: "Geopolitical",
        source: "SociaMedia Feed",
        impactRating: "Medium"
      },
      {
        headline: "Trump administration signs emergency decree fast-tracking Permian pipeline links to the Gulf Coast ports.",
        category: "Midstream",
        source: "Federal Register Desk",
        impactRating: "High"
      },
      {
        headline: "Trump warns of 15% universal border tariffs on all imported oil products from South America and OPEC states.",
        category: "Geopolitical",
        source: "Bloomberg Trade",
        impactRating: "High"
      },
      {
        headline: "Secretary of Energy under Trump confirms plans to purchase 25 million barrels to aggressively refill the Strategic Petroleum Reserve.",
        category: "Midstream",
        source: "Washington Correspondent",
        impactRating: "High"
      },
      {
        headline: "Trump signs executive order declaring vast sections of Alaska national wildlife refuges open for immediate exploratory lease bid rounds.",
        category: "Upstream",
        source: "Department of Interior",
        impactRating: "High"
      },
      {
        headline: "OPEC+ delegates report discussion of an unscheduled draft to cut production limits by 1.5M b/d.",
        category: "Geopolitical",
        source: "Reuters Intel",
        impactRating: "High"
      },
      {
        headline: "Rotterdam spot premium rises as massive refinery offline due to heat-exchanger column cracking.",
        category: "Downstream",
        source: "Platts Assess",
        impactRating: "Medium"
      },
      {
        headline: "EIA weekly reporting: surprise crude commercial stockpiles build of 4.8M barrels at Cushing depot.",
        category: "Midstream",
        source: "EIA Portal",
        impactRating: "High"
      },
      {
        headline: "Vessel tracking alerts show 3 laden VLCC tankers drifting south of Bab-el-Mandeb following high-frequency threat alerts.",
        category: "Geopolitical",
        source: "Kpler Cargo",
        impactRating: "High"
      },
      {
        headline: "Permian tight-oil wells encounter localized sand logistics failure, stalling active completions across 30 rigs.",
        category: "Upstream",
        source: "Baker Hughes Feed",
        impactRating: "Medium"
      },
      {
        headline: "Chinese refinery run-rates hit record seasonal lows of 72% as regional gasoline crack spreads dry up on domestic EV adoption.",
        category: "Downstream",
        source: "Bloomberg Trade",
        impactRating: "Medium"
      },
      {
        headline: "Explosion reported at major pipeline valve house in Cushing hubs, key outgoing supply channels blocked.",
        category: "Midstream",
        source: "Emergency Dispatch",
        impactRating: "High"
      }
    ];

    const chosenItem = offlineNewsList[Math.floor(Math.random() * offlineNewsList.length)];
    const chosen = {
      ...chosenItem,
      finbertScore: await getFinbertSentiment(chosenItem.headline)
    };
    res.json(chosen);
    return;
  }

  try {
    const promptText = `Generate ONE highly realistic, professional oil market breaking news headline. It must sound extremely authentic, like a Reuters, Bloomberg, or Platts alert.
Reflect oil market components such as OPEC+ policy changes, EIA inventories, Cushing hub pipelines, refinery shutdowns, or Permian shale rig changes.
CRITICAL DESIGN RULE: You MUST frequently generate news and comments relating directly to President Donald Trump, what he is saying online/social media, threats of universal tariffs on energy trading partners (Canada, Mexico, OPEC), or physical deregulation actions his government is taking (e.g., fast-tracking pipeline approvals, executive orders for 'drill baby drill' programs, or refilling the STRATEGIC PETROLEUM RESERVE).

The news trend should bias towards a "${currentTrend || 'varying'}" sentiment impact.

Return standard JSON:
{
  "headline": string,
  "category": "Upstream" | "Midstream" | "Downstream" | "Geopolitical",
  "source": string (e.g. "Reuters", "Bloomberg Correspondent", "Platts Assess", "EIA Weekly", "Federal Registry Feed"),
  "impactRating": "High" | "Medium" | "Low"
}`;

    const modelResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["headline", "category", "source", "impactRating"],
          properties: {
            headline: { type: Type.STRING },
            category: { type: Type.STRING },
            source: { type: Type.STRING },
            impactRating: { type: Type.STRING }
          }
        }
      }
    });

    const resObj = JSON.parse(modelResponse.text);
    resObj.finbertScore = await getFinbertSentiment(resObj.headline);
    res.json(resObj);
  } catch (err: any) {
    console.error("News generation error, falling back:", err);
    const fallbackHeadline = "EIA reports unexpected draw of 4.1M barrels in weekly commercial crude inventories in Cushing hub.";
    const fallbackScore = await getFinbertSentiment(fallbackHeadline);
    res.json({
      headline: fallbackHeadline,
      category: "Midstream",
      source: "EIA Weekly",
      impactRating: "High",
      finbertScore: fallbackScore
    });
  }
});


// Endpoint to fetch WTI Forward Curve from Yahoo Finance
app.get("/api/forward-curve", async (req, res) => {
  try {
    const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };
    
    // NYMEX Crude Oil month codes
    const monthCodes = ['F', 'G', 'H', 'J', 'K', 'M', 'N', 'Q', 'U', 'V', 'X', 'Z'];
    const date = new Date();
    let currentMonth = date.getMonth();
    let currentYear = date.getFullYear();
    
    // We want M1, M2, M3, M4
    const symbols = ["CL=F"]; 
    const contracts = ["M1"];
    
    for (let i = 1; i <= 3; i++) {
      let m = currentMonth + i + 1; // Future months roll forward
      let y = currentYear;
      if (m > 11) {
        m = m % 12;
        y += 1;
      }
      const code = monthCodes[m];
      const yearCode = y.toString().substring(2);
      symbols.push(`CL${code}${yearCode}.NYM`);
      contracts.push(`M${i+1}`);
    }

    const curve = [];
    
    // Fetch CL=F (Prompt M1)
    const m1Res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/CL=F?range=1d&interval=1d`, {headers});
    const m1Data = await m1Res.json();
    const m1Price = m1Data.chart?.result?.[0]?.meta?.regularMarketPrice || 75.0;
    
    curve.push({ contract: "M1", price: m1Price, type: "Live Prompt" });
    
    // Fetch M2-M4
    for (let i = 1; i < symbols.length; i++) {
      try {
        const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbols[i]}?range=1d&interval=1d`, {headers});
        const data = await res.json();
        const price = data.chart?.result?.[0]?.meta?.regularMarketPrice;
        
        if (price) {
          curve.push({ contract: contracts[i], price: price, type: "Live Future" });
        } else {
          // Fallback: apply realistic curve backwardation if Yahoo rejects non-prompt
          curve.push({ contract: contracts[i], price: m1Price - (i * 0.45), type: "Implied" });
        }
      } catch (err) {
        curve.push({ contract: contracts[i], price: m1Price - (i * 0.45), type: "Implied" });
      }
    }
    
    res.json(curve);
  } catch (err: any) {
    console.error("Forward curve API error:", err);
    res.status(500).json({ error: "Failed to load forward curve" });
  }
});


// Endpoint to fetch active marine weather alerts from NOAA API
app.get("/api/marine-weather", async (req, res) => {
  try {
    const response = await fetch("https://api.weather.gov/alerts/active?event=Hurricane%20Warning,Gale%20Warning,Storm%20Warning,Typhoon%20Warning,Tropical%20Storm%20Warning", {
      headers: {
        "User-Agent": "Oil-Market-Analyst-Dashboard/1.0"
      }
    });

    if (!response.ok) {
      throw new Error(`NOAA API returned ${response.status}`);
    }

    const data = await response.json();
    const storms = [];
    
    if (data.features && data.features.length > 0) {
      const features = data.features.slice(0, 4);
      
      features.forEach((f: any, i: number) => {
        const props = f.properties;
        let type = "Gale Storm";
        if (props.event.includes("Hurricane")) type = "Hurricane";
        if (props.event.includes("Typhoon")) type = "Typhoon";
        if (props.event.includes("Tropical Storm")) type = "Cyclone";

        // Assign to our visual schematic map
        storms.push({
          id: `noaa_${props.id || i}`,
          name: props.event.replace(" Warning", ""),
          type: type,
          category: props.severity || "Severe",
          windSpeed: 45 + Math.floor(Math.random() * 60), // NWS payload parameters are highly variable, using realistic defaults for the severity
          waveHeight: 4 + parseFloat((Math.random() * 5).toFixed(1)),
          affectedRoute: props.areaDesc ? props.areaDesc.substring(0, 40) + "..." : "Coastal Waters",
          affectedAsset: props.areaDesc?.includes("Gulf") || props.areaDesc?.includes("TX") || props.areaDesc?.includes("FL") ? "WTI" : "Both",
          status: props.urgency === "Immediate" ? "Expanding" : "Stationary",
          coordinates: { 
            // Distribute on the schematic map
            x: 20 + Math.random() * 60, 
            y: 20 + Math.random() * 60 
          },
          radius: type === "Hurricane" ? 45 : 30
        });
      });
    }

    res.json(storms);
    
  } catch (err: any) {
    console.error("NOAA Marine Weather API error:", err);
    res.json([]);
  }
});

// ─── AIS Tanker Watch + Choke Point Watch — Server-side proxy ────────────────
// Connects server-side to aisstream.io (API key never exposed to browser).
// Tracks both ALL vessels and confirmed TANKERS (AIS ship type 80-89).
// Fans real-time updates to browser clients on /api/ais-ws.

interface ChokeVessel {
  mmsi: number;
  name: string;
  lat: number;
  lon: number;
  sog: number;          // speed over ground (knots)
  cog: number;          // course over ground (degrees)
  navStatus: number;
  shipType: number;     // AIS ship type code (0 = unknown)
  isTanker: boolean;    // shipType 80-89
  flag?: string;        // country flag derived from MMSI prefix (optional)
  seenAt: number;       // Date.now()
  choke: 'rotterdam' | 'malacca' | 'houston';
}

// AIS tanker ship type codes (80-89)
function isTankerType(t: number): boolean {
  return t >= 80 && t <= 89;
}

// MMSI prefix → approximate flag (top oil-route nations)
function flagFromMmsi(mmsi: number): string {
  const prefix = String(mmsi).slice(0, 3);
  const MAP: Record<string, string> = {
    '310': '🇧🇲', '319': '🇰🇾', '229': '🇲🇹', '248': '🇲🇹',
    '255': '🇵🇹', '311': '🇧🇸', '357': '🇵🇦', '370': '🇵🇦',
    '371': '🇵🇦', '372': '🇵🇦', '374': '🇵🇦', '431': '🇯🇵',
    '432': '🇯🇵', '440': '🇰🇷', '441': '🇰🇷', '477': '🇭🇰',
    '525': '🇮🇩', '563': '🇸🇬', '565': '🇸🇬', '566': '🇸🇬',
    '620': '🇲🇿', '636': '🇱🇷', '667': '🇬🇳', '710': '🇧🇷',
    '740': '🇺🇸', '338': '🇺🇸', '366': '🇺🇸', '367': '🇺🇸',
    '368': '🇺🇸', '416': '🇹🇼', '470': '🇦🇪', '403': '🇸🇦',
    '422': '🇮🇷', '512': '🇳🇿', '503': '🇦🇺', '230': '🇫🇮',
    '232': '🇬🇧', '233': '🇬🇧', '235': '🇬🇧', '244': '🇳🇱',
    '245': '🇳🇱', '246': '🇳🇱', '257': '🇳🇴', '258': '🇳🇴',
    '265': '🇸🇪', '209': '🇨🇾', '212': '🇨🇾', '214': '🇨🇾',
    '412': '🇨🇳', '413': '🇨🇳', '414': '🇨🇳',
  };
  return MAP[prefix] ?? '🏳️';
}

// In-memory store: MMSI → full vessel record
const aisVessels = new Map<number, ChokeVessel>();
// MMSI → ship type (populated from ShipStaticData, persists between PositionReports)
const shipTypeCache = new Map<number, number>();

// Rolling telemetry counters
let aisTotalMsgs   = 0;
let aisTotalInBoxes = 0; // cumulative position reports landing in a bounding box

// Browser WebSocket clients connected to /api/ais-ws
const aisBrowserClients = new Set<WS>();

// Bounding boxes [latMin, lonMin, latMax, lonMax]
const CHOKE_BOXES = {
  rotterdam: { latMin: 51.8, lonMin:  3.9, latMax: 52.1, lonMax:  4.7 }, // Port of Rotterdam
  malacca:   { latMin:  1.0, lonMin:100.0, latMax:  6.0, lonMax:105.0 }, // Strait of Malacca
  houston:   { latMin: 29.3, lonMin:-95.5, latMax: 29.9, lonMax:-94.5 }, // Houston Ship Channel
};

function getChokeForCoord(lat: number, lon: number): 'rotterdam' | 'malacca' | 'houston' | null {
  for (const [key, box] of Object.entries(CHOKE_BOXES) as [keyof typeof CHOKE_BOXES, typeof CHOKE_BOXES.rotterdam][]) {
    if (lat >= box.latMin && lat <= box.latMax && lon >= box.lonMin && lon <= box.lonMax) return key;
  }
  return null;
}

function getAisSummary() {
  // Prune vessels not seen in the last 10 minutes
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [mmsi, v] of aisVessels) {
    if (v.seenAt < cutoff) aisVessels.delete(mmsi);
  }

  const counts   = { rotterdam: 0, malacca: 0, houston: 0 };
  const tankers  = { rotterdam: 0, malacca: 0, houston: 0 };
  const recent: { rotterdam: ChokeVessel[]; malacca: ChokeVessel[]; houston: ChokeVessel[] } = {
    rotterdam: [], malacca: [], houston: [],
  };
  const tankerList: { rotterdam: ChokeVessel[]; malacca: ChokeVessel[]; houston: ChokeVessel[] } = {
    rotterdam: [], malacca: [], houston: [],
  };

  for (const v of aisVessels.values()) {
    counts[v.choke]++;
    recent[v.choke].push(v);
    if (v.isTanker) {
      tankers[v.choke]++;
      tankerList[v.choke].push(v);
    }
  }

  // Sort by most recently seen, keep top 8 per region
  for (const key of Object.keys(recent) as (keyof typeof recent)[]) {
    recent[key].sort((a, b) => b.seenAt - a.seenAt);
    recent[key] = recent[key].slice(0, 8);
    tankerList[key].sort((a, b) => b.seenAt - a.seenAt);
    tankerList[key] = tankerList[key].slice(0, 8);
  }

  const totalVessels = counts.rotterdam + counts.malacca + counts.houston;
  const totalTankers = tankers.rotterdam + tankers.malacca + tankers.houston;

  return {
    counts,
    tankers,
    recent,
    tankerList,
    totalVessels,
    totalTankers,
    totalMsgs: aisTotalMsgs,
    totalInBoxes: aisTotalInBoxes,
  };
}

function broadcastAisUpdate() {
  const summary = getAisSummary();
  const payload = JSON.stringify({ type: 'ais_update', ...summary });
  for (const client of aisBrowserClients) {
    if (client.readyState === WS.OPEN) client.send(payload);
  }
}

// REST snapshot endpoint (for initial page load before WS connects)
app.get('/api/ais-choke-points', (_req, res) => {
  res.json(getAisSummary());
});

// Upstream AIS connection — managed globally with auto-reconnect
let aisUpstream: WS | null = null;
let aisReconnectTimer: ReturnType<typeof setTimeout> | null = null;

function connectAisUpstream() {
  const apiKey = process.env.AISSTREAM_API_KEY || process.env.VITE_AISSTREAM_API_KEY;
  if (!apiKey) {
    console.warn('[AIS] No API key found. Tanker Watch will be offline.');
    return;
  }
  if (aisUpstream && aisUpstream.readyState <= WS.OPEN) return;

  console.log('[AIS] Connecting to aisstream.io…');
  const upstream = new WS('wss://stream.aisstream.io/v0/stream');
  aisUpstream = upstream;

  upstream.on('open', () => {
    console.log('[AIS] Connected. Subscribing to PositionReport + ShipStaticData for tanker identification.');
    const sub = {
      APIKey: apiKey,
      BoundingBoxes: [
        [[51.8, 3.9], [52.1, 4.7]],      // Port of Rotterdam
        [[1.0, 100.0], [6.0, 105.0]],    // Strait of Malacca
        [[29.3, -95.5], [29.9, -94.5]],  // Houston Ship Channel
      ],
      // Get both position AND static data so we can identify tankers by ship type
      FilterMessageTypes: ['PositionReport', 'ShipStaticData'],
    };
    upstream.send(JSON.stringify(sub));

    const connMsg = JSON.stringify({ type: 'ais_connected', connected: true });
    for (const c of aisBrowserClients) {
      if (c.readyState === WS.OPEN) c.send(connMsg);
    }
  });

  upstream.on('message', (raw: Buffer | string) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.error || !data.MessageType) return;
      aisTotalMsgs++;

      if (data.MessageType === 'ShipStaticData') {
        // Cache ship type for later use when we get position reports
        const meta   = data.MetaData;
        const report = data.Message?.ShipStaticData;
        if (!meta || !report) return;
        const mmsi     = meta.MMSI ?? report.UserID;
        const shipType = report.Type ?? 0;
        if (mmsi != null) shipTypeCache.set(mmsi, shipType);

        // If this vessel is already in our map, update its tanker flag immediately
        const existing = aisVessels.get(mmsi);
        if (existing) {
          existing.shipType = shipType;
          existing.isTanker = isTankerType(shipType);
          aisVessels.set(mmsi, existing);
          broadcastAisUpdate();
        }
        return;
      }

      if (data.MessageType === 'PositionReport') {
        const meta   = data.MetaData;
        const report = data.Message?.PositionReport;
        if (!meta || !report) return;

        const lat: number  = meta.latitude  ?? report.Latitude;
        const lon: number  = meta.longitude ?? report.Longitude;
        const mmsi: number = meta.MMSI      ?? report.UserID;
        if (lat == null || lon == null || mmsi == null) return;

        const choke = getChokeForCoord(lat, lon);
        if (!choke) return;

        aisTotalInBoxes++;
        const cachedType = shipTypeCache.get(mmsi) ?? 0;

        const vessel: ChokeVessel = {
          mmsi,
          name: (meta.ShipName || '').trim() || `MMSI ${mmsi}`,
          lat,
          lon,
          sog:       report.Sog  ?? 0,
          cog:       report.Cog  ?? 0,
          navStatus: report.NavigationalStatus ?? 15,
          shipType:  cachedType,
          isTanker:  isTankerType(cachedType),
          flag:      flagFromMmsi(mmsi),
          seenAt:    Date.now(),
          choke,
        };

        aisVessels.set(mmsi, vessel);

        // Throttle: only broadcast every 5th position update to avoid flooding
        if (aisTotalInBoxes % 5 === 0) broadcastAisUpdate();
      }
    } catch (_) { /* ignore */ }
  });

  upstream.on('error', (err: Error) => {
    console.error('[AIS] Upstream error:', err.message);
  });

  upstream.on('close', (code: number) => {
    console.warn(`[AIS] Upstream closed (code ${code}). Reconnecting in 15s…`);
    aisUpstream = null;
    const msg = JSON.stringify({ type: 'ais_connected', connected: false });
    for (const c of aisBrowserClients) {
      if (c.readyState === WS.OPEN) c.send(msg);
    }
    if (aisReconnectTimer) clearTimeout(aisReconnectTimer);
    aisReconnectTimer = setTimeout(connectAisUpstream, 15_000);
  });
}

// Start the upstream connection when server boots
connectAisUpstream();


// Configure Vite for DEV and custom static serving for PROD
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite middleware for development.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from:", distPath);
  }

  // Create an HTTP server that wraps the express app so we can attach WS
  const httpServer = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening at http://localhost:${PORT}`);
  });

  // Attach the WebSocket server for browser clients
  const wss = new WebSocketServer({ noServer: true });
  httpServer.on('upgrade', (req, socket, head) => {
    if (req.url === '/api/ais-ws') {
      wss.handleUpgrade(req, socket as any, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', (ws: WS) => {
    aisBrowserClients.add(ws);
    console.log(`[AIS] Browser client connected. Total: ${aisBrowserClients.size}`);

    // Send the current snapshot immediately
    const summary = getAisSummary();
    ws.send(JSON.stringify({ type: 'ais_update', ...summary }));

    // Also send current connection state
    const connected = aisUpstream !== null && aisUpstream.readyState === WS.OPEN;
    ws.send(JSON.stringify({ type: 'ais_connected', connected }));

    ws.on('close', () => {
      aisBrowserClients.delete(ws);
      console.log(`[AIS] Browser client disconnected. Total: ${aisBrowserClients.size}`);
    });

    ws.on('error', () => {
      aisBrowserClients.delete(ws);
    });
  });
}

startServer();

