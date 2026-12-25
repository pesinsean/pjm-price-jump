# Why PJM power prices jumped in 2026

[![Test](https://github.com/pesinsean/pjm-price-jump/actions/workflows/test.yml/badge.svg)](https://github.com/pesinsean/pjm-price-jump/actions/workflows/test.yml)

PJM runs the largest power market in the U.S. Its average price rose 48% in the first nine months of 2026, from $50.51 to $74.98 per MWh. This shows why, using the market monitor's published breakdown.

**Answer:** power line limits, not fuel. Penalty prices tied to line limits explain 36% of the jump. Fuel explains 23%. Prices also split by location: the 2026 average was $112 in Baltimore and $46 in Chicago.

**In dispute:** the market monitor says PJM often sets limits about 5% below what a line can carry, which triggers penalties that weren't needed. PJM disagrees, says it couldn't reproduce the monitor's cost figures, and denies lowering ratings to trigger penalties. This project uses the monitor's numbers and doesn't settle who's right.

**[Open the interactive page](https://pesinsean.github.io/pjm-price-jump/)**

[![The PJM price page: a step chart from $50.51 per MWh in 2025, with power line limits adding $8.80 and fuel adding $5.73](docs/screenshot.png)](https://pesinsean.github.io/pjm-price-jump/)

## Background

The topic comes from a Duke course on electricity markets (ENV 717) that I took in spring 2026. This is a solo project with a new question and newer data, done after the class and published in December 2026. There's no original paper to link, and no course assignment is included.

## What's here

| File | What it does |
|---|---|
| `data/components.csv` | 27 parts of the average price for 2020 to 2025 and the first nine months of 2025 and 2026 |
| `data/areas.csv` | Average price in 20 PJM areas, first nine months of 2025 and 2026 |
| `build.js` | Copies the data into `prices.js` |
| `prices.js` | Groups the parts and works out what changed |
| `index.html` | The interactive page. Open it in a browser |
| `tests/prices.test.js` | Checks the data against the printed totals, and every result quoted on the page |

## Method

1. Copy the market monitor's breakdown of the average price into 27 parts, for each period.
2. Group the parts into six causes, such as fuel, power line limits and emissions costs.
3. Subtract one period from the other. Each cause's share is its change divided by the sum of the changes.

## Check against published numbers

- All periods add up to the total printed in the monitor's reports, within 2 cents per MWh.
- For 2026, the monitor printed $8.81 for line limits, $5.73 for fuel, $3.32 for emissions and $1.71 for market power. My groups match each one within a cent.
- For 2025, they match its $9.94 for fuel, $2.64 for line limits and $1.20 for market power within a cent.

This shows the data was copied and grouped correctly. It doesn't test the monitor's method, which PJM disputes.

## Run the tests

```bash
node tests/prices.test.js
```

The tests need Node.js (CI uses version 22) and no packages.

CI also checks the JavaScript with ESLint. To do the same, run `npm ci` and then `npm run lint`.

## Notes and limits

- Nothing here is modeled. These are published figures, grouped into six causes. The totals are checked above.
- Every period adds up to its printed total within 2 cents. The page puts that rounding in "Everything else".
- Wholesale energy only. Bills also include capacity, delivery and taxes.
- Removing the penalties wouldn't lower the price by exactly their amount.
- Area costs multiply each area's average price by steady use for 6,552 hours.
- One very small PJM zone, OVEC, is left out of the area chart.

## Sources

- Monitoring Analytics, LLC, 2026 Quarterly State of the Market Report for PJM: January through September (Tables 3-71 and 11-5), https://www.monitoringanalytics.com/
- Monitoring Analytics, LLC, Annual State of the Market Report for PJM: 2025 (Table 3-71), 2023 (3-72) and 2021 (3-69)
- Monitoring Analytics, Market Monitor Report to the PJM Members Committee, August 2026
- Reuters, August 21, 2026, for PJM's reply

Built with Claude.

## License

The code, tests and web page are under the MIT license. See [LICENSE](LICENSE). The prices in `data/` are facts published by Monitoring Analytics, PJM's independent market monitor. The MIT license doesn't cover its reports.
