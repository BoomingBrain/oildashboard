const apiKey = process.env.FRED_API_KEY;
fetch('https://api.stlouisfed.org/fred/series/observations?series_id=GACDISA066MSFRBPHI&api_key=' + apiKey + '&file_type=json&sort_order=desc&limit=12')
.then(res => res.text())
.then(text => console.log(text))
.catch(err => console.error(err));
