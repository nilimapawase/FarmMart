document.addEventListener('DOMContentLoaded', () => {
  const district = document.getElementById('district');
  const market = document.getElementById('market');
  const commodity = document.getElementById('commodity');
  const variety = document.getElementById('variety');
  const day = document.getElementById('day');
  const month = document.getElementById('month');
  const result = document.getElementById('result');
  const predictBtn = document.getElementById('predictBtn');

  let data = [];

  // Load CSV
  fetch('/static/data.csv')
    .then(res => res.text())
    .then(csv => {
      const lines = csv.trim().split('\n');
      const headers = lines[0].split(',');
      data = lines.slice(1).map(line => {
        const values = line.split(',');
        return headers.reduce((obj, key, i) => {
          obj[key.trim()] = values[i].trim();
          return obj;
        }, {});
      });

      const districts = [...new Set(data.map(d => d.district_name))];
      districts.forEach(d => {
        const option = new Option(d, d);
        district.append(option);
      });
    });

  // Populate dropdowns
  district.addEventListener('change', () => {
    market.innerHTML = '<option>Select</option>';
    commodity.innerHTML = '<option>Select</option>';
    variety.innerHTML = '<option>Select</option>';
    market.disabled = commodity.disabled = variety.disabled = true;

    const markets = [...new Set(data.filter(d => d.district_name === district.value).map(d => d.market_name))];
    markets.forEach(m => market.add(new Option(m, m)));
    market.disabled = false;
  });

  market.addEventListener('change', () => {
    commodity.innerHTML = '<option>Select</option>';
    variety.innerHTML = '<option>Select</option>';
    commodity.disabled = variety.disabled = true;

    const commodities = [...new Set(data.filter(d =>
      d.district_name === district.value && d.market_name === market.value
    ).map(d => d.commodity_name))];

    commodities.forEach(c => commodity.add(new Option(c, c)));
    commodity.disabled = false;
  });

  commodity.addEventListener('change', () => {
    variety.innerHTML = '<option>Select</option>';
    const varieties = [...new Set(data.filter(d =>
      d.district_name === district.value &&
      d.market_name === market.value &&
      d.commodity_name === commodity.value
    ).map(d => d.variety))];

    varieties.forEach(v => variety.add(new Option(v, v)));
    variety.disabled = false;
  });

  // Day/Month
  for (let i = 1; i <= 31; i++) day.add(new Option(i, i));
  for (let i = 1; i <= 12; i++) month.add(new Option(i, i));

  predictBtn.addEventListener('click', () => {
    fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        district: district.value,
        market: market.value,
        commodity: commodity.value,
        variety: variety.value,
        day: day.value,
        month: month.value
      })
    })
    .then(res => res.json())
    .then(data => {
      result.textContent = `Predicted price: ₹${data.price}`;
    })
    .catch(err => {
      result.textContent = 'Prediction failed.';
    });
  });
});
