const apiKey = process.env.EIA_API_KEY;

async function testFetch(url, name) {
  try {
    const res = await fetch(url);
    const json = await res.json();
    console.log(name, json.response ? json.response.data.slice(0, 2) : json);
  } catch(e) {
    console.error(name, 'Failed', e.message);
  }
}

testFetch(`https://api.eia.gov/v2/petroleum/stoc/wstk/data/?api_key=${apiKey}&facets[series][]=WCESTUS1&sort[0][column]=period&sort[0][direction]=desc&length=2`, 'Crude Storage');
testFetch(`https://api.eia.gov/v2/petroleum/stoc/wstk/data/?api_key=${apiKey}&facets[series][]=W_EPC0_SAX_YCUOK_MBBL&sort[0][column]=period&sort[0][direction]=desc&length=2`, 'Cushing');
testFetch(`https://api.eia.gov/v2/petroleum/pnp/wiup/data/?api_key=${apiKey}&facets[series][]=WPULEUS3&sort[0][column]=period&sort[0][direction]=desc&length=2`, 'Refinery');
testFetch(`https://api.eia.gov/v2/steo/data/?api_key=${apiKey}&facets[seriesId][]=PAPR_OPEC&sort[0][column]=period&sort[0][direction]=desc&length=2`, 'OPEC');
