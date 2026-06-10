const fs = require('fs');
let lines = fs.readFileSync('src/App.tsx', 'utf-8').split('\n');

// 1. Insert State
let s = lines.findIndex(l => l.includes('const [brentTrend'));
let stateCode = `  // Aisstream Choke Point Watch State
  const [chokePoints, setChokePoints] = useState({ hormuz: 0, suez: 0, malacca: 0 });
  const [aisConnected, setAisConnected] = useState(false);`;
lines.splice(s + 1, 0, ...stateCode.split('\n'));

// 2. Insert useEffect
let effectIdx = lines.findIndex(l => l.includes('// Simulate WebSocket ticking effect'));
let effectCode = `  // Aisstream.io WebSocket Connection
  useEffect(() => {
    const aisKey = import.meta.env.VITE_AISSTREAM_API_KEY;
    if (!aisKey) return;
    const ws = new WebSocket('wss://stream.aisstream.io/v0/stream');
    let hormuzMmsi = new Set();
    let suezMmsi = new Set();
    let malaccaMmsi = new Set();
    
    ws.onopen = () => {
      setAisConnected(true);
      const msg = {
        Apikey: aisKey,
        BoundingBoxes: [
          [[25.5, 54.5], [27.5, 57.5]], // Hormuz
          [[12.0, 32.0], [31.5, 43.5]], // Suez / Red Sea
          [[1.0, 100.0], [6.0, 105.0]]  // Malacca
        ],
        FilterMessageTypes: ['PositionReport']
      };
      ws.send(JSON.stringify(msg));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.MessageType === 'PositionReport') {
          const lat = data.MetaData.latitude;
          const lon = data.MetaData.longitude;
          const mmsi = data.MetaData.MMSI;
          
          if (lat >= 25.5 && lat <= 27.5 && lon >= 54.5 && lon <= 57.5) {
            hormuzMmsi.add(mmsi);
          } else if (lat >= 12.0 && lat <= 31.5 && lon >= 32.0 && lon <= 43.5) {
            suezMmsi.add(mmsi);
          } else if (lat >= 1.0 && lat <= 6.0 && lon >= 100.0 && lon <= 105.0) {
            malaccaMmsi.add(mmsi);
          }
          
          setChokePoints({
            hormuz: hormuzMmsi.size,
            suez: suezMmsi.size,
            malacca: malaccaMmsi.size
          });
        }
      } catch (e) {}
    };

    return () => {
      ws.close();
    };
  }, []);`;
lines.splice(effectIdx, 0, ...effectCode.split('\n'));

// 3. Insert UI
let uiCode = `            {/* Choke Point Watch */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-3">
                <span className="text-[12px] font-bold text-slate-200">Choke Point Watch</span>
                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                  <span className={\`w-1.5 h-1.5 rounded-full \${aisConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}\`}></span>
                  aisstream.io (live)
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mb-3 leading-tight">
                Visible maritime flow at strategic oil bottlenecks based on live AIS positional reports.
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col bg-white/5 p-2 rounded-xl border border-white/10">
                  <span className="text-[10px] font-bold text-slate-200 mb-1 leading-tight">Strait of Hormuz</span>
                  <span className="text-xl font-mono text-emerald-400 font-bold">{chokePoints.hormuz}</span>
                  <span className="text-[8px] text-slate-500 font-mono mt-1">active vessels</span>
                </div>
                <div className="flex flex-col bg-white/5 p-2 rounded-xl border border-white/10">
                  <span className="text-[10px] font-bold text-slate-200 mb-1 leading-tight">Suez Canal / Red Sea</span>
                  <span className="text-xl font-mono text-emerald-400 font-bold">{chokePoints.suez}</span>
                  <span className="text-[8px] text-slate-500 font-mono mt-1">active vessels</span>
                </div>
                <div className="flex flex-col bg-white/5 p-2 rounded-xl border border-white/10">
                  <span className="text-[10px] font-bold text-slate-200 mb-1 leading-tight">Strait of Malacca</span>
                  <span className="text-xl font-mono text-emerald-400 font-bold">{chokePoints.malacca}</span>
                  <span className="text-[8px] text-slate-500 font-mono mt-1">active vessels</span>
                </div>
              </div>
            </div>`;

let uiIdx = lines.findIndex(l => l.includes('{/* Fundamentals Strip */}'));
lines.splice(uiIdx, 0, ...uiCode.split('\n'));

fs.writeFileSync('src/App.tsx', lines.join('\n'));
console.log('Successfully injected AISStream components!');
