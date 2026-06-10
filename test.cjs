const fetch = require('node-fetch');
async function test() {
  const url = 'https://query1.finance.yahoo.com/v7/finance/quote?symbols=CL=F,CLc1,CLc2,CLc3,CLc4,CLN26.NYM,CLQ26.NYM';
  const res = await fetch(url, {headers:{'User-Agent': 'Mozilla/5.0'}});
  const data = await res.json();
  console.log(data.quoteResponse.result.map(r => ({symbol: r.symbol, price: r.regularMarketPrice})));
}
test();
