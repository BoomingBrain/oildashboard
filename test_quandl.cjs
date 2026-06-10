const dotenv = require('dotenv');
dotenv.config();

async function run() {
  const key = process.env.QUANDL_API_KEY;
  if (!key) {
    console.error("No QUANDL_API_KEY in .env");
    return;
  }
  
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json'
  };

  try {
    // Try to get World Liquid Fuels Production from EIA STEO via Quandl
    const res = await fetch(`https://data.nasdaq.com/api/v3/datasets/EIA/STEO_PAPR_WORLD_Q.json?api_key=${key}`, { headers });
    
    if (!res.ok) {
      console.log("Failed. Status:", res.status);
      console.log(await res.text());
      return;
    }
    
    const json = await res.json();
    console.log("Success! Data:");
    console.log(JSON.stringify(json.dataset.data.slice(0, 2), null, 2));
  } catch (err) {
    console.error(err);
  }
}

run();
