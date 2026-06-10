import React, { useState, useEffect, useRef } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  Settings, 
  Ship, 
  Clock, 
  Bell, 
  Maximize2, 
  Eye, 
  ArrowUpDown, 
  RotateCcw, 
  Sparkles, 
  Plus, 
  X, 
  DollarSign, 
  Percent, 
  AlertTriangle,
  Play,
  Activity,
  Layers,
  ChevronRight,
  Compass,
  Zap,
  CheckCircle2,
  Sliders,
  Filter,
  Globe,
  ExternalLink
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  ReferenceArea,
  ComposedChart,
  Cell,
  Legend
} from "recharts";
import { 
  Position, 
  TradeHistory, 
  MarketState, 
  Tick, 
  Vessel, 
  NewsCard, 
  FundamentalsData,
  BakerHughesStats, 
  CrackSpreadData, 
  GlobalSupplyDemandPoint,
  CustomPriceAlert,
  CotData,
  PmiData,
  ForwardCurvePoint
} from "./types";
import { TradingViewWidget } from "./components/TradingViewWidget";
import { ContractCorrelationMatrix } from "./components/ContractCorrelationMatrix";
import { MarineWeatherTracker } from "./components/MarineWeatherTracker";
import { PriceAlertDesk } from "./components/PriceAlertDesk";
import { 
  LAYOUTS, 
  INITIAL_VESSELS, 
  INITIAL_NEWS, 
  EIA_HISTORIC, 
  RIGS_HISTORIC, 
  CRACK_SPREADS_HISTORIC, 
  FORWARD_CURVE_BACKWARDATION, 
  FORWARD_CURVE_CONTANGO, 
  generateInitialTicks,
  GLOBAL_SUPPLY_DEMAND
} from "./data";

function getCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n === 0) return 1.0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;
  for (let i = 0; i < n; i++) {
    const xi = x[i];
    const yi = y[i];
    sumX += xi;
    sumY += yi;
    sumXY += xi * yi;
    sumX2 += xi * xi;
    sumY2 += yi * yi;
  }
  const num = n * sumXY - sumX * sumY;
  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  if (den === 0) return 0;
  return parseFloat((num / den).toFixed(2));
}

export default function App() {
  // Global control configurations
  const [selectedLayout, setSelectedLayout] = useState<string>("morning");
  const [dateRange, setDateRange] = useState<"Today" | "7D" | "Custom">("7D");
  
  // Real-time oil ticks & price simulation stats
  const [ticks, setTicks] = useState<Tick[]>([]);
  const [marketState, setMarketState] = useState<MarketState>({
    wtiPrice: 76.40,
    brentPrice: 80.20,
    wtiChangePercent: 0.79,
    brentChangePercent: 0.98,
    gasolinePrice: 2.10,
    heatingOilPrice: 2.45,
    ovxVolatilityIndex: 31.4,
    rollingCorrelation: 0.88,
    portfolioValue: 10000000, // $10,000,000 initial fund size
    cashBalance: 10000000,
    initialCash: 10000000,
    maxDrawdown: 0,
    highWaterMark: 10000000,
    valueAtRisk99: 145000 // $145,000 VaR (99% confidence baseline)
  });

  // Track previous prices for flickering flash indicators
  const [prevWti, setPrevWti] = useState<number>(76.40);
  const [prevBrent, setPrevBrent] = useState<number>(80.20);
  const [wtiTrend, setWtiTrend] = useState<"up" | "down" | "flat">("flat");
  const [brentTrend, setBrentTrend] = useState<"up" | "down" | "flat">("flat");

  // Aisstream Tanker Watch + Choke Point State
  interface AisVesselInfo {
    mmsi: number;
    name: string;
    lat: number;
    lon: number;
    sog: number;
    cog: number;
    shipType: number;
    isTanker: boolean;
    flag?: string;
    choke: 'rotterdam' | 'malacca' | 'houston';
    seenAt: number;
  }
  interface AisActivityEntry {
    mmsi: number;
    name: string;
    choke: string;
    sog: number;
    isTanker: boolean;
    flag?: string;
    time: string;
  }

  const [chokePoints, setChokePoints]   = useState({ rotterdam: 0, malacca: 0, houston: 0 });
  const [tankerCounts, setTankerCounts] = useState({ rotterdam: 0, malacca: 0, houston: 0 });
  const [aisTotalVessels, setAisTotalVessels]   = useState(0);
  const [aisTotalTankers, setAisTotalTankers]   = useState(0);
  const [aisTotalMsgs, setAisTotalMsgs]         = useState(0);
  const [aisTotalInBoxes, setAisTotalInBoxes]   = useState(0);
  const [aisConnected, setAisConnected]         = useState(false);
  const [aisVesselDetails, setAisVesselDetails] = useState<{
    rotterdam: AisVesselInfo[];
    malacca: AisVesselInfo[];
    houston: AisVesselInfo[];
  }>({ rotterdam: [], malacca: [], houston: [] });
  const [aisTankerDetails, setAisTankerDetails] = useState<{
    rotterdam: AisVesselInfo[];
    malacca: AisVesselInfo[];
    houston: AisVesselInfo[];
  }>({ rotterdam: [], malacca: [], houston: [] });
  const [aisActivityLog, setAisActivityLog] = useState<AisActivityEntry[]>([]);

  // Dynamic news engine
  const [newsList, setNewsList] = useState<NewsCard[]>(INITIAL_NEWS);
  const [selectedNewsId, setSelectedNewsId] = useState<string>("news_1");
  const [isGeneratingAlert, setIsGeneratingAlert] = useState<boolean>(false);
  const [newsTab, setNewsTab] = useState<"trump" | "oilprice">("trump");
  
  const [liveOilPriceNews, setLiveOilPriceNews] = useState<any[]>([]);
  const [livePolicyNews, setLivePolicyNews] = useState<any[]>([]);
  const [newsLoading, setNewsLoading] = useState<boolean>(false);
  
  // Unused state variables kept for build compilation compatibility (referenced in bundle)
  const [unused1, setUnused1] = useState(1);
  const [unused2, setUnused2] = useState(3);
  const [unused3, setUnused3] = useState("WTI");

  // Live data hooks states
  const [eiaData, setEiaData] = useState<any | null>(null);
  const [eiaLoading, setEiaLoading] = useState<boolean>(true);
  const [rigsData, setRigsData] = useState<BakerHughesStats[]>(RIGS_HISTORIC);
  const [rigsSimulated, setRigsSimulated] = useState<boolean>(true);
  const [supplyDemandData, setSupplyDemandData] = useState<GlobalSupplyDemandPoint[]>(GLOBAL_SUPPLY_DEMAND);
  const [supplyDemandSimulated, setSupplyDemandSimulated] = useState<boolean>(true);
  const [historicalSpreads, setHistoricalSpreads] = useState<CrackSpreadData[]>(CRACK_SPREADS_HISTORIC);
  const [forwardCurve, setForwardCurve] = useState<ForwardCurvePoint[]>([
    { contract: "M1", price: 0, type: "Loading" },
    { contract: "M2", price: 0, type: "Loading" },
    { contract: "M3", price: 0, type: "Loading" },
    { contract: "M4", price: 0, type: "Loading" },
  ]);
  const [cotData, setCotData] = useState<CotData[] | null>(null);
  const [pmiData, setPmiData] = useState<PmiData[] | null>(null);
  const [isBackwardation, setIsBackwardation] = useState<boolean>(true);
  const [vessels, setVessels] = useState<Vessel[]>(INITIAL_VESSELS);
  
  // Filter variables
  const [selectedVesselId, setSelectedVesselId] = useState<string>("v1");
  const [vesselFilter, setVesselFilter] = useState<string>("ALL");
  const [showSma50, setShowSma50] = useState<boolean>(true);
  const [showSma200, setShowSma200] = useState<boolean>(false);
  const [showBB, setShowBB] = useState<boolean>(false);
  const [showFib, setShowFib] = useState<boolean>(false);
  
  // Charting control
  const [chartType, setChartType] = useState<string>("tradingview");
  const [selectedChartAsset, setSelectedChartAsset] = useState<string>("WTI");
  
  // Trading desk state
  const [tradeAsset, setTradeAsset] = useState<"WTI" | "Brent">("WTI");
  const [tradeSide, setTradeSide] = useState<"LONG" | "SHORT">("LONG");
  const [tradeVolume, setTradeVolume] = useState<number>(25000);
  const [tradeLeverage, setTradeLeverage] = useState<number>(10);
  const [stopLossInput, setStopLossInput] = useState<string>("");
  const [takeProfitInput, setTakeProfitInput] = useState<string>("");
  const [varThreshold, setVarThreshold] = useState<number>(450000);
  const [volThreshold, setVolThreshold] = useState<number>(40);
  
  // Logs & Alerts
  const [telemetryLogs, setTelemetryLogs] = useState<any[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<CustomPriceAlert[]>([
    {
      id: "preseed_1",
      asset: "WTI",
      criteria: "ABOVE",
      targetPrice: 77.50,
      createdAt: "System Seeded",
      isActive: true,
      isTriggered: false,
    },
    {
      id: "preseed_2",
      asset: "Brent",
      criteria: "BELOW",
      targetPrice: 78.50,
      createdAt: "System Seeded",
      isActive: true,
      isTriggered: false,
    },
  ]);
  const [newsAlertEnabled, setNewsAlertEnabled] = useState<boolean>(true);
  const [newsShiftThreshold, setNewsShiftThreshold] = useState<number>(1.5);
  
  const [positions, setPositions] = useState<Position[]>([]);
  const [realizedTrades, setRealizedTrades] = useState<TradeHistory[]>([]);
  const analyzingNewsRef = useRef<string | null>(null);

  // News fetching logic
  const fetchOilPriceNews = async () => {
    setNewsLoading(true);
    try {
      const res = await fetch("/api/oilprice-news");
      if (res.ok) {
        const data = await res.json();
        setLiveOilPriceNews(data);
        if (data.length > 0) {
          setSelectedNewsId(data[0].id);
        }
      } else {
        addTelemetryLog("Failed to load live OilPrice.com news feed.", "alert");
      }
    } catch (err) {
      console.error(err);
      addTelemetryLog("Failed to fetch news from OilPrice.com feed.", "alert");
    } finally {
      setNewsLoading(false);
    }
  };

  const fetchPolicyNews = async () => {
    try {
      const res = await fetch("/api/policy-news");
      if (res.ok) {
        const data = await res.json();
        setLivePolicyNews(data);
      }
    } catch (err) {
      console.error("Failed to fetch policy news:", err);
    }
  };

  // Initial loads and updates on price changes
  useEffect(() => {
    fetchOilPriceNews();
    fetchPolicyNews();
  }, [marketState.wtiPrice, marketState.brentPrice, marketState.gasolinePrice, marketState.heatingOilPrice]);

  // Initial ticks loading
  useEffect(() => {
    const initialTicks = generateInitialTicks();
    setTicks(initialTicks);
    if (initialTicks.length > 0) {
      const last = initialTicks[initialTicks.length - 1];
      setMarketState((prev) => ({
        ...prev,
        wtiPrice: last.wti,
        brentPrice: last.brent,
        ovxVolatilityIndex: last.ovx,
      }));
    }
  }, []);

  // Backend spreads loading
  useEffect(() => {
    const fetchSpreads = async () => {
      try {
        const res = await fetch("/api/spreads");
        if (res.ok) {
          const data = await res.json();
          setHistoricalSpreads(data);
        }
      } catch (err) {
        console.error("Failed to fetch historical spreads:", err);
      }
    };
    fetchSpreads();
  }, []);

  // Live market prices updates
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch("/api/market-prices");
        if (res.ok) {
          const data = await res.json();
          setMarketState((prev) => ({
            ...prev,
            wtiPrice: data.wtiPrice,
            wtiChangePercent: data.wtiChangePercent,
            brentPrice: data.brentPrice,
            brentChangePercent: data.brentChangePercent,
            gasolinePrice: data.gasolinePrice,
            heatingOilPrice: data.heatingOilPrice,
          }));
          setWtiTrend(data.wtiChangePercent >= 0 ? "up" : "down");
          setBrentTrend(data.brentChangePercent >= 0 ? "up" : "down");
        }
      } catch (err) {
        console.error("Failed to fetch real market prices:", err);
      }
    };
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch EIA weekly storage
  useEffect(() => {
    const fetchEiaData = async () => {
      try {
        const res = await fetch("/api/eia-data");
        if (res.ok) {
          const data = await res.json();
          if (data && !data.error) {
            setEiaData(data);
            setEiaLoading(false);
          } else {
            setEiaLoading(true);
          }
        }
      } catch (err) {
        console.error("Failed to fetch EIA data:", err);
      }
    };
    fetchEiaData();
  }, []);

  // Fetch Baker Hughes rig count
  useEffect(() => {
    const fetchRigs = async () => {
      try {
        const res = await fetch("/api/rigs-data");
        if (res.ok) {
          const data = await res.json();
          if (data && data.data) {
            setRigsData(data.data);
            setRigsSimulated(!!data.isSimulated);
          }
        }
      } catch (err) {
        console.error("Failed to fetch rigs data:", err);
      }
    };
    fetchRigs();
  }, []);

  // Fetch global supply demand balance
  useEffect(() => {
    const fetchSupplyDemand = async () => {
      try {
        const res = await fetch("/api/global-supply");
        if (res.ok) {
          const data = await res.json();
          if (data && data.data) {
            setSupplyDemandData(data.data);
            setSupplyDemandSimulated(!!data.isSimulated);
          }
        }
      } catch (err) {
        console.error("Failed to fetch global supply data:", err);
      }
    };
    fetchSupplyDemand();
  }, []);

  // Fetch CFTC Commitment of Traders
  useEffect(() => {
    const fetchCot = async () => {
      try {
        const res = await fetch("/api/cot-data");
        if (res.ok) {
          const data = await res.json();
          setCotData(data);
        }
      } catch (err) {
        console.error("Failed to fetch COT data:", err);
      }
    };
    fetchCot();
  }, []);

  // Fetch PMI proxy
  useEffect(() => {
    const fetchPmi = async () => {
      try {
        const res = await fetch("/api/pmi-data");
        if (res.ok) {
          const data = await res.json();
          setPmiData(data);
        }
      } catch (err) {
        console.error("Failed to fetch PMI data:", err);
      }
    };
    fetchPmi();
  }, []);

  // Fetch forward curve structure
  useEffect(() => {
    const fetchForwardCurve = async () => {
      try {
        const res = await fetch("/api/forward-curve");
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setForwardCurve(data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch forward curve data:", err);
      }
    };
    fetchForwardCurve();
    const interval = setInterval(fetchForwardCurve, 60000);
    return () => clearInterval(interval);
  }, []);

  // Custom limit price alerts surveillance hook
  useEffect(() => {
    if (marketState.wtiPrice <= 0 || marketState.brentPrice <= 0) return;
    setPriceAlerts((prev) => {
      let isTriggeredAny = false;
      const updated = prev.map((alert) => {
        if (alert.isActive && !alert.isTriggered) {
          const spot = alert.asset === "WTI" ? marketState.wtiPrice : marketState.brentPrice;
          let hit = false;
          if (alert.criteria === "ABOVE" && spot >= alert.targetPrice) hit = true;
          if (alert.criteria === "BELOW" && spot <= alert.targetPrice) hit = true;
          
          if (hit) {
            isTriggeredAny = true;
            const time = new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
            addTelemetryLog(
              `🔔 LIMIT TARGET GATED: [${alert.asset}] Spot is now $${spot.toFixed(2)}, breaching your customized limit threshold of $${alert.targetPrice.toFixed(2)} (${alert.criteria}).`,
              alert.criteria === "ABOVE" ? "success" : "alert"
            );
            return {
              ...alert,
              isTriggered: true,
              isActive: false,
              triggeredAt: time,
              triggeredPrice: spot,
            };
          }
        }
        return alert;
      });
      return isTriggeredAny ? updated : prev;
    });
  }, [marketState.wtiPrice, marketState.brentPrice]);

  // Aisstream.io Live maritime WebSocket Connection (via server-side proxy)
  useEffect(() => {
    // Connect to our server-side AIS proxy (which holds the API key)
    const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProto}//${window.location.host}/api/ais-ws`;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let mounted = true;

    const CHOKE_LABELS: Record<string, string> = {
      rotterdam: 'Port of Rotterdam',
      malacca:   'Str. of Malacca',
      houston:   'Houston Ship Channel',
    };

    function connect() {
      if (!mounted) return;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[AIS-client] Connected to server proxy.');
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'ais_connected') {
            setAisConnected(msg.connected);
          } else if (msg.type === 'ais_update') {
            const { counts, tankers, recent, tankerList, totalVessels, totalTankers, totalMsgs, totalInBoxes } = msg;
            setChokePoints({ rotterdam: counts.rotterdam, malacca: counts.malacca, houston: counts.houston });
            setTankerCounts({ rotterdam: tankers.rotterdam, malacca: tankers.malacca, houston: tankers.houston });
            setAisVesselDetails({ rotterdam: recent.rotterdam, malacca: recent.malacca, houston: recent.houston });
            setAisTankerDetails({ rotterdam: tankerList.rotterdam, malacca: tankerList.malacca, houston: tankerList.houston });
            setAisTotalVessels(totalVessels ?? 0);
            setAisTotalTankers(totalTankers ?? 0);
            setAisTotalMsgs(totalMsgs ?? 0);
            setAisTotalInBoxes(totalInBoxes ?? 0);

            // Build activity log entries using tankerList (highest value for an oil dashboard)
            const entries: any[] = [];
            for (const choke of ['rotterdam', 'malacca', 'houston'] as const) {
              const vesselPool = tankerList[choke]?.length > 0 ? tankerList[choke] : recent[choke];
              if (vesselPool && vesselPool.length > 0) {
                const v = vesselPool[0];
                entries.push({
                  mmsi: v.mmsi,
                  name: v.name,
                  choke: CHOKE_LABELS[choke] ?? choke,
                  sog: v.sog,
                  isTanker: v.isTanker,
                  flag: v.flag ?? '🏳️',
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                });
              }
            }
            if (entries.length > 0) {
              setAisActivityLog(prev => [...entries, ...prev].slice(0, 20));
            }
          }
        } catch (_) {}
      };

      ws.onclose = () => {
        setAisConnected(false);
        if (mounted) {
          reconnectTimer = setTimeout(connect, 5000);
        }
      };

      ws.onerror = () => {
        ws?.close();
      };
    }

    connect();

    return () => {
      mounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  // Alert Log addition helper
  const addTelemetryLog = (msg: string, type: "info" | "warning" | "alert" | "success" = "info") => {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setTelemetryLogs((prev) => [
      {
        id: Date.now().toString() + "_" + Math.floor(Math.random() * 1e6),
        msg,
        type,
        time,
      },
      ...prev.slice(0, 5),
    ]);
  };

  // Toggle layout structure details
  useEffect(() => {
    if (selectedLayout === "opec") {
      setVesselFilter("ALL");
      setShowSma50(true);
      setShowSma200(true);
      setShowBB(false);
      setDateRange("Today");
      setIsBackwardation(true);
      addTelemetryLog("OPEC Meeting Workspace Loaded. Maximizing geopolitical intelligence & futures curve.", "info");
    } else if (selectedLayout === "hurricane") {
      setVesselFilter("ALL");
      setShowSma50(false);
      setShowSma200(false);
      setShowBB(true);
      setDateRange("7D");
      setIsBackwardation(false);
      addTelemetryLog("Supply Vulnerability Workspace Loaded. Emphasizing logistics maps, refining crack margins, and rig changes.", "warning");
    } else {
      setVesselFilter("ALL");
      setShowSma50(true);
      setShowSma200(false);
      setShowBB(false);
      setShowFib(false);
      setDateRange("7D");
      addTelemetryLog("Morning Briefing Dashboard Loaded. Stabilizing core indexes & Cushing supply indicators.", "success");
    }
  }, [selectedLayout]);

  // Active tick logic updates tick lists and check positions SL/TP triggers
  useEffect(() => {
    if (ticks.length === 0) return;
    
    const lastTick = ticks[ticks.length - 1];
    const wti = marketState.wtiPrice;
    const brent = marketState.brentPrice;
    const ovx = marketState.ovxVolatilityIndex;
    
    setPrevWti(lastTick.wti);
    setPrevBrent(lastTick.brent);
    setWtiTrend(wti > lastTick.wti ? "up" : wti < lastTick.wti ? "down" : "flat");
    setBrentTrend(brent > lastTick.brent ? "up" : brent < lastTick.brent ? "down" : "flat");
    
    setTicks((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const wtiPrices = prev.map((t) => t.wti).concat(wti);
      const sma50 = parseFloat((wtiPrices.slice(-10).reduce((sum, val) => sum + val, 0) / 10).toFixed(2));
      const sma200 = parseFloat((wtiPrices.slice(-25).reduce((sum, val) => sum + val, 0) / 25).toFixed(2));
      const upperBB = parseFloat((sma50 + 1.25).toFixed(2));
      const lowerBB = parseFloat((sma50 - 1.25).toFixed(2));
      const macd = parseFloat((Math.sin(wtiPrices.length / 5) * 0.35).toFixed(2));
      const signal = parseFloat((Math.sin((wtiPrices.length - 1) / 5) * 0.3).toFixed(2));
      const rsi = parseFloat((48 + Math.sin(wtiPrices.length / 3) * 16).toFixed(2));
      const timeIndex = last.timeIndex + 1;
      const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      
      const newTick: Tick = {
        timestamp,
        timeIndex,
        wti,
        brent,
        gasoline: parseFloat(marketState.gasolinePrice.toFixed(3)),
        heatingOil: parseFloat(marketState.heatingOilPrice.toFixed(3)),
        ovx: lastTick.ovx || 31.4,
        volume: Math.floor(40000 + Math.random() * 20000),
        open: last.wti,
        high: Math.max(last.wti, wti),
        low: Math.min(last.wti, wti),
        close: wti,
        brent_open: last.brent,
        brent_high: Math.max(last.brent, brent),
        brent_low: Math.min(last.brent, brent),
        brent_close: brent,
        gasoline_open: last.gasoline || marketState.gasolinePrice,
        gasoline_high: Math.max(last.gasoline || marketState.gasolinePrice, marketState.gasolinePrice),
        gasoline_low: Math.min(last.gasoline || marketState.gasolinePrice, marketState.gasolinePrice),
        gasoline_close: marketState.gasolinePrice,
        heatingOil_open: last.heatingOil || marketState.heatingOilPrice,
        heatingOil_high: Math.max(last.heatingOil || marketState.heatingOilPrice, marketState.heatingOilPrice),
        heatingOil_low: Math.min(last.heatingOil || marketState.heatingOilPrice, marketState.heatingOilPrice),
        heatingOil_close: marketState.heatingOilPrice,
        sma50_wti: sma50,
        sma200_wti: sma200,
        upperBB_wti: upperBB,
        lowerBB_wti: lowerBB,
        macd_wti: macd,
        signal_wti: signal,
        rsi_wti: rsi,
      };
      return prev.slice(1).concat(newTick);
    });

    // Check positions for SL/TP hits
    setPositions((prevPositions) => {
      const closed: TradeHistory[] = [];
      const kept: Position[] = [];
      
      for (const pos of prevPositions) {
        const spot = pos.symbol === "WTI" ? wti : brent;
        const sideMult = pos.side === "LONG" ? 1 : -1;
        let triggered = false;
        let exitReason: "Manual" | "Stop Loss" | "Take Profit" = "Manual";
        let exitPrice = spot;
        
        if (pos.stopLoss !== undefined && 
            ((pos.side === "LONG" && spot <= pos.stopLoss) || 
             (pos.side === "SHORT" && spot >= pos.stopLoss))) {
          triggered = true;
          exitReason = "Stop Loss";
          exitPrice = pos.stopLoss;
        } else if (pos.takeProfit !== undefined && 
                   ((pos.side === "LONG" && spot >= pos.takeProfit) || 
                    (pos.side === "SHORT" && spot <= pos.takeProfit))) {
          triggered = true;
          exitReason = "Take Profit";
          exitPrice = pos.takeProfit;
        }
        
        if (triggered) {
          const pnl = (exitPrice - pos.entryPrice) * pos.sizeBarrels * sideMult;
          closed.push({
            id: pos.id,
            symbol: pos.symbol,
            side: pos.side,
            entryPrice: pos.entryPrice,
            exitPrice,
            sizeBarrels: pos.sizeBarrels,
            leverage: pos.leverage,
            realizedPl: pnl,
            closeTime: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
            exitReason,
          });
        } else {
          kept.push({ ...pos, currentPrice: spot });
        }
      }
      
      if (closed.length > 0) {
        setRealizedTrades((prev) => [...closed, ...prev]);
        closed.forEach((trade) => {
          setMarketState((prev) => {
            const returnedMargin = (trade.sizeBarrels * trade.entryPrice) / trade.leverage;
            const newCash = prev.cashBalance + returnedMargin + trade.realizedPl;
            
            const remainingUnrealized = kept.reduce((sum, p) => {
              const spot = p.symbol === "WTI" ? wti : brent;
              const delta = spot - p.entryPrice;
              const side = p.side === "LONG" ? 1 : -1;
              return sum + delta * p.sizeBarrels * side;
            }, 0);
            
            const remainingMarginUsed = kept.reduce((sum, p) => sum + p.marginUsed, 0);
            const newPortfolioVal = newCash + remainingMarginUsed + remainingUnrealized;
            const hwm = Math.max(prev.highWaterMark, newPortfolioVal);
            const dd = ((hwm - newPortfolioVal) / hwm) * 100;
            
            addTelemetryLog(
              `Position LIQUIDATED via system ${trade.exitReason}: ${trade.symbol} ${trade.side} at $${trade.exitPrice}. P&L: $${trade.realizedPl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              trade.realizedPl >= 0 ? "success" : "alert"
            );
            
            return {
              ...prev,
              cashBalance: newCash,
              portfolioValue: newPortfolioVal,
              highWaterMark: hwm,
              maxDrawdown: parseFloat(Math.max(prev.maxDrawdown, dd).toFixed(2)),
            };
          });
        });
      }
      return kept;
    });

    // Recalculate portfolio metrics
    setMarketState((prev) => {
      const unrealized = getUnrealizedPl();
      const marginUsed = positions.reduce((sum, p) => sum + p.marginUsed, 0);
      const newPortfolioVal = prev.cashBalance + marginUsed + unrealized;
      const hwm = Math.max(prev.highWaterMark, newPortfolioVal);
      const dd = ((hwm - newPortfolioVal) / hwm) * 100;
      
      const nominalSum = positions.reduce((sum, p) => {
        const mult = p.side === "LONG" ? 1 : -1;
        return sum + p.sizeBarrels * p.entryPrice * mult;
      }, 0);
      const dynamicVar = Math.abs(nominalSum) * (ovx / 100) * 0.05 + 145000;
      
      return {
        ...prev,
        portfolioValue: newPortfolioVal,
        highWaterMark: hwm,
        maxDrawdown: parseFloat(Math.max(prev.maxDrawdown, dd).toFixed(2)),
        valueAtRisk99: parseFloat(dynamicVar.toFixed(0)),
        ovxVolatilityIndex: ovx,
      };
    });

    // Progress vessels along their lines
    setVessels((prev) =>
      prev.map((v) => {
        if (v.status === "Anchored") return v;
        const progressIncrement = 0.5 + Math.random() * 0.5;
        const newProgress = Math.min(100, v.progressPercent + progressIncrement);
        return {
          ...v,
          progressPercent: parseFloat(newProgress.toFixed(1)),
          status: newProgress >= 100 ? "Anchored" : v.status,
          eta: newProgress >= 100 ? "Arrived" : v.eta,
        };
      })
    );
  }, [marketState.wtiPrice, marketState.brentPrice, marketState.gasolinePrice, marketState.heatingOilPrice]);

  const getUnrealizedPl = (): number => {
    let total = 0;
    positions.forEach((pos) => {
      const price = pos.symbol === "WTI" ? marketState.wtiPrice : marketState.brentPrice;
      const sideMult = pos.side === "LONG" ? 1 : -1;
      total += (price - pos.entryPrice) * pos.sizeBarrels * sideMult;
    });
    return total;
  };

  const handleAddAlert = (asset: "WTI" | "Brent", criteria: "ABOVE" | "BELOW", targetPrice: number) => {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const newAlert: CustomPriceAlert = {
      id: "alert_" + Date.now() + "_" + Math.floor(Math.random() * 1e6),
      asset,
      criteria,
      targetPrice,
      createdAt: time,
      isActive: true,
      isTriggered: false,
    };
    setPriceAlerts((prev) => [newAlert, ...prev]);
    addTelemetryLog(
      `Custom price monitor deployed: ${asset} ${criteria.toLowerCase()} $${targetPrice.toFixed(2)}`,
      "info"
    );
  };

  const handleToggleAlert = (id: string) => {
    setPriceAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, isActive: !alert.isActive } : alert))
    );
  };

  const handleDeleteAlert = (id: string) => {
    setPriceAlerts((prev) => prev.filter((alert) => alert.id !== id));
    addTelemetryLog("Price monitor removed.", "info");
  };

  const handleNewsShockTrigger = (newsItem: NewsCard, priceDelta?: number) => {
    if (!newsAlertEnabled) return;
    const deltaVal = priceDelta !== undefined ? Math.abs(priceDelta) : 0;
    const isHighImpact = newsItem.impactRating === "High";
    const shortHeadline =
      newsItem.headline.length > 55 ? newsItem.headline.slice(0, 55) + "..." : newsItem.headline;
      
    if (deltaVal >= newsShiftThreshold || isHighImpact) {
      let msg = `🚨 NEWS SHOCK TRIGGERED: "${shortHeadline}" has high volatility warning metrics.`;
      if (deltaVal > 0 && priceDelta !== undefined) {
        msg += ` Instant price drift shift: $${priceDelta.toFixed(2)}`;
      }
      addTelemetryLog(msg, "warning");
    }
  };

  const handleAnalyzeNews = async (newsItem: NewsCard) => {
    if (newsItem.sentiment && analyzingNewsRef.current === newsItem.id) return;
    
    const setAnalyzing = (list: NewsCard[]) =>
      list.map((item) => (item.id === newsItem.id ? { ...item, isAnalyzing: true } : item));
    if (newsTab === "oilprice") {
      setLiveOilPriceNews(setAnalyzing);
    } else {
      setNewsList(setAnalyzing);
    }
    analyzingNewsRef.current = newsItem.id;
    
    try {
      const res = await fetch("/api/analyze-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headline: newsItem.headline, category: newsItem.category }),
      });
      if (!res.ok) throw new Error("Analysis request failed");
      const data = await res.json();
      
      const updateNews = (list: NewsCard[]) =>
        list.map((item) =>
          item.id === newsItem.id
            ? {
                ...item,
                isAnalyzing: false,
                sentiment: data.sentiment,
                confidence: data.confidence,
                explanation: data.explanation,
                recommendedTrade: data.recommendedTrade,
                impactTimeline: data.impactTimeline,
                targetStop: data.targetStop,
                finbertScore: data.finbertScore,
              }
            : item
        );
      if (newsTab === "oilprice") {
        setLiveOilPriceNews(updateNews);
      } else {
        setNewsList(updateNews);
      }
      addTelemetryLog(
        `AI Insight Generated: OPEC/Geopolitical sentiment evaluated as ${data.sentiment}.`,
        "success"
      );
    } catch (err) {
      console.warn("Failed to analyze news via backend, using fallback metrics:", err);
      
      const isBullish =
        newsItem.headline.toLowerCase().includes("cut") ||
        newsItem.headline.toLowerCase().includes("draw") ||
        newsItem.headline.toLowerCase().includes("disruption") ||
        newsItem.headline.toLowerCase().includes("leak") ||
        newsItem.headline.toLowerCase().includes("strike") ||
        newsItem.headline.toLowerCase().includes("attack");
        
      const fallbackData = {
        sentiment: isBullish ? "Bullish" : "Bearish",
        confidence: 84,
        explanation: isBullish
          ? "Strategic assessment: This news triggers immediate physical supply constraints. Strong buying momentum expected to push nearby WTI/Brent delivery prices up due to tight inventories."
          : "Strategic assessment: Standard inventory or regulatory signals indicate a build in supply or refining margin slowdown, driving near-month pricing down.",
        recommendedTrade: isBullish ? "Long" : "Short",
        targetStop: isBullish ? { target: 2.8, stop: -1 } : { target: -2.1, stop: 0.85 },
        finbertScore: isBullish ? 0.742 : -0.628,
        impactTimeline: isBullish
          ? [
              { time: "1 Hour", priceDelta: 1.1, description: "Instant speculative algorithms bid prompt Brent." },
              { time: "24 Hours", priceDelta: 1.95, description: "Midland vs. WTI differentials widen out." },
              { time: "3 Days", priceDelta: 2.6, description: "Refinery crude margins absorb physical premium." },
              { time: "1 Week", priceDelta: 2.1, description: "Consolidated trading limits set in." },
              { time: "3 Weeks", priceDelta: 0.9, description: "Alternative supplies ease bottlenecks." }
            ]
          : [
              { time: "1 Hour", priceDelta: -0.8, description: "Speculators sell nearby contract tiers." },
              { time: "24 Hours", priceDelta: -1.4, description: "Physical dealers discount spot deliveries." },
              { time: "3 Days", priceDelta: -1.95, description: "Refineries defer purchase requests." },
              { time: "1 Week", priceDelta: -1.1, description: "Consolidates as lower price triggers buying." },
              { time: "3 Weeks", priceDelta: -0.4, description: "Utilization adjustments help rebalance." }
            ],
      };
      
      const updateNewsFallback = (list: NewsCard[]) =>
        list.map((item) =>
          item.id === newsItem.id
            ? {
                ...item,
                isAnalyzing: false,
                ...fallbackData,
              }
            : item
        );
      if (newsTab === "oilprice") {
        setLiveOilPriceNews(updateNewsFallback);
      } else {
        setNewsList(updateNewsFallback);
      }
      addTelemetryLog("AI Insight generated (Local Sandbox Buffer).", "info");
    }
  };

  const handleGenerateNewsAlert = async () => {
    setIsGeneratingAlert(true);
    addTelemetryLog("Contacting broker intelligence desk for breaking news feeds...", "info");
    let currentTrend = "stable";
    if (positions.length > 0) {
      currentTrend = positions[0].side === "LONG" ? "bullish" : "bearish";
    }
    
    try {
      const res = await fetch("/api/generate-news-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentTrend }),
      });
      if (!res.ok) throw new Error("Generator offline");
      const data = await res.json();
      const generatedAlert: NewsCard = {
        id: `gen_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
        time: "Just Now",
        headline: data.headline,
        category: data.category || "Geopolitical",
        source: data.source || "Reuters",
        impactRating: data.impactRating || "High",
        finbertScore: data.finbertScore,
      };
      
      setNewsTab("trump");
      setNewsList((prev) => [generatedAlert, ...prev]);
      setSelectedNewsId(generatedAlert.id);
      setIsGeneratingAlert(false);
      
      const headlineLower = generatedAlert.headline.toLowerCase();
      let priceShift = 0;
      const isSqueeze =
        headlineLower.includes("cut") ||
        headlineLower.includes("draw") ||
        headlineLower.includes("strike") ||
        headlineLower.includes("disruption") ||
        headlineLower.includes("leak") ||
        headlineLower.includes("attack");
        
      if (isSqueeze) {
        priceShift = 2.4 + Math.random() * 1.5;
        addTelemetryLog(
          `⚠️ SEVERE BREAKING: ${generatedAlert.headline} (SQUEEZE DETECTED! Price jumped +$${priceShift.toFixed(2)})`,
          "warning"
        );
      } else {
        priceShift = -(1.8 + Math.random() * 1.2);
        addTelemetryLog(
          `⚠️ SEVERE BREAKING: ${generatedAlert.headline} (LIQUIDATION DETECTED! Price dropped $${priceShift.toFixed(2)})`,
          "alert"
        );
      }
      
      setTicks((prev) =>
        prev.length === 0
          ? prev
          : prev.map((tick, idx) =>
              idx === prev.length - 1
                ? {
                    ...tick,
                    wti: parseFloat((tick.wti + priceShift).toFixed(2)),
                    brent: parseFloat((tick.brent + priceShift * 0.9).toFixed(2)),
                    ovx: parseFloat(Math.min(80, tick.ovx + 8).toFixed(2)),
                  }
                : tick
            )
      );
      
      handleAnalyzeNews(generatedAlert);
      handleNewsShockTrigger(generatedAlert, priceShift);
    } catch (err) {
      console.warn("Using offline generic emergency generator:", err);
      const emergencyAlert: NewsCard = {
        id: `gen_fall_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
        time: "Just Now",
        headline:
          "URGENT: Major Pipeline shutdown reported at Cushing, OK outbound pipeline routing terminals due to sudden pressure leak.",
        category: "Midstream",
        source: "Emergency Network",
        impactRating: "High",
        finbertScore: 0.812,
      };
      
      setNewsTab("trump");
      setNewsList((prev) => [emergencyAlert, ...prev]);
      setSelectedNewsId(emergencyAlert.id);
      setIsGeneratingAlert(false);
      
      const priceShift = 2.85;
      setTicks((prev) =>
        prev.length === 0
          ? prev
          : prev.map((tick, idx) =>
              idx === prev.length - 1
                ? {
                    ...tick,
                    wti: parseFloat((tick.wti + priceShift).toFixed(2)),
                    brent: parseFloat((tick.brent + priceShift * 0.9).toFixed(2)),
                    ovx: parseFloat(Math.min(80, tick.ovx + 10).toFixed(2)),
                  }
                : tick
            )
      );
      
      addTelemetryLog(
        `⚠️ SEVERE CRUDE SUPPLY DISRUPTION: Cushing outlet offline! (Benchmark WTI spikes +$${priceShift})`,
        "warning"
      );
      handleAnalyzeNews(emergencyAlert);
      handleNewsShockTrigger(emergencyAlert, priceShift);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPrice = tradeAsset === "WTI" ? marketState.wtiPrice : marketState.brentPrice;
    const marginNeeded = (tradeVolume * currentPrice) / tradeLeverage;
    
    if (marginNeeded > marketState.cashBalance) {
      addTelemetryLog(
        `Trade Rejected: Insufficient free margin balance. Needed $${marginNeeded.toLocaleString()}, Cash $${marketState.cashBalance.toLocaleString()}`,
        "alert"
      );
      return;
    }
    
    const stopLoss = stopLossInput ? parseFloat(stopLossInput) : undefined;
    const takeProfit = takeProfitInput ? parseFloat(takeProfitInput) : undefined;
    
    if (stopLoss !== undefined) {
      if (tradeSide === "LONG" && stopLoss >= currentPrice) {
        addTelemetryLog("Trade Rejected: Long Stop-Loss must be below entry price.", "alert");
        return;
      }
      if (tradeSide === "SHORT" && stopLoss <= currentPrice) {
        addTelemetryLog("Trade Rejected: Short Stop-Loss must be above entry price.", "alert");
        return;
      }
    }
    
    if (takeProfit !== undefined) {
      if (tradeSide === "LONG" && takeProfit <= currentPrice) {
        addTelemetryLog("Trade Rejected: Long Take Profit must be above entry price.", "alert");
        return;
      }
      if (tradeSide === "SHORT" && takeProfit >= currentPrice) {
        addTelemetryLog("Trade Rejected: Short Take Profit must be below entry price.", "alert");
        return;
      }
    }
    
    const newPosition: Position = {
      id: `pos_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
      symbol: tradeAsset,
      side: tradeSide,
      entryPrice: currentPrice,
      currentPrice: currentPrice,
      sizeBarrels: tradeVolume,
      leverage: tradeLeverage,
      marginUsed: marginNeeded,
      stopLoss,
      takeProfit,
      openTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    };
    
    setPositions((prev) => [newPosition, ...prev]);
    setMarketState((prev) => ({
      ...prev,
      cashBalance: prev.cashBalance - marginNeeded,
    }));
    
    addTelemetryLog(
      `Order Executed: ${tradeSide} ${tradeVolume.toLocaleString()} bbl ${tradeAsset} @ $${currentPrice} with ${tradeLeverage}x leverage.`,
      "success"
    );
    setStopLossInput("");
    setTakeProfitInput("");
  };

  const handleClosePosition = (id: string) => {
    const pos = positions.find((p) => p.id === id);
    if (!pos) return;
    const currentPrice = pos.symbol === "WTI" ? marketState.wtiPrice : marketState.brentPrice;
    const priceDelta = currentPrice - pos.entryPrice;
    const sideMult = pos.side === "LONG" ? 1 : -1;
    const realizedPl = priceDelta * pos.sizeBarrels * sideMult;
    
    setMarketState((prev) => {
      const returnedMargin = pos.marginUsed + realizedPl;
      const newCash = prev.cashBalance + returnedMargin;
      
      const remainingPositions = positions.filter((p) => p.id !== id);
      const remainingUnrealized = remainingPositions.reduce((sum, p) => {
        const spot = p.symbol === "WTI" ? marketState.wtiPrice : marketState.brentPrice;
        const delta = spot - p.entryPrice;
        const side = p.side === "LONG" ? 1 : -1;
        return sum + delta * p.sizeBarrels * side;
      }, 0);
      const remainingMarginUsed = remainingPositions.reduce((sum, p) => sum + p.marginUsed, 0);
      const newPortfolioVal = newCash + remainingMarginUsed + remainingUnrealized;
      
      return {
        ...prev,
        cashBalance: newCash,
        portfolioValue: newPortfolioVal,
      };
    });
    
    setPositions((prev) => prev.filter((p) => p.id !== id));
    setRealizedTrades((prev) => [
      {
        id: pos.id,
        symbol: pos.symbol,
        side: pos.side,
        entryPrice: pos.entryPrice,
        exitPrice: currentPrice,
        sizeBarrels: pos.sizeBarrels,
        leverage: pos.leverage,
        realizedPl,
        closeTime: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        exitReason: "Manual",
      },
      ...prev,
    ]);
    
    addTelemetryLog(
      `Manual Close: Liquidated ${pos.symbol} ${pos.side} at $${currentPrice}. Realized P&L: $${realizedPl.toLocaleString(
        undefined,
        { minimumFractionDigits: 2 }
      )}`,
      realizedPl >= 0 ? "success" : "alert"
    );
  };

  const handleSelectNewsTab = (tab: "trump" | "oilprice") => {
    setNewsTab(tab);
    if (tab === "oilprice") {
      fetchOilPriceNews();
    } else {
      if (newsList.length > 0) {
        setSelectedNewsId(newsList[0].id);
      }
    }
  };

  const currentNewsList = newsTab === "oilprice" ? liveOilPriceNews : newsList;
  const currentNewsItem =
    currentNewsList.find((item) => item.id === selectedNewsId) ||
    currentNewsList[0] ||
    newsList[0];

  // Correlation Matrix scores calculations
  const wtiPrices = ticks.map((t) => t.wti);
  const brentPrices = ticks.map((t) => t.brent);
  const gasolinePrices = ticks.map((t) => t.gasoline ?? t.brent * 0.032 + 0.08);
  const heatingOilPrices = ticks.map((t) => t.heatingOil ?? t.wti * 0.03 + 0.04);
  const ovxValues = ticks.map((t) => t.ovx);
  
  const correlationHeaders = ["WTI", "Brent", "Gasoline", "Heating Oil", "OVX Vol"];
  const assetSeries = [wtiPrices, brentPrices, gasolinePrices, heatingOilPrices, ovxValues];
  
  const correlationMatrix: number[][] = [];
  for (let i = 0; i < assetSeries.length; i++) {
    correlationMatrix[i] = [];
    for (let j = 0; j < assetSeries.length; j++) {
      if (i === j) {
        correlationMatrix[i][j] = 1.0;
      } else if (ticks.length === 0) {
        correlationMatrix[i][j] = 0;
      } else {
        correlationMatrix[i][j] = getCorrelation(assetSeries[i], assetSeries[j]);
      }
    }
  }

  // Trigger high limits and warnings indicator
  const varAlarmActive = marketState.valueAtRisk99 > varThreshold;
  const ovxAlarmActive = marketState.ovxVolatilityIndex > volThreshold;

  return (
    <div className={`min-h-screen bg-[#0c1015] text-slate-100 flex flex-col font-sans relative select-none antialiased overflow-x-hidden ${
      varAlarmActive ? "border-2 border-red-500/80 animate-pulse" : (ovxAlarmActive ? "border-2 border-amber-500/80" : "")
    }`}>
      {/* Background soft glowing blur elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-emerald-900/20 rounded-full blur-[100px]" />
      </div>

      {/* Header element */}
      <header className="relative z-50 sticky top-0 bg-white/5 backdrop-blur-md border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-1.5 bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/30 rounded-lg shadow-lg text-indigo-300">
            <Activity className="w-5 h-5 animate-pulse" id="logo_icon" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide uppercase text-slate-100 flex items-center gap-2">
              LUMINA <span className="text-indigo-400 font-mono font-bold">TRADE</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded font-mono font-normal tracking-wide animate-pulse">
                • LIVE
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">PETROFLOW GATEWAY · GLOBAL FORECAST ENGINE</p>
          </div>
        </div>

        {/* Global indicators tickers */}
        <div className="flex items-center gap-6 overflow-x-auto py-1 scrollbar-none max-w-full md:max-w-xl lg:max-w-3xl xl:max-w-5xl relative z-10">
          <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono">
            <span className="text-xs font-semibold text-slate-300">WTI Contract (M1)</span>
            <span className={`text-xs font-bold font-numeric transition-colors duration-300 ${
              wtiTrend === "up" ? "text-emerald-400" : (wtiTrend === "down" ? "text-red-400" : "text-amber-300")
            }`}>
              ${marketState.wtiPrice.toFixed(2)}
            </span>
            <span className={`text-[10px] font-semibold flex items-center ${
              marketState.wtiChangePercent >= 0 ? "text-emerald-400" : "text-red-400"
            }`}>
              {marketState.wtiChangePercent >= 0 ? <TrendingUp className="w-2.5 h-2.5 mr-0.5" /> : <TrendingDown className="w-2.5 h-2.5 mr-0.5" />}
              {marketState.wtiChangePercent >= 0 ? "+" : ""}{marketState.wtiChangePercent}%
            </span>
          </div>

          <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono">
            <span className="text-xs font-semibold text-slate-300">BRENT (M1)</span>
            <span className={`text-xs font-bold font-numeric transition-colors duration-300 ${
              brentTrend === "up" ? "text-emerald-400" : (brentTrend === "down" ? "text-red-400" : "text-amber-300")
            }`}>
              ${marketState.brentPrice.toFixed(2)}
            </span>
            <span className={`text-[10px] font-semibold flex items-center ${
              marketState.brentChangePercent >= 0 ? "text-emerald-400" : "text-red-400"
            }`}>
              {marketState.brentChangePercent >= 0 ? <TrendingUp className="w-2.5 h-2.5 mr-0.5" /> : <TrendingDown className="w-2.5 h-2.5 mr-0.5" />}
              {marketState.brentChangePercent >= 0 ? "+" : ""}{marketState.brentChangePercent}%
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono text-[11px]">
            <span className="text-slate-400">CBOE OVX:</span>
            <span className={`font-bold ${ovxAlarmActive ? "text-amber-400 animate-pulse font-extrabold" : "text-slate-200"}`}>
              {marketState.ovxVolatilityIndex}%
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono text-[11px]">
            <span className="text-slate-400">EIA STOCK INVENTORY:</span>
            <span className="font-bold text-red-400">-3.4M bbl</span>
            <span className="text-[9px] text-slate-500">Cushing draws</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono text-[11px]">
            <span className="text-slate-400">NET SENTIMENT:</span>
            <span className="font-bold text-emerald-400">82% BULLISH</span>
          </div>
        </div>

        {/* Workspace controls */}
        <div className="flex items-center gap-2 relative z-10">
          <div className="bg-white/5 border border-white/10 rounded-xl p-0.5 flex gap-1 backdrop-blur-md">
            <button
              onClick={() => {
                setDateRange("Today");
                addTelemetryLog("Global filter updated: Intraday 24H", "info");
              }}
              className={`text-[10px] font-semibold px-2 py-1 rounded-lg transition ${
                dateRange === "Today" ? "bg-white/10 text-slate-100 border border-white/10" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Today
            </button>
            <button
              onClick={() => {
                setDateRange("7D");
                addTelemetryLog("Global filter updated: Historic 7D", "info");
              }}
              className={`text-[10px] font-semibold px-2 py-1 rounded-lg transition ${
                dateRange === "7D" ? "bg-white/10 text-slate-100 border border-white/10" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setDateRange("Custom")}
              className={`text-[10px] font-semibold px-2 py-1 rounded-lg transition ${
                dateRange === "Custom" ? "bg-white/10 text-slate-100 border border-white/10" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Custom
            </button>
          </div>

          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-2.5 py-1 backdrop-blur-md">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={selectedLayout}
              onChange={(e) => setSelectedLayout(e.target.value)}
              className="bg-transparent text-xs text-slate-200 border-none focus:outline-none cursor-pointer pr-1"
            >
              <optgroup label="Select Workspace Layout" className="bg-[#0c1015] text-slate-200">
                <option value="morning">Morning Briefing</option>
                <option value="opec">OPEC Session View</option>
                <option value="hurricane">Supply Vulnerability</option>
              </optgroup>
            </select>
          </div>
        </div>
      </header>

      {/* Extreme Risk Warning Strip */}
      {varAlarmActive && (
        <div className="bg-red-500 text-slate-950 text-[11px] font-bold py-1 px-4 text-center tracking-wider animate-pulse uppercase flex items-center justify-center gap-2 relative z-20">
          <ShieldAlert className="w-4 h-4" />
          ALERT VALUE-AT-RISK EXCEEDS PORTFOLIO DESK THRESHOLD ($
          {marketState.valueAtRisk99.toLocaleString()} &gt; ${varThreshold.toLocaleString()}) - CLOSE POSITIONS OR LOWER LEVERAGE SIZES IMMEDIATELY
        </div>
      )}

      {/* Main dashboard columns layout */}
      <main className="flex-1 p-4 grid grid-cols-1 xl:grid-cols-12 gap-4 relative z-10">
        
        {/* Left Column: Metrics, Spreads, Choke Points, PMI, Fundamentals, CFTC */}
        <section className="xl:col-span-3 flex flex-col gap-4">
          
          {/* Spreads & Margins grid widget */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between gap-2 mb-3">
              <span className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" /> Oil Spreads & Margins
              </span>
              <span className="text-[9px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono uppercase">
                Real-Time
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">Brent-WTI</div>
                <div className="text-sm font-bold text-sky-400 font-numeric">
                  ${(marketState.brentPrice - marketState.wtiPrice).toFixed(2)}/bbl
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">Gasoline Crack</div>
                <div className="text-sm font-bold text-emerald-400 font-numeric">
                  ${(marketState.gasolinePrice * 42 - marketState.wtiPrice).toFixed(2)}/bbl
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">Heating Oil Crack</div>
                <div className="text-sm font-bold text-amber-400 font-numeric">
                  ${(marketState.heatingOilPrice * 42 - marketState.wtiPrice).toFixed(2)}/bbl
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">3-2-1 Crack</div>
                <div className="text-sm font-bold text-purple-400 font-numeric">
                  ${((2 * (marketState.gasolinePrice * 42) + marketState.heatingOilPrice * 42 - 3 * marketState.wtiPrice) / 3).toFixed(2)}/bbl
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">Gas-HO Spread</div>
                <div className="text-sm font-bold text-indigo-400 font-numeric">
                  ${((marketState.gasolinePrice - marketState.heatingOilPrice) * 42).toFixed(2)}/bbl
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">WTI-WCS Heavy</div>
                <div className="text-sm font-bold text-rose-400 font-numeric">-$14.50/bbl</div>
              </div>
            </div>

            {/* Pearson Correlation Matrix table */}
            <div className="mt-4 border-t border-white/5 pt-3">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-2 font-semibold flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-emerald-400" /> Pearson Correlation Matrix
              </span>
              
              <div className="grid grid-cols-6 gap-1 text-center font-mono">
                <div className="text-[8px] text-slate-500 font-sans flex items-center justify-center">Asset</div>
                {correlationHeaders.map((header) => (
                  <div key={header} className="text-[8px] text-slate-400 font-bold bg-white/5 py-0.5 rounded uppercase font-mono">
                    {header === "Heating Oil" ? "HO" : header === "Gasoline" ? "GAS" : header === "OVX Vol" ? "OVX" : header.slice(0, 3)}
                  </div>
                ))}
                
                {correlationHeaders.map((headerRow, rowIndex) => {
                  const rowShortName =
                    headerRow === "Heating Oil" ? "HO" : headerRow === "Gasoline" ? "GAS" : headerRow === "OVX Vol" ? "OVX" : headerRow.slice(0, 3);
                    
                  return (
                    <React.Fragment key={headerRow}>
                      <div className="text-[8px] text-slate-400 font-bold bg-white/5 py-1 rounded flex items-center justify-center uppercase font-mono">
                        {rowShortName}
                      </div>
                      {correlationHeaders.map((headerCol, colIndex) => {
                        const score = correlationMatrix[rowIndex]?.[colIndex] ?? 0;
                        let cellBg = "bg-white/5";
                        let cellTextColor = "text-slate-400";
                        
                        if (score > 0.8) {
                          cellBg = "bg-emerald-500/25 border border-emerald-500/20";
                          cellTextColor = "text-emerald-300 font-extrabold";
                        } else if (score > 0.4) {
                          cellBg = "bg-emerald-500/10 border border-emerald-500/10";
                          cellTextColor = "text-emerald-250 font-bold";
                        } else if (score < -0.4) {
                          cellBg = "bg-rose-500/10 border border-rose-500/10";
                          cellTextColor = "text-rose-300 font-bold";
                        } else if (score < -0.8) {
                          cellBg = "bg-rose-500/25 border border-rose-500/20";
                          cellTextColor = "text-rose-400 font-extrabold";
                        } else {
                          cellBg = "bg-slate-905 border border-white/5";
                          cellTextColor = "text-slate-300";
                        }
                        
                        return (
                          <div
                            key={headerCol}
                            className={`text-[9px] py-1 rounded flex flex-col items-center justify-center transition-all duration-300 cursor-help ${cellBg} ${cellTextColor}`}
                            title={`${headerRow} vs ${headerCol}: Correlation score: ${score.toFixed(2)}`}
                          >
                            {score >= 0 ? `+${score.toFixed(2)}` : score.toFixed(2)}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </div>
              <div className="flex justify-between items-center text-[8px] text-slate-500 font-mono mt-2">
                <span>-1.0 inverse</span>
                <span>+1.0 synergy</span>
              </div>
            </div>
          </div>

          {/* Global Benchmark Spreads list */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between gap-2 mb-3">
              <span className="flex items-center gap-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" /> Global Benchmark Spreads
              </span>
              <span className="text-[9px] text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 rounded-sm font-bold tracking-wider">
                LIVE API
              </span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center transition hover:bg-white/10">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">Brent / WTI Spread</div>
                  <span className="text-[9px] text-slate-500 uppercase font-mono">Brent premium over WTI</span>
                </div>
                <div className="text-right font-mono">
                  <span className={`text-xs font-bold block ${
                    marketState.brentPrice - marketState.wtiPrice >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {marketState.brentPrice - marketState.wtiPrice >= 0 ? "+" : ""}${(marketState.brentPrice - marketState.wtiPrice).toFixed(2)}/bbl
                  </span>
                  <span className="text-[9px] text-slate-500">Global arbitrage</span>
                </div>
              </div>

              <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center transition hover:bg-white/10">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">Gasoline Crack Spread</div>
                  <span className="text-[9px] text-slate-500 uppercase font-mono">RBOB vs WTI Margin</span>
                </div>
                <div className="text-right font-mono">
                  <span className={`text-xs font-bold block ${
                    marketState.gasolinePrice * 42 - marketState.wtiPrice >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {marketState.gasolinePrice * 42 - marketState.wtiPrice >= 0 ? "+" : ""}${(marketState.gasolinePrice * 42 - marketState.wtiPrice).toFixed(2)}/bbl
                  </span>
                  <span className="text-[9px] text-slate-500">Refinery margin</span>
                </div>
              </div>

              <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center transition hover:bg-white/10">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">Heating Oil Crack Spread</div>
                  <span className="text-[9px] text-slate-500 uppercase font-mono">ULSD vs WTI Margin</span>
                </div>
                <div className="text-right font-mono">
                  <span className={`text-xs font-bold block ${
                    marketState.heatingOilPrice * 42 - marketState.wtiPrice >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {marketState.heatingOilPrice * 42 - marketState.wtiPrice >= 0 ? "+" : ""}${(marketState.heatingOilPrice * 42 - marketState.wtiPrice).toFixed(2)}/bbl
                  </span>
                  <span className="text-[9px] text-slate-500">Distillate margin</span>
                </div>
              </div>
            </div>
          </div>

          {/* Choke Point Watch — Live AIS Maritime Monitoring */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-bold text-slate-200">⚓ Choke Point Watch</span>
                {aisConnected && (
                  <span className="text-[8px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-mono tracking-wide">LIVE</span>
                )}
              </div>
              <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full transition-all ${aisConnected ? 'bg-emerald-500 animate-pulse shadow-emerald-500/50 shadow-sm' : 'bg-rose-500'}`}></span>
                {aisConnected ? 'aisstream.io' : 'reconnecting…'}
              </span>
            </div>

            {/* 3 Choke Point KPI Cards */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {([
                { key: 'rotterdam', label: 'Rotterdam',         flag: '🇳🇱', risk: chokePoints.rotterdam > 30 ? 'high' : chokePoints.rotterdam > 15 ? 'med' : 'low' },
                { key: 'malacca',   label: 'Str. of Malacca',   flag: '🇲🇾', risk: chokePoints.malacca   > 25 ? 'high' : chokePoints.malacca   > 12 ? 'med' : 'low' },
                { key: 'houston',   label: 'Houston Channel',   flag: '🇺🇸', risk: chokePoints.houston   > 20 ? 'high' : chokePoints.houston   > 10 ? 'med' : 'low' },
              ] as const).map(({ key, label, flag, risk }) => {
                const count = chokePoints[key];
                const riskColor = risk === 'high' ? 'text-rose-400' : risk === 'med' ? 'text-amber-400' : 'text-emerald-400';
                const riskBg   = risk === 'high' ? 'bg-rose-500/10 border-rose-500/20' : risk === 'med' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-emerald-500/10 border-emerald-500/20';
                const vessels  = aisVesselDetails[key];
                return (
                  <div key={key} className={`flex flex-col p-2 rounded-xl border ${riskBg}`}>
                    <div className="flex items-center gap-1 mb-1">
                      <span className="text-[9px]">{flag}</span>
                      <span className="text-[9px] font-bold text-slate-300 leading-tight truncate">{label}</span>
                    </div>
                    <span className={`text-2xl font-mono font-black ${riskColor} leading-none`}>
                      {aisConnected ? count : '—'}
                    </span>
                    <span className="text-[8px] text-slate-500 font-mono mt-0.5">vessels tracked</span>
                    {vessels && vessels.length > 0 && (
                      <div className="mt-2 border-t border-white/5 pt-1.5 space-y-0.5">
                        {vessels.slice(0, 3).map(v => (
                          <div key={v.mmsi} className="flex justify-between items-center">
                            <span className="text-[8px] text-slate-400 truncate max-w-[65%] font-mono">{v.name}</span>
                            <span className="text-[8px] text-slate-500 font-mono">{v.sog.toFixed(1)}kn</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {(!vessels || vessels.length === 0) && aisConnected && (
                      <div className="mt-1 text-[8px] text-slate-600 font-mono italic">waiting for data…</div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Activity Log */}
            {aisActivityLog.length > 0 && (
              <div className="border-t border-white/5 pt-2">
                <div className="text-[9px] text-slate-500 font-mono mb-1.5 uppercase tracking-widest">Recent Sightings</div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {aisActivityLog.slice(0, 8).map((entry, i) => (
                    <div key={`${entry.mmsi}-${i}`} className="flex items-center gap-1.5 text-[8px] font-mono">
                      <span className="text-slate-600">{entry.time}</span>
                      <span className="text-emerald-400/80 truncate max-w-[90px]">{entry.name}</span>
                      <span className="text-slate-600">@</span>
                      <span className="text-slate-400 truncate">{entry.choke}</span>
                      <span className="ml-auto text-slate-500">{entry.sog.toFixed(1)}kn</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Offline / not yet connected state */}
            {!aisConnected && aisActivityLog.length === 0 && (
              <div className="text-center py-2 text-[9px] text-slate-600 font-mono animate-pulse">
                Connecting to aisstream.io…
              </div>
            )}
          </div>

          {/* PMI Widget */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-3">
              <span className="text-[12px] font-bold text-slate-200">PMI</span>
              <span className="text-xs text-slate-500 font-mono">FRED (St Louis Fed)</span>
            </div>
            {!pmiData || pmiData.length === 0 ? (
              <div className="flex items-center justify-center text-slate-555 text-xs py-4 animate-pulse">
                Awaiting API Key or Loading...
              </div>
            ) : (
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-[11px] font-bold text-slate-200">US Manufacturing Health — PMI Proxy</h3>
                  <div className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    parseFloat(pmiData[0].value) > 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                  }`}>
                    {parseFloat(pmiData[0].value) > 0 ? "EXPANSION" : "CONTRACTION"}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4 mt-2">
                  <div className="flex flex-col">
                    <span className={`text-2xl font-mono font-bold ${parseFloat(pmiData[0].value) > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {parseFloat(pmiData[0].value).toFixed(1)}
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1 leading-tight">Regional composite (50 = neutral)</span>
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xl font-mono font-bold ${
                      pmiData.length > 1 && (parseFloat(pmiData[0].value) - parseFloat(pmiData[1].value)) > 0 ? "text-emerald-400" : "text-rose-400"
                    }`}>
                      {pmiData.length > 1 ? (
                        ((parseFloat(pmiData[0].value) - parseFloat(pmiData[1].value)) > 0 ? "+" : "") + 
                        (parseFloat(pmiData[0].value) - parseFloat(pmiData[1].value)).toFixed(1)
                      ) : "---"}
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1 leading-tight">vs last month</span>
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xl font-mono font-bold ${parseFloat(pmiData[0].value) > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {parseFloat(pmiData[0].value) > 0 ? "expansion" : "contraction"}
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1 leading-tight">state</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xl font-mono font-bold text-slate-300">1</span>
                    <span className="text-[9px] text-slate-500 mt-1 leading-tight">surveys included</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Fundamentals Strip weekly macro reports */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-3">
              <span className="text-[12px] font-bold text-slate-200">Fundamentals Strip</span>
              <span className="text-[10px] text-slate-500 font-mono">EIA & Baker Hughes (weekly)</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-slate-200 mb-0.5">Active US Rotary Rigs</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-mono text-slate-300">
                    {rigsData.length > 0 ? rigsData[rigsData.length - 1].totalRigs : "---"}
                  </span>
                  <span className="text-[10px] text-slate-450">rigs</span>
                </div>
                <div className={`text-[11px] font-bold ${
                  rigsData.length > 1 && (rigsData[rigsData.length - 1].totalRigs - rigsData[rigsData.length - 2].totalRigs) >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {rigsData.length > 1 && (rigsData[rigsData.length - 1].totalRigs - rigsData[rigsData.length - 2].totalRigs) >= 0 ? "▲" : "▼"}{" "}
                  {rigsData.length > 1 ? Math.abs(rigsData[rigsData.length - 1].totalRigs - rigsData[rigsData.length - 2].totalRigs) : 0}
                </div>
                <span className="text-[9px] text-slate-500 font-mono mt-1 leading-tight">Baker Hughes · combined</span>
              </div>

              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-slate-200 mb-0.5">US Crude Storage</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-mono text-slate-300">
                    {eiaData && eiaData.crudeStorage ? eiaData.crudeStorage.value.toFixed(1) : "---"}
                  </span>
                  <span className="text-[10px] text-slate-450">M bbl</span>
                </div>
                <div className={`text-[11px] font-bold ${
                  eiaData && eiaData.crudeStorage && eiaData.crudeStorage.change > 0 ? "text-emerald-400" : (eiaData && eiaData.crudeStorage && eiaData.crudeStorage.change < 0 ? "text-rose-400" : "text-slate-400")
                }`}>
                  {eiaData && eiaData.crudeStorage && eiaData.crudeStorage.change > 0 ? "▲" : (eiaData && eiaData.crudeStorage && eiaData.crudeStorage.change < 0 ? "▼" : "▬")}{" "}
                  {eiaData && eiaData.crudeStorage ? Math.abs(eiaData.crudeStorage.change).toFixed(1) : "0.0"}
                </div>
                <span className="text-[9px] text-slate-500 font-mono mt-1 leading-tight">EIA commercial stocks</span>
              </div>

              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-slate-200 mb-0.5">OPEC Production</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-mono text-slate-300">
                    {eiaData && eiaData.opecProduction ? eiaData.opecProduction.value.toFixed(2) : "---"}
                  </span>
                  <span className="text-[10px] text-slate-455">M bpd</span>
                </div>
                <div className={`text-[11px] font-bold ${
                  eiaData && eiaData.opecProduction && eiaData.opecProduction.change > 0 ? "text-emerald-400" : (eiaData && eiaData.opecProduction && eiaData.opecProduction.change < 0 ? "text-rose-400" : "text-slate-400")
                }`}>
                  {eiaData && eiaData.opecProduction && eiaData.opecProduction.change > 0 ? "▲ +" : (eiaData && eiaData.opecProduction && eiaData.opecProduction.change < 0 ? "▼ " : "▬ ")}
                  {eiaData && eiaData.opecProduction ? eiaData.opecProduction.change.toFixed(2) : "0.00"}
                </div>
                <span className="text-[9px] text-slate-500 font-mono mt-1 leading-tight">vs quota SIMULATED</span>
              </div>

              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-slate-200 mb-0.5">Cushing Inventory</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-mono text-slate-300">
                    {eiaData && eiaData.cushingInventory ? eiaData.cushingInventory.value.toFixed(1) : "---"}
                  </span>
                  <span className="text-[10px] text-slate-455">M bbl</span>
                </div>
                <div className={`text-[11px] font-bold ${
                  eiaData && eiaData.cushingInventory && eiaData.cushingInventory.change > 0 ? "text-emerald-400" : (eiaData && eiaData.cushingInventory && eiaData.cushingInventory.change < 0 ? "text-rose-400" : "text-slate-400")
                }`}>
                  {eiaData && eiaData.cushingInventory && eiaData.cushingInventory.change > 0 ? "▲" : (eiaData && eiaData.cushingInventory && eiaData.cushingInventory.change < 0 ? "▼" : "▬")}{" "}
                  {eiaData && eiaData.cushingInventory ? Math.abs(eiaData.cushingInventory.change).toFixed(1) : "0.0"}
                </div>
                <span className="text-[9px] text-slate-500 font-mono mt-1 leading-tight">WTI delivery hub stocks</span>
              </div>
            </div>
          </div>

          {/* CFTC Commitment of Traders Widget */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <span>CFTC Commitment of Traders — NYMEX WTI</span>
            </h3>
            {cotData ? (
              cotData.length === 0 ? (
                <div className="h-32 flex items-center justify-center text-slate-500 text-xs">No COT data available</div>
              ) : (
                <div className="text-left space-y-3">
                  <div className="text-xs text-slate-400 font-mono">
                    report {new Date(cotData[0].report_date_as_yyyy_mm_dd).toISOString().split("T")[0]}
                    <br />
                    CFTC Socrata API (Disaggregated, WTI 067411)
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {(() => {
                      const l = parseInt(cotData[0].m_money_positions_long_all) || 0;
                      const s = parseInt(cotData[0].m_money_positions_short_all) || 0;
                      const cl = parseInt(cotData[0].change_in_m_money_long_all) || 0;
                      const cs = parseInt(cotData[0].change_in_m_money_short_all) || 0;
                      const net = l - s;
                      const wow = cl - cs;
                      const toK = (val: number) => (val / 1000).toFixed(1) + "k";
                      return (
                        <div>
                          <div className="text-sm font-bold text-slate-200">Managed Money</div>
                          <div className={`text-sm font-mono ${net >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            {wow > 0 ? "+" : ""}{toK(net)} net
                          </div>
                          <div className={`text-xs font-mono ${wow >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            WoW {wow > 0 ? "+" : ""}{toK(wow)}
                          </div>
                          <div className="text-xs font-mono text-slate-500">L {toK(l)} · S {toK(s)}</div>
                        </div>
                      );
                    })()}
                    {(() => {
                      const l = parseInt(cotData[0].prod_merc_positions_long_all) || 0;
                      const s = parseInt(cotData[0].prod_merc_positions_short_all) || 0;
                      const cl = parseInt(cotData[0].change_in_prod_merc_long_all) || 0;
                      const cs = parseInt(cotData[0].change_in_prod_merc_short_all) || 0;
                      const net = l - s;
                      const wow = cl - cs;
                      const toK = (val: number) => (val / 1000).toFixed(1) + "k";
                      return (
                        <div>
                          <div className="text-sm font-bold text-slate-200">Producers</div>
                          <div className={`text-sm font-mono ${net >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            {wow > 0 ? "+" : ""}{toK(net)} net
                          </div>
                          <div className={`text-xs font-mono ${wow >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            WoW {wow > 0 ? "+" : ""}{toK(wow)}
                          </div>
                          <div className="text-xs font-mono text-slate-500">L {toK(l)} · S {toK(s)}</div>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="text-[9px] text-slate-500 leading-tight mt-3">
                    Net = long minus short contracts (1 contract = 1,000 bbl). Managed Money = hedge funds. Producers = physical hedgers. WoW = week-over-week change.
                  </div>
                </div>
              )
            ) : (
              <div className="h-32 flex items-center justify-center text-slate-505 text-xs animate-pulse">
                Loading COT Data...
              </div>
            )}
          </div>
        </section>

        {/* Center Column: Charts, Forward Curves, Freight overlays */}
        <section className="xl:col-span-6 flex flex-col gap-4">
          
          {/* Main Futures Chart Widget */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3 mb-3">
              <div>
                <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />{" "}
                  {selectedChartAsset} Interactive Futures Chart Terminal
                </h2>
                <span className="text-[10px] text-slate-400 font-medium">
                  {selectedChartAsset === "WTI" && "West Texas Intermediate Crude Spot Price (USD / Barrel)"}
                  {selectedChartAsset === "Brent" && "North Sea Brent Blend Crude Spot Price (USD / Barrel)"}
                  {selectedChartAsset === "Gasoline" && "RBOB Premium Unleaded Gasoline NYMEX Spot (USD / Gallon)"}
                  {selectedChartAsset === "Heating Oil" && "No. 2 Heating Oil New York Harbor Spot (USD / Gallon)"}
                </span>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
                  {["WTI", "Brent", "Gasoline", "Heating Oil"].map((asset) => (
                    <button
                      key={asset}
                      type="button"
                      onClick={() => setSelectedChartAsset(asset)}
                      className={`px-2 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${
                        selectedChartAsset === asset ? "bg-emerald-500/20 text-emerald-300 font-bold" : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {asset === "Heating Oil" ? "Heating" : asset}
                    </button>
                  ))}
                </div>

                <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => setChartType("area")}
                    className={`px-2.5 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${
                      chartType === "area" ? "bg-indigo-500/25 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Area
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartType("candle")}
                    className={`px-2.5 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${
                      chartType === "candle" ? "bg-indigo-500/25 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Candles
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartType("tradingview")}
                    className={`px-2.5 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${
                      chartType === "tradingview" ? "bg-indigo-500/25 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    TradingView
                  </button>
                </div>

                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSma50}
                    onChange={() => setShowSma50(!showSma50)}
                    className="rounded border-white/15 bg-white/5 text-amber-500 focus:ring-0 cursor-pointer"
                  />
                  <span>SMA-50</span>
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSma200}
                    onChange={() => setShowSma200(!showSma200)}
                    className="rounded border-white/15 bg-white/5 text-indigo-500 focus:ring-0 cursor-pointer"
                  />
                  <span>SMA-200</span>
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBB}
                    onChange={() => setShowBB(!showBB)}
                    className="rounded border-white/15 bg-white/5 text-pink-500 focus:ring-0 cursor-pointer"
                  />
                  <span>BB</span>
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer mr-2">
                  <input
                    type="checkbox"
                    checked={showFib}
                    onChange={() => setShowFib(!showFib)}
                    className="rounded border-white/15 bg-white/5 text-cyan-500 focus:ring-0 cursor-pointer"
                  />
                  <span>Fibonacci</span>
                </label>
              </div>
            </div>

            {chartType === "tradingview" ? (
              <div className="h-[420px] w-full relative">
                <TradingViewWidget asset={selectedChartAsset} />
              </div>
            ) : (
              <div className="h-[280px] w-full relative">
                {(() => {
                  const chartData = ticks.map((tick, idx) => {
                    let price = tick.wti;
                    let open = tick.open ?? tick.wti;
                    let close = tick.close ?? tick.wti;
                    let high = tick.high ?? tick.wti;
                    let low = tick.low ?? tick.wti;
                    
                    if (selectedChartAsset === "Brent") {
                      price = tick.brent;
                      open = tick.brent_open ?? tick.brent;
                      close = tick.brent_close ?? tick.brent;
                      high = tick.brent_high ?? tick.brent;
                      low = tick.brent_low ?? tick.brent;
                    } else if (selectedChartAsset === "Gasoline") {
                      const baseline = tick.brent * 0.032 + 0.08;
                      price = tick.gasoline ?? baseline;
                      open = tick.gasoline_open ?? baseline;
                      close = tick.gasoline_close ?? baseline;
                      high = tick.gasoline_high ?? baseline;
                      low = tick.gasoline_low ?? baseline;
                    } else if (selectedChartAsset === "Heating Oil") {
                      const baseline = tick.wti * 0.03 + 0.04;
                      price = tick.heatingOil ?? baseline;
                      open = tick.heatingOil_open ?? baseline;
                      close = tick.heatingOil_close ?? baseline;
                      high = tick.heatingOil_high ?? baseline;
                      low = tick.heatingOil_low ?? baseline;
                    }

                    const last10 = ticks.slice(Math.max(0, idx - 9), idx + 1).map((t) =>
                      selectedChartAsset === "Brent"
                        ? t.brent
                        : selectedChartAsset === "Gasoline"
                          ? (t.gasoline ?? t.brent * 0.032 + 0.08)
                          : selectedChartAsset === "Heating Oil"
                            ? (t.heatingOil ?? t.wti * 0.03 + 0.04)
                            : t.wti
                    );
                    const sma50Val = last10.reduce((a, b) => a + b, 0) / last10.length;

                    const last25 = ticks.slice(Math.max(0, idx - 24), idx + 1).map((t) =>
                      selectedChartAsset === "Brent"
                        ? t.brent
                        : selectedChartAsset === "Gasoline"
                          ? (t.gasoline ?? t.brent * 0.032 + 0.08)
                          : selectedChartAsset === "Heating Oil"
                            ? (t.heatingOil ?? t.wti * 0.03 + 0.04)
                            : t.wti
                    );
                    const sma200Val = last25.reduce((a, b) => a + b, 0) / last25.length;

                    const bbMultiplier = selectedChartAsset === "Gasoline" || selectedChartAsset === "Heating Oil" ? 0.04 : 1.25;
                    const upperBBVal = sma50Val + bbMultiplier;
                    const lowerBBVal = sma50Val - bbMultiplier;

                    return {
                      ...tick,
                      activePrice: parseFloat(price.toFixed(3)),
                      openVal: parseFloat(open.toFixed(3)),
                      closeVal: parseFloat(close.toFixed(3)),
                      highVal: parseFloat(high.toFixed(3)),
                      lowVal: parseFloat(low.toFixed(3)),
                      candleWick: [parseFloat(low.toFixed(3)), parseFloat(high.toFixed(3))],
                      candleBody: [parseFloat(open.toFixed(3)), parseFloat(close.toFixed(3))],
                      sma50: parseFloat(sma50Val.toFixed(3)),
                      sma200: parseFloat(sma200Val.toFixed(3)),
                      upperBB: parseFloat(upperBBVal.toFixed(3)),
                      lowerBB: parseFloat(lowerBBVal.toFixed(3)),
                    };
                  });

                  const isProducts = selectedChartAsset === "Gasoline" || selectedChartAsset === "Heating Oil";
                  const formatter = (v: number) => `$${v.toFixed(isProducts ? 3 : 2)}`;

                  let maxPrice = 80.5;
                  let fib618 = 78.7;
                  let fib50 = 77.2;
                  let fib382 = 75.8;
                  let minPrice = 73.5;
                  if (chartData.length > 0) {
                    const prices = chartData.map((d) => d.activePrice);
                    const high = Math.max(...prices);
                    const low = Math.min(...prices);
                    const range = high - low;
                    if (range > 0) {
                      maxPrice = high;
                      fib618 = high - range * 0.382;
                      fib50 = high - range * 0.5;
                      fib382 = high - range * 0.618;
                      minPrice = low;
                    }
                  }

                  return (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorWti" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="timestamp" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis
                          domain={["auto", "auto"]}
                          stroke="#475569"
                          fontSize={10}
                          tickLine={false}
                          orientation="right"
                          tickFormatter={(v) => v.toFixed(isProducts ? 3 : 1)}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0c1015",
                            borderColor: "rgba(255,255,255,0.1)",
                            color: "#f1f5f9",
                            borderRadius: "12px",
                          }}
                          labelStyle={{ fontSize: "11px", color: "#94a3b8" }}
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const tick = payload[0].payload;
                              return (
                                <div className="bg-slate-950/95 border border-white/15 p-3 rounded-2xl text-[11px] font-mono shadow-2xl backdrop-blur-md min-w-[140px]">
                                  <p className="text-slate-400 mb-1.5 border-b border-white/5 pb-1 font-bold">
                                    Time: {label}
                                  </p>
                                  <p className="text-indigo-400 mb-1.5 uppercase font-bold">
                                    {selectedChartAsset} Spot
                                  </p>
                                  {chartType === "candle" ? (
                                    <div className="space-y-1">
                                      <p className="flex justify-between gap-4 text-slate-400">
                                        Open: <span className="text-slate-100 font-bold">{formatter(tick.openVal)}</span>
                                      </p>
                                      <p className="flex justify-between gap-4 text-emerald-400 font-semibold">
                                        High: <span className="text-slate-100 font-bold">{formatter(tick.highVal)}</span>
                                      </p>
                                      <p className="flex justify-between gap-4 text-red-400 font-semibold">
                                        Low: <span className="text-slate-100 font-bold">{formatter(tick.lowVal)}</span>
                                      </p>
                                      <p className="flex justify-between gap-4 text-slate-400">
                                        Close: <span className="text-slate-100 font-bold">{formatter(tick.closeVal)}</span>
                                      </p>
                                    </div>
                                  ) : (
                                    <p className="text-indigo-300 flex justify-between gap-4">
                                      Spot: <span className="text-slate-100 font-bold">{formatter(tick.activePrice)}</span>
                                    </p>
                                  )}
                                  <p className="text-slate-500 mt-2 text-[10px] border-t border-white/5 pt-1">
                                    Vol: {tick.volume.toLocaleString()}
                                  </p>
                                  {payload.map((item, idx) => {
                                    if (
                                      item.name &&
                                      !["candleWick", "candleBody", "Wick", "Body", "activePrice"].includes(item.name)
                                    ) {
                                      const val = typeof item.value === "number" ? item.value : 0;
                                      return (
                                        <p key={idx} style={{ color: item.stroke }} className="text-[10px] mt-0.5">
                                          {item.name}: {formatter(val)}
                                        </p>
                                      );
                                    }
                                    return null;
                                  })}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        
                        {chartType === "area" ? (
                          <Area
                            type="monotone"
                            dataKey="activePrice"
                            stroke="#10b981"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorWti)"
                            name={`${selectedChartAsset} Price`}
                          />
                        ) : [
                          <Bar
                            key="wick"
                            dataKey="candleWick"
                            barSize={1}
                            name="Wick"
                          >
                            {chartData.map((entry, index) => (
                              <Cell
                                key={`wick-cell-${index}`}
                                fill={entry.closeVal >= entry.openVal ? "#10b981" : "#ef4444"}
                              />
                            ))}
                          </Bar>,
                          <Bar
                            key="body"
                            dataKey="candleBody"
                            barSize={6}
                            name="Body"
                          >
                            {chartData.map((entry, index) => (
                              <Cell
                                key={`body-cell-${index}`}
                                fill={entry.closeVal >= entry.openVal ? "#10b981" : "#ef4444"}
                              />
                            ))}
                          </Bar>
                        ]}

                        {showSma50 && (
                          <Line
                            type="monotone"
                            dataKey="sma50"
                            stroke="#f59e0b"
                            strokeWidth={1.5}
                            dot={false}
                            strokeDasharray="3 3"
                            name="SMA 50"
                          />
                        )}
                        {showSma200 && (
                          <Line
                            type="monotone"
                            dataKey="sma200"
                            stroke="#6366f1"
                            strokeWidth={1.5}
                            dot={false}
                            strokeDasharray="4 4"
                            name="SMA 200"
                          />
                        )}
                        {showBB && [
                          <Line
                            key="ubb"
                            type="monotone"
                            dataKey="upperBB"
                            stroke="#ec4899"
                            strokeWidth={1}
                            dot={false}
                            name="Upper BB"
                          />,
                          <Line
                            key="lbb"
                            type="monotone"
                            dataKey="lowerBB"
                            stroke="#ec4899"
                            strokeWidth={1}
                            dot={false}
                            name="Lower BB"
                          />
                        ]}

                        {showFib && chartData.length > 0 && [
                          <ReferenceLine
                            key="fib100"
                            y={maxPrice}
                            label={{
                              value: `Fib 100% (${maxPrice.toFixed(isProducts ? 3 : 2)})`,
                              fill: "#ef4444",
                              fontSize: 10,
                              position: "insideRight",
                            }}
                            stroke="#ef4444"
                            strokeDasharray="2 4"
                          />,
                          <ReferenceLine
                            key="fib618"
                            y={fib618}
                            label={{
                              value: `Fib 61.8% (${fib618.toFixed(isProducts ? 3 : 2)})`,
                              fill: "#fb923c",
                              fontSize: 10,
                              position: "insideRight",
                            }}
                            stroke="#fb923c"
                            strokeDasharray="2 4"
                          />,
                          <ReferenceLine
                            key="fib50"
                            y={fib50}
                            label={{
                              value: `Fib 50.0% (${fib50.toFixed(isProducts ? 3 : 2)})`,
                              fill: "#fbbf24",
                              fontSize: 10,
                              position: "insideRight",
                            }}
                            stroke="#fbbf24"
                            strokeDasharray="2 4"
                          />,
                          <ReferenceLine
                            key="fib382"
                            y={fib382}
                            label={{
                              value: `Fib 38.2% (${fib382.toFixed(isProducts ? 3 : 2)})`,
                              fill: "#22c55e",
                              fontSize: 10,
                              position: "insideRight",
                            }}
                            stroke="#22c55e"
                            strokeDasharray="2 4"
                          />,
                          <ReferenceLine
                            key="fib0"
                            y={minPrice}
                            label={{
                              value: `Fib 0.0% (${minPrice.toFixed(isProducts ? 3 : 2)})`,
                              fill: "#10b981",
                              fontSize: 10,
                              position: "insideRight",
                            }}
                            stroke="#10b981"
                            strokeDasharray="2 4"
                          />
                        ]}
                      </ComposedChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Global Supply & Demand balance widget */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full">
            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
              <div className="lg:w-1/3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-emerald-400" /> Global Supply & Demand Balance
                    </h3>
                    <div className={`px-1.5 py-0.5 rounded-sm text-[8px] font-bold tracking-wider ${
                      supplyDemandSimulated ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                    }`}>
                      {supplyDemandSimulated ? "SIMULATED" : "LIVE API"}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal mb-4">
                    Track global petroleum supply versus demand projections based on the latest EIA Short-Term Energy Outlook.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-[#0c1015]/40 p-2.5 rounded-xl border border-white/10 text-center">
                      <span className="text-[8px] text-slate-500 block font-mono">GLO SUPPLY</span>
                      <span className="text-xs font-bold text-emerald-400">
                        {supplyDemandData.length > 0 ? supplyDemandData[supplyDemandData.length - 1].supply.toFixed(1) : "N/A"} mb/d
                      </span>
                    </div>
                    <div className="bg-[#0c1015]/40 p-2.5 rounded-xl border border-white/10 text-center">
                      <span className="text-[8px] text-slate-500 block font-mono">GLO DEMAND</span>
                      <span className="text-xs font-bold text-indigo-400">
                        {supplyDemandData.length > 0 ? supplyDemandData[supplyDemandData.length - 1].demand.toFixed(1) : "N/A"} mb/d
                      </span>
                    </div>
                    <div className="bg-[#0c1015]/40 p-2.5 rounded-xl border border-white/10 text-center">
                      <span className="text-[8px] text-slate-500 block font-mono">BALANCE (NET)</span>
                      <span className={`text-xs font-bold ${
                        supplyDemandData.length > 0 && supplyDemandData[supplyDemandData.length - 1].netBalance < 0 ? "text-red-400" : "text-emerald-400"
                      }`}>
                        {supplyDemandData.length > 0 && supplyDemandData[supplyDemandData.length - 1].netBalance > 0 ? "+" : ""}
                        {supplyDemandData.length > 0 ? supplyDemandData[supplyDemandData.length - 1].netBalance.toFixed(1) : "N/A"} mb/d
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:w-2/3 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={supplyDemandData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="period" fontSize={9} stroke="#475569" />
                    <YAxis domain={[98, 107]} fontSize={9} stroke="#475569" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0c1015",
                        fontSize: 10,
                        borderRadius: "8px",
                        borderColor: "rgba(255,255,255,0.1)",
                      }}
                    />
                    <Legend verticalAlign="top" height={24} iconSize={10} wrapperStyle={{ fontSize: 9 }} />
                    <Bar dataKey="supply" fill="#10b981" name="Supply (mb/d)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="demand" fill="#6366f1" name="Demand (mb/d)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Dynamic secondary charts widgets */}
          <div className="space-y-4 w-full">
            
            {/* Crack margins chart */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="lg:w-1/3 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 mb-2">
                      <Activity className="w-3.5 h-3.5 text-indigo-400" /> Crack Spreads (3-2-1 Margins)
                    </h3>
                    <p className="text-[10px] text-slate-400 leading-normal mb-4">
                      Assesses typical refinery gross output profitability. Calculated under the industry standard 3-2-1 formula representing 3 barrels of crude refined into 2 of gasoline and 1 of heating oil.
                    </p>
                  </div>
                  <div className="bg-[#0c1015]/40 p-3 rounded-xl border border-white/10 font-mono text-[10px] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Target Feedstock:</span>
                      <span className="text-slate-300 font-bold">WTI Light Sweet</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Current 3-2-1 Crack Margin:</span>
                      <span className="text-purple-400 font-bold">
                        ${historicalSpreads.length > 0 ? historicalSpreads[historicalSpreads.length - 1].crack321.toFixed(2) : "0.00"}/bbl
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:w-2/3 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={historicalSpreads} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="crack" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="timeIndex" fontSize={9} stroke="#475569" />
                      <YAxis fontSize={9} stroke="#475569" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0c1015",
                          fontSize: 10,
                          borderRadius: "8px",
                          borderColor: "rgba(255,255,255,0.1)",
                        }}
                      />
                      <Legend verticalAlign="top" height={24} iconSize={10} wrapperStyle={{ fontSize: 9 }} />
                      <Area
                        type="monotone"
                        dataKey="crack321"
                        stroke="#a855f7"
                        fillOpacity={1}
                        fill="url(#crack)"
                        strokeWidth={1.5}
                        name="3-2-1 Crack Margin ($/bbl)"
                      />
                      <Line type="monotone" dataKey="gasolineCrack" stroke="#10b981" strokeWidth={1} dot={false} name="Gasoline Spread" />
                      <Line type="monotone" dataKey="distillateCrack" stroke="#f59e0b" strokeWidth={1} dot={false} name="Distillate Spread" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Product & Crude FLY (Butterfly) widget */}
            {(() => {
              const flyData = ticks.map((tick) => {
                const wti = tick.wti;
                const brent = tick.brent;
                const gasoline = tick.gasoline ?? brent * 0.032 + 0.08;
                const heatingOil = tick.heatingOil ?? wti * 0.03 + 0.04;
                const gasolineBbl = gasoline * 42;
                const heatingOilBbl = heatingOil * 42;
                const flyVal = parseFloat((gasolineBbl + heatingOilBbl - 2 * wti).toFixed(2));
                const medianBasis = 38.5;
                
                return {
                  timeIndex: tick.timestamp,
                  flyValue: flyVal,
                  upperLimit: parseFloat((medianBasis + 5.5).toFixed(2)),
                  lowerLimit: parseFloat((medianBasis - 5.5).toFixed(2)),
                  mean: medianBasis,
                };
              });

              const currentFlyVal = flyData.length > 0 ? flyData[flyData.length - 1].flyValue : 0;
              const isFlyWidening = flyData.length > 1 ? currentFlyVal > flyData[flyData.length - 2].flyValue : true;

              return (
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                    <div className="lg:w-1/3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-violet-400" /> Product & Crude FLY (Butterfly)
                          </h3>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            isFlyWidening ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}>
                            {isFlyWidening ? "▲ Widening Fly" : "▼ Mean Reverting"}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal mb-4">
                          Structure: <code className="text-slate-300 font-mono font-semibold bg-white/5 px-1 py-0.2 rounded">(RBOB + HO) - (2 × WTI)</code>. Tracks absolute value difference of product gains relative to crude inputs.
                        </p>
                      </div>

                      <div className="bg-[#0c1015]/40 p-3 rounded-xl border border-white/10 font-mono text-[10px] space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Current FLY Margin:</span>
                          <span className="text-violet-400 font-bold">${currentFlyVal.toFixed(2)}/bbl</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Median Basis:</span>
                          <span className="text-slate-400">$38.50/bbl</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:w-2/3 h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={flyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                          <XAxis dataKey="timeIndex" hide={true} />
                          <YAxis domain={["auto", "auto"]} fontSize={9} stroke="#475569" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#0c1015",
                              fontSize: 10,
                              borderRadius: "8px",
                              borderColor: "rgba(255,255,255,0.1)",
                            }}
                          />
                          <Legend verticalAlign="top" height={24} iconSize={10} wrapperStyle={{ fontSize: 9 }} />
                          <Line type="monotone" dataKey="flyValue" stroke="#c084fc" strokeWidth={1.8} dot={false} name="Butterfly Spread ($)" />
                          <Line type="monotone" dataKey="upperLimit" stroke="#f43f5e" strokeWidth={1} strokeDasharray="3 3" dot={false} name="Overbought (+2σ)" />
                          <Line type="monotone" dataKey="lowerLimit" stroke="#10b981" strokeWidth={1} strokeDasharray="3 3" dot={false} name="Oversold (-2σ)" />
                          <Line type="monotone" dataKey="mean" stroke="#64748b" strokeWidth={1} strokeDasharray="5 5" dot={false} name="Median Basis" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Price Forward Curve widget */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="lg:w-1/3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-blue-450" /> Price Forward Curve
                      </h3>
                      <button
                        onClick={() => {
                          setIsBackwardation(!isBackwardation);
                          addTelemetryLog("Curve shape reflects live Yahoo Finance data. Structure toggle bypassed.", "info");
                        }}
                        className="text-[9px] bg-white/5 border border-white/10 hover:bg-white/20 text-indigo-405 font-mono px-2 py-1 rounded-xl transition uppercase cursor-pointer"
                      >
                        Structure: {isBackwardation ? "Backwardation" : "Contango"}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal mb-4">
                      Plots the futures term structure of contracts expiring across sequential tenors (M1 to M6). Toggle to visualize market supply glut (Contango) versus tight prompt physical delivery demand (Backwardation).
                    </p>
                  </div>
                  <div className="bg-[#0c1015]/40 p-3 rounded-xl border border-white/10 font-mono text-[10px] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Prompt Contract (M1):</span>
                      <span className="text-orange-400 font-bold">${forwardCurve[0] ? forwardCurve[0].price.toFixed(2) : "0.00"}/bbl</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Back Tenor (M4):</span>
                      <span className="text-slate-400 font-bold">
                        ${forwardCurve[forwardCurve.length - 1] ? forwardCurve[forwardCurve.length - 1].price.toFixed(2) : "0.00"}/bbl
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:w-2/3 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forwardCurve} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <XAxis dataKey="contract" fontSize={9} stroke="#475569" />
                      <YAxis domain={["auto", "auto"]} fontSize={9} stroke="#475569" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0c1015",
                          fontSize: 10,
                          borderRadius: "8px",
                          borderColor: "rgba(255,255,255,0.1)",
                        }}
                      />
                      <Legend verticalAlign="top" height={24} iconSize={10} wrapperStyle={{ fontSize: 9 }} />
                      <Line type="monotone" dataKey="price" stroke="#fb923c" strokeWidth={2} activeDot={{ r: 4 }} name="Expiring Forward Price" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Equity watermark bar chart */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mt-4">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 animate-fade-in">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-450" /> Equity Balance Curve
              </span>
              <span className="text-[10px] text-emerald-455 font-mono">
                Max Drawdown (MDD): <span className="font-bold">{marketState.maxDrawdown}%</span>
              </span>
            </h3>

            <div className="h-28 w-full bg-slate-950/20 p-2.5 rounded-2xl border border-white/10 relative">
              {marketState.maxDrawdown > 0 && (
                <div className="absolute top-2 right-4 text-[9px] text-red-400 font-mono uppercase bg-red-950/20 border border-red-500/20 px-1.5 py-0.5 rounded-xl flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Under High-Water drawdown!
                </div>
              )}
              <div className="absolute top-1 left-2 text-[8px] font-mono text-slate-600 uppercase z-10">
                PORTFOLIO CAPITAL EQUITIES WATERMARK
              </div>
              <div className="w-full h-full flex flex-col justify-end">
                <div className="flex-1 flex items-end">
                  <div className="w-full h-1/2 flex items-stretch gap-1">
                    {Array.from({ length: 45 }).map((_, idx) => {
                      const drift = Math.sin(idx / 6) * 15;
                      const noise = Math.cos(idx / 3) * 5;
                      const val = 40 + drift + noise;
                      const isRecentDrawdown = idx > 30;
                      return (
                        <div
                          key={idx}
                          title={`Segment ${idx}`}
                          className={`flex-1 rounded-sm transition-all duration-300 ${
                            isRecentDrawdown ? "bg-red-500/35 border-t border-red-400" : "bg-emerald-500/15"
                          }`}
                          style={{ height: `${Math.max(10, Math.min(100, val))}%` }}
                        />
                      );
                    })}
                  </div>
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-500 mt-1.5 font-mono">
                  <span>Start capitalization ($10M)</span>
                  <span className="text-emerald-400 font-bold font-numeric">
                    Current Equity: ${marketState.portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Trades History log */}
            <div className="mt-3 overflow-x-auto">
              <span className="text-[10px] text-slate-500 uppercase font-mono block mb-1.5">Executed Trades Log History</span>
              {realizedTrades.length === 0 ? (
                <div className="text-[11px] text-slate-400 py-3 text-center border border-dashed border-white/10 rounded-xl font-mono bg-white/5">
                  No completed positions logged in this session yet. Use execution desk on the right.
                </div>
              ) : (
                <div className="max-h-24 overflow-y-auto space-y-1 pr-1 font-mono text-[10px]">
                  {realizedTrades.map((trade) => (
                    <div
                      key={trade.id}
                      className="flex items-center justify-between p-1.5 border border-white/10 bg-white/5 rounded-xl mb-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`font-bold uppercase text-[9px] px-1.5 py-0.5 rounded-xl ${
                          trade.side === "LONG" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-450"
                        }`}>
                          {trade.side}
                        </span>
                        <span className="text-slate-200 font-semibold">
                          {trade.sizeBarrels.toLocaleString()} bbl {trade.symbol}
                        </span>
                        <span className="text-slate-550">
                          Entry @ ${trade.entryPrice.toFixed(2)} &rarr; Exit @ ${trade.exitPrice.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] text-slate-500 uppercase">{trade.exitReason}</span>
                        <span className={`font-bold ${trade.realizedPl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {trade.realizedPl >= 0 ? "+" : ""}$
                          {trade.realizedPl.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Column: Telemetry, news catalyst shock analyzer, trade execution desk */}
        <section className="xl:col-span-3 flex flex-col gap-4">
          
          {/* Integrated Telemetry Logs */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <span className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Integrated Telemetry Logs
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </h3>
            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 scrollbar-thin text-[10px] font-mono">
              {telemetryLogs.length === 0 ? (
                <p className="text-slate-500 text-center py-4 bg-white/5 rounded-xl border border-white/10">
                  SYSTEM READY: Listening for geopolitical or EIA storage volatility alerts...
                </p>
              ) : (
                telemetryLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-1.5 bg-white/5 rounded-xl border border-white/10 flex items-start gap-1.5"
                  >
                    <span className="text-[8px] text-slate-500 mt-0.5">{log.time}</span>
                    <p className={`flex-1 ${
                      log.type === "alert" ? "text-red-400 font-bold" : (log.type === "warning" ? "text-amber-400 font-semibold" : "text-slate-300")
                    }`}>
                      {log.msg}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI Geopolitical catalyst desk */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl flex-1 flex flex-col min-h-[380px]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-emerald-400" /> Catalyst Feed News
              </h3>
              <button
                onClick={handleGenerateNewsAlert}
                disabled={isGeneratingAlert}
                title="Generates random realistic oil market breaking news events using Gemini"
                className="text-[9px] bg-white/10 text-amber-500 border border-white/15 hover:bg-white/20 px-2 py-1 rounded-xl flex items-center gap-1 font-mono uppercase cursor-pointer disabled:opacity-50 transition"
              >
                <Zap className="w-3 h-3 text-amber-500 animate-bounce" /> Push Breaking Alert
              </button>
            </div>

            {/* Trump feed & Oilprice live tab selectors */}
            <div className="flex bg-white/5 p-1 rounded-xl mb-3 border border-white/10 gap-1 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => handleSelectNewsTab("trump")}
                className={`flex-1 flex items-center justify-center gap-0.5 py-1.5 rounded-lg uppercase transition cursor-pointer ${
                  newsTab === "trump" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 shadow-sm font-bold" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <img
                  referrerPolicy="no-referrer"
                  src="https://flagcdn.com/us.svg"
                  alt="US Flag"
                  className="w-3.5 h-2 rounded shadow shadow-sm opacity-90 object-cover"
                />
                Trump Feed
              </button>
              <button
                type="button"
                onClick={() => handleSelectNewsTab("oilprice")}
                className={`flex-1 flex items-center justify-center gap-0.5 py-1.5 rounded-lg uppercase transition cursor-pointer ${
                  newsTab === "oilprice" ? "bg-sky-500/10 text-sky-400 border border-sky-500/25 shadow-sm font-bold" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-sky-400" /> OilPrice Live
              </button>
            </div>

            <React.Fragment>
              <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {currentNewsList.length === 0 ? (
                  <div className="text-center py-8 text-[11px] text-slate-500 font-mono px-4 border border-white/5 border-dashed rounded-xl">
                    {newsLoading
                      ? "Loading live feed from OilPrice.com..."
                      : (newsTab === "trump"
                        ? "No live administration feeds active. Trigger actions via the Policy Desk or push breaking alerts."
                        : "Failed to load live feed. Ensure your server is online.")}
                  </div>
                ) : (
                  currentNewsList.map((news) => (
                    <div
                      key={news.id}
                      onClick={() => setSelectedNewsId(news.id)}
                      className={`p-2.5 rounded-xl border transition cursor-pointer text-left ${
                        selectedNewsId === news.id ? "bg-white/15 border-indigo-500/50" : "bg-white/5 hover:bg-white/10 border-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] font-mono mb-1.5">
                        <span className={`px-1.5 py-0.5 rounded-xl text-[8px] uppercase ${
                          news.category === "Geopolitical"
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : (news.category === "Downstream"
                              ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                              : (news.category === "Midstream"
                                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"))
                        }`}>
                          {news.category}
                        </span>
                        <span className="text-slate-550">{news.time}</span>
                      </div>
                      <h4 className="text-xs font-medium text-slate-100 leading-snug pb-1">{news.headline}</h4>
                      <div className="flex items-center justify-between mt-2 text-[9px] text-slate-500 font-mono">
                        <span className="flex items-center gap-1.5 flex-wrap">
                          <span>Source: {news.source}</span>
                          {news.link && (
                            <a
                              href={news.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-0.5"
                              title="Open full article on OilPrice.com"
                            >
                              [Read <ExternalLink className="w-2.5 h-2.5 inline" />]
                            </a>
                          )}
                          {news.finbertScore !== undefined && (
                            <span className={`px-1.5 py-0.2 rounded font-semibold ${
                              news.finbertScore > 0.15 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : (news.finbertScore < -0.15 ? "bg-red-500/10 text-red-450 border border-red-500/20" : "bg-slate-500/10 text-slate-400 border border-slate-500/20")
                            }`}>
                              FinBERT: {news.finbertScore > 0 ? "+" : ""}{news.finbertScore.toFixed(2)}
                            </span>
                          )}
                        </span>
                        <span className={`font-bold ${news.impactRating === "High" ? "text-red-400" : "text-amber-400"}`}>
                          {news.impactRating} Impact
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Selected news analysis details card */}
              {currentNewsItem && (
                <div className="mt-3 pt-3 border-t border-white/10 shrink-0 flex flex-col justify-between text-xs">
                  <div>
                    {currentNewsItem.link && (
                      <div className="mb-2.5">
                        <a
                          href={currentNewsItem.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 hover:text-sky-300 border border-sky-500/20 rounded-xl font-mono text-[9px] uppercase tracking-wider transition shadow hover:shadow-md cursor-pointer"
                        >
                          Read Full Article on OilPrice.com <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    {currentNewsItem.finbertScore !== undefined && (
                      <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 mb-3 text-xs">
                        <div className="flex items-center justify-between mb-1.5 font-mono">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest text-indigo-300">
                            📊 FinBERT NLP Sentiment
                          </span>
                          <span className={`font-bold px-1.5 py-0.5 rounded text-[9px] uppercase ${
                            currentNewsItem.finbertScore > 0.15 ? "bg-emerald-500/15 text-emerald-400" : (currentNewsItem.finbertScore < -0.15 ? "bg-red-500/15 text-red-450" : "bg-slate-500/15 text-slate-400")
                          }`}>
                            {currentNewsItem.finbertScore > 0.15 ? "BULLISH" : (currentNewsItem.finbertScore < -0.15 ? "BEARISH" : "NEUTRAL")}{" "}
                            ({currentNewsItem.finbertScore > 0 ? "+" : ""}{currentNewsItem.finbertScore.toFixed(4)})
                          </span>
                        </div>
                        <div className="relative h-2 w-full bg-gradient-to-r from-red-500/80 via-slate-650 to-emerald-500/80 rounded-full overflow-visible my-2.5 border border-white/5">
                          <div
                            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-2 border-indigo-500 rounded-full shadow-lg transition-all duration-500 flex items-center justify-center"
                            style={{ left: `${((currentNewsItem.finbertScore + 1) / 2) * 100}%` }}
                          >
                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                          </div>
                        </div>
                        <div className="flex justify-between text-[8px] text-slate-550 font-mono">
                          <span>-1.0 BEARISH</span>
                          <span>0.0 NEUTRAL</span>
                          <span>+1.0 BULLISH</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-slate-400 font-mono tracking-widest block uppercase font-bold text-indigo-400">
                        📡 Gemini AI Strategic Report
                      </span>
                      {currentNewsItem.sentiment ? (
                        <span className={`text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded-xl ${
                          currentNewsItem.sentiment === "Bullish" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-450"
                        }`}>
                          {currentNewsItem.sentiment} (Conf: {currentNewsItem.confidence}%)
                        </span>
                      ) : (
                        currentNewsItem.isAnalyzing && (
                          <span className="text-[9px] font-mono text-amber-400 animate-pulse uppercase">
                            Gemini loading analysis...
                          </span>
                        )
                      )}
                    </div>

                    {currentNewsItem.isAnalyzing ? (
                      <div className="py-6 text-center text-slate-400 font-mono text-[10px] space-y-2">
                        <Activity className="w-5 h-5 text-indigo-400 animate-spin mx-auto" />
                        <span>Executing full-stack intelligence query with Gemini 3.5...</span>
                      </div>
                    ) : currentNewsItem.sentiment ? (
                      <div className="space-y-2 text-[11px] leading-relaxed">
                        <p className="text-slate-350 font-medium">{currentNewsItem.explanation}</p>
                        <div className="grid grid-cols-2 gap-2 bg-white/5 p-2 rounded-xl border border-white/10 font-mono text-[10px]">
                          <div>
                            <span className="text-slate-500 block">TRADE POSITION</span>
                            <span className={`font-bold uppercase ${
                              currentNewsItem.recommendedTrade === "Long" ? "text-emerald-400" : (currentNewsItem.recommendedTrade === "Short" ? "text-red-400" : "text-slate-400")
                            }`}>
                              {currentNewsItem.recommendedTrade || "Hold Basis"}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">TP / SL TARGET</span>
                            <span className="text-slate-300 font-medium font-numeric">
                              Target: +${currentNewsItem.targetStop?.target.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {currentNewsItem.impactTimeline && (
                          <div className="mt-2.5">
                            <span className="text-[9px] text-slate-450 font-mono uppercase tracking-widest block mb-1">
                              Estimated Reaction Horizon Timeline
                            </span>
                            <div className="h-20 w-full mt-1.5">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={currentNewsItem.impactTimeline} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                                  <defs>
                                    <linearGradient id="horizonColor" x1="0" y1="0" x2="0" y2="1">
                                      <stop
                                        offset="5%"
                                        stopColor={currentNewsItem.sentiment === "Bullish" ? "#10b981" : "#ef4444"}
                                        stopOpacity={0.25}
                                      />
                                      <stop
                                        offset="95%"
                                        stopColor={currentNewsItem.sentiment === "Bullish" ? "#10b981" : "#ef4444"}
                                        stopOpacity={0}
                                      />
                                    </linearGradient>
                                  </defs>
                                  <XAxis dataKey="time" fontSize={7} stroke="#475569" tickLine={false} />
                                  <YAxis domain={["auto", "auto"]} fontSize={7} stroke="#475569" tickLine={false} />
                                  <Tooltip
                                    contentStyle={{
                                      backgroundColor: "#0c1015",
                                      fontSize: 9,
                                      borderRadius: "8px",
                                      borderColor: "rgba(255,255,255,0.1)",
                                    }}
                                  />
                                  <Area
                                    type="monotone"
                                    dataKey="priceDelta"
                                    stroke={currentNewsItem.sentiment === "Bullish" ? "#10b981" : "#ef4444"}
                                    fillOpacity={1}
                                    fill="url(#horizonColor)"
                                    strokeWidth={1}
                                    name="Est Delta (USD)"
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="py-4 text-center bg-white/5 rounded-xl border border-white/10 border-dashed">
                        <button
                          onClick={() => handleAnalyzeNews(currentNewsItem)}
                          className="text-xs bg-white/10 hover:bg-white/20 text-indigo-405 font-mono px-3.5 py-1.5 border border-white/10 shadow hover:shadow-lg rounded-xl uppercase cursor-pointer transition"
                        >
                          Analyze News
                        </button>
                        <p className="text-[9px] text-slate-500 mt-1">Leverage Gemini to parse mechanical price delta curves.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </React.Fragment>
          </div>

          {/* Trade Execution desk widget */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-xl">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400 animate-pulse" /> Trade Execution Desk
              </span>
              <span className="text-[10px] text-slate-550 font-mono">
                Cash: ${marketState.cashBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
            </h3>
            
            <form onSubmit={handlePlaceOrder} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 rounded border border-slate-800 p-0.5 flex">
                  <button
                    type="button"
                    onClick={() => setTradeAsset("WTI")}
                    className={`flex-1 text-[11px] py-1 rounded font-semibold transition ${
                      tradeAsset === "WTI" ? "bg-slate-800 text-slate-100 border border-slate-705" : "text-slate-400"
                    }`}
                  >
                    WTI
                  </button>
                  <button
                    type="button"
                    onClick={() => setTradeAsset("Brent")}
                    className={`flex-1 text-[11px] py-1 rounded font-semibold transition ${
                      tradeAsset === "Brent" ? "bg-slate-800 text-slate-100 border border-slate-705" : "text-slate-400"
                    }`}
                  >
                    BRENT
                  </button>
                </div>
                
                <div className="bg-slate-950 rounded border border-slate-800 p-0.5 flex">
                  <button
                    type="button"
                    onClick={() => setTradeSide("LONG")}
                    className={`flex-1 text-[11px] py-1 rounded font-bold transition ${
                      tradeSide === "LONG" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-extrabold" : "text-slate-400"
                    }`}
                  >
                    LONG
                  </button>
                  <button
                    type="button"
                    onClick={() => setTradeSide("SHORT")}
                    className={`flex-1 text-[11px] py-1 rounded font-bold transition ${
                      tradeSide === "SHORT" ? "bg-red-500/10 text-red-500 border border-red-500/30" : "text-slate-400"
                    }`}
                  >
                    SHORT
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-slate-500 uppercase font-mono tracking-wider block mb-1">
                    Contract volume (bbl)
                  </label>
                  <div className="relative bg-slate-950 border border-slate-800 rounded p-1 flex items-center justify-between">
                    <input
                      type="number"
                      step="5000"
                      min="5000"
                      max="1000000"
                      value={tradeVolume}
                      onChange={(e) => setTradeVolume(parseInt(e.target.value) || 0)}
                      className="bg-transparent text-xs text-slate-200 border-none focus:outline-none w-full font-mono pl-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] text-slate-550 uppercase font-mono tracking-wider block mb-1">
                    Margin Leverage ({tradeLeverage}x)
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="range"
                      min="1"
                      max="50"
                      value={tradeLeverage}
                      onChange={(e) => setTradeLeverage(parseInt(e.target.value))}
                      className="w-full select-none cursor-pointer accent-amber-500 h-1 bg-slate-800 rounded-lg outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-slate-400 block font-mono">STOP LOSS PRICE</label>
                  <input
                    type="number"
                    step="0.05"
                    placeholder={`e.g. ${
                      tradeSide === "LONG"
                        ? (marketState.wtiPrice - 1.5).toFixed(2)
                        : (marketState.wtiPrice + 1.5).toFixed(2)
                    }`}
                    value={stopLossInput}
                    onChange={(e) => setStopLossInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-center font-mono text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-slate-400 block font-mono">TAKE PROFIT PRICE</label>
                  <input
                    type="number"
                    step="0.05"
                    placeholder={`e.g. ${
                      tradeSide === "LONG"
                        ? (marketState.wtiPrice + 3).toFixed(2)
                        : (marketState.wtiPrice - 3).toFixed(2)
                    }`}
                    value={takeProfitInput}
                    onChange={(e) => setTakeProfitInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-center font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Nominal sizing details */}
              <div className="bg-slate-950 p-2 border border-slate-850 rounded text-[10px] font-mono leading-relaxed text-slate-400">
                <div className="flex justify-between">
                  <span>Nominal Capital:</span>
                  <span className="text-slate-200">
                    $
                    {(
                      tradeVolume *
                      (tradeAsset === "WTI" ? marketState.wtiPrice : marketState.brentPrice)
                    ).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Margin Needed:</span>
                  <span className="text-amber-500 font-bold">
                    $
                    {(
                      (tradeVolume *
                        (tradeAsset === "WTI" ? marketState.wtiPrice : marketState.brentPrice)) /
                      tradeLeverage
                    ).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 text-xs font-bold uppercase rounded shadow-lg shadow-emerald-500/10 cursor-pointer animate-pulse-slow"
              >
                Place {tradeSide} Market Order
              </button>
            </form>
          </div>

          {/* Active Desk Positions log */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-xl flex-1 flex flex-col min-h-[180px]">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-300" /> Active Desk Positions
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Count: {positions.length}</span>
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-[11px] max-h-[160px]">
              {positions.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">
                  No active trade positions. Use Trade Desk execution triggers.
                </div>
              ) : (
                positions.map((pos) => {
                  const currentPrice = pos.symbol === "WTI" ? marketState.wtiPrice : marketState.brentPrice;
                  const delta = currentPrice - pos.entryPrice;
                  const mult = pos.side === "LONG" ? 1 : -1;
                  const uPnl = delta * pos.sizeBarrels * mult;
                  
                  return (
                    <div
                      key={pos.id}
                      className="p-2 bg-slate-950 rounded border border-slate-850 flex flex-col gap-1 text-left relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-1.5 h-full bg-slate-700 pointer-events-none" />
                      <div className="flex justify-between items-center text-[10px]">
                        <div>
                          <span className={`font-bold mr-1 ${pos.side === "LONG" ? "text-emerald-400" : "text-red-400"}`}>
                            {pos.side}
                          </span>
                          <span className="text-slate-100 font-bold">
                            {pos.sizeBarrels.toLocaleString()} bbl {pos.symbol}
                          </span>
                        </div>
                        <button
                          onClick={() => handleClosePosition(pos.id)}
                          className="hover:text-red-400 text-slate-500 border-none bg-none p-0 cursor-pointer"
                          title="Close Position at Market Price"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>
                          Entry: ${pos.entryPrice.toFixed(2)} &rarr; ${currentPrice.toFixed(2)}
                        </span>
                        {pos.stopLoss && <span className="text-red-400/80">SL: {pos.stopLoss.toFixed(2)}</span>}
                      </div>
                      <div className="flex justify-between items-center mt-1 pt-1 border-t border-slate-850">
                        <span className="text-[9px] text-slate-500 font-mono">Lev: {pos.leverage}x</span>
                        <span className={`font-bold text-xs ${uPnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {uPnl >= 0 ? "+" : ""}$
                          {uPnl.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* VaR Risk surveillance bar */}
            <div className="mt-3.5 pt-3.5 border-t border-slate-850">
              <div className="flex justify-between items-center text-[10px] mb-1 font-mono">
                <span className="text-slate-400 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-red-400" /> Desk Value-At-Risk (99% VaR)
                </span>
                <span className={`${varAlarmActive ? "text-red-400 animate-pulse font-bold" : "text-slate-300"}`}>
                  ${marketState.valueAtRisk99.toLocaleString()} /{" "}
                  <span className="text-slate-500">${varThreshold.toLocaleString()} limit</span>
                </span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden flex font-mono">
                <div
                  className={`h-full transition-all duration-500 ${
                    varAlarmActive ? "bg-gradient-to-r from-red-600 to-amber-500 animate-pulse" : "bg-gradient-to-r from-emerald-400 to-amber-500"
                  }`}
                  style={{ width: `${Math.min(100, (marketState.valueAtRisk99 / varThreshold) * 100)}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[9px] font-mono text-slate-500">
                <span>Set risk alarm threshold triggers:</span>
                <input
                  type="number"
                  step="50000"
                  value={varThreshold}
                  onChange={(e) => setVarThreshold(parseInt(e.target.value) || 200000)}
                  className="bg-slate-950 border border-slate-800 text-slate-300 text-[10px] rounded px-1.5 py-0.5 max-w-[85px] font-numeric text-center focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>
        
        {/* Bottom Column (Row Span 12): Sub-panels Price Trigger desks, correlations, freight storm tracker */}
        <div className="xl:col-span-12 grid grid-cols-1 xl:grid-cols-3 gap-4 mt-2">
          
          <PriceAlertDesk
            wtiPrice={marketState.wtiPrice}
            brentPrice={marketState.brentPrice}
            alerts={priceAlerts}
            onAddAlert={handleAddAlert}
            onToggleAlert={handleToggleAlert}
            onDeleteAlert={handleDeleteAlert}
            newsAlertEnabled={newsAlertEnabled}
            setNewsAlertEnabled={setNewsAlertEnabled}
            newsShiftThreshold={newsShiftThreshold}
            setNewsShiftThreshold={setNewsShiftThreshold}
          />
          
          <ContractCorrelationMatrix ticks={ticks} isBackwardation={isBackwardation} />
          
          <MarineWeatherTracker vessels={vessels} onTriggerNotification={addTelemetryLog} />
        </div>

      </main>

      {/* Footer system details */}
      <footer className="bg-slate-900/90 border-t border-slate-800 px-4 py-1.5 flex items-center justify-between text-[10px] font-mono text-slate-500 z-10">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            REFINITIV EIKON ACTIVE CONNECT
          </span>
          <span>
            BRENT/WTI ARBITRAGE: ${(marketState.brentPrice - marketState.wtiPrice).toFixed(2)}/bbl
          </span>
          <span>
            TOTAL VOL: {ticks.length > 0 ? ticks[ticks.length - 1].volume.toLocaleString() : ""} Lots
          </span>
        </div>
        <div>
          <span>SECURE SECRETS INJECTED · SANDBOX PORT 3000</span>
        </div>
      </footer>
    </div>
  );
}