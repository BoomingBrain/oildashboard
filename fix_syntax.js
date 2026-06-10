const fs = require('fs');
let lines = fs.readFileSync('src/App.tsx', 'utf-8').split('\n');
let start = lines.findIndex(l => l.includes('// Aisstream.io WebSocket Connection'));
let end = lines.findIndex(l => l.includes('// Dynamic news engine'));

let effectCode = \  // Aisstream.io WebSocket Connection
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
  }, []);\;

lines.splice(start, end - start, ...effectCode.split('\\n'));
fs.writeFileSync('src/App.tsx', lines.join('\\n'));
console.log('Fixed useEffect syntax!');
