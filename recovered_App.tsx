Created At: 2026-06-10T04:20:32Z
Completed At: 2026-06-10T04:20:33Z
File Path: `file:///c:/Users/ayush.rai.1/antigravity/Oil-Market-Analyst-Dashboard/recovered_App.tsx`
Total Lines: 61
Total Bytes: 2952
Showing lines 1 to 61
The following code has been modified to include a line number before every line, in the format: <line_number>: <original_line>. Please note that any changes targeting the original code should remove the line number, colon, and leading space.
1: Created At: 2026-06-04T04:10:47Z
2: Completed At: 2026-06-04T04:10:54Z
3: 
4: 				The command completed successfully.
5: 				Output:
6: 				
7:   src\App.tsx:85:  let sumXY = 0;
8:   src\App.tsx:86:  let sumX2 = 0;
9:   src\App.tsx:87:  let sumY2 = 0;
10:   src\App.tsx:88:  for (let i = 0; i < n; i++) {
11:   src\App.tsx:89:    const xi = x[i];
12:   src\App.tsx:90:    const yi = y[i];
13:   src\App.tsx:91:    sumX += xi;
14:   src\App.tsx:92:    sumY += yi;
15:   src\App.tsx:93:    sumXY += xi * yi;
16:   src\App.tsx:94:    sumX2 += xi * xi;
17:   src\App.tsx:95:    sumY2 += yi * yi;
18:   src\App.tsx:96:  }
19:   src\App.tsx:97:  const num = n * sumXY - sumX * sumY;
20:   src\App.tsx:98:  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
21:   src\App.tsx:99:  if (den === 0) return 0;
22:   src\App.tsx:100:  return parseFloat((num / den).toFixed(2));
23:   src\App.tsx:101:}
24:   src\App.tsx:102:
25:   src\App.tsx:103:export default function App() {
26:   src\App.tsx:104:  // Global control configurations
27:   src\App.tsx:105:  const [selectedLayout, setSelectedLayout] = useState<string>("morning");
28:   src\App.tsx:106:  const [dateRange, setDateRange] = useState<"Today" | "7D" | "Custom">("7D");
29:   src\App.tsx:107:  
30:   src\App.tsx:108:  // Real-time oil ticks & price simulation stats
31:   src\App.tsx:109:  const [ticks, setTicks] = useState<Tick[]>([]);
32: > src\App.tsx:110:  const [marketState, setMarketState] = useState<MarketState>({
33:   src\App.tsx:111:    wtiPrice: 76.40,
34:   src\App.tsx:112:    brentPrice: 80.20,
35:   src\App.tsx:113:    wtiChangePercent: 0.79,
36:   src\App.tsx:114:    brentChangePercent: 0.98,
37:   src\App.tsx:115:    ovxVolatilityIndex: 31.4,
38:   src\App.tsx:116:    rollingCorrelation: 0.88,
39:   src\App.tsx:117:    portfolioValue: 10000000, // $10,000,000 initial fund size
40:   src\App.tsx:118:    cashBalance: 10000000,
41:   src\App.tsx:119:    initialCash: 10000000,
42:   src\App.tsx:120:    maxDrawdown: 0,
43:   src\App.tsx:121:    highWaterMark: 10000000,
44:   src\App.tsx:122:    valueAtRisk99: 145000 // $145,000 VaR (99% confidence baseline)
45:   src\App.tsx:123:  });
46:   src\App.tsx:124:
47:   src\App.tsx:125:  // Track previous prices for flickering flash indicators
48:   src\App.tsx:126:  const [prevWti, setPrevWti] = useState<number>(76.40);
49:   src\App.tsx:127:  const [prevBrent, setPrevBrent] = useState<number>(80.20);
50:   src\App.tsx:128:  const [wtiTrend, setWtiTrend] = useState<"up" | "down" | "flat">("flat");
51:   src\App.tsx:129:  const [brentTrend, setBrentTrend] = useState<"up" | "down" | "flat">("flat");
52:   src\App.tsx:130:
53:   src\App.tsx:131:  // Dynamic news engine
54:   src\App.tsx:132:  const [newsList, setNewsList] = useState<NewsCard[]>(INITIAL_NEWS);
55:   src\App.tsx:133:  const [selectedNewsId, setSelectedNewsId] = useState<string>("news_1");
56:   src\App.tsx:134:  const [isGeneratingAlert, setIsGeneratingAlert] = useState<boolean>(false);
57:   src\App.tsx:135:  const [newsTab, setNewsTab] = useState<"trump" | "oilprice">("trump");
58: 
59: 
60: 
61: 
The above content shows the entire, complete file contents of the requested file.
