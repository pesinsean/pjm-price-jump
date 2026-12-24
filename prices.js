// What PJM's average power price was made of, from the market monitor's own breakdown. No model: these are published figures.
(function (root) {
  // DATA START
  const PERIODS = ["2020","2021","2022","2023","2024","2025","2025 Jan-Sep","2026 Jan-Sep"];
  // [what it is, group, $ per MWh in each period]
  const PARTS = [
    ["Gas","fuel",9.03,21.43,41.42,13.6,13.41,22.21,21.97,24],
    ["Coal","fuel",5.17,4.11,5.66,4.49,4.09,3.89,3.62,4.59],
    ["Oil","fuel",0.07,0.25,1.42,0.31,1.08,2.46,2.66,4.98],
    ["Landfill gas","fuel",0,0,0.02,0.06,0.05,0.1,0.08,0.15],
    ["Variable operations","fuel",0.84,0.84,0.94,1.1,1.43,1.34,1.3,1.64],
    ["Transmission constraint penalty factor","lines",1.67,3.31,4.63,1.62,3.01,5.65,5.31,14.11],
    ["CO2 cost","emissions",0.37,1.08,1.74,1.93,1.94,2.23,2.08,3.86],
    ["NOx cost","emissions",0.01,0.19,2.17,0.51,0.09,0.09,0.07,0.2],
    ["SO2 cost","emissions",0,0,0,0,0,0,0,0],
    ["Opportunity cost adder","emissions",0.07,0.16,1.58,0.87,1.24,1.28,1.17,2.9],
    ["Renewable energy credits","emissions",-0.01,-0.03,-0.39,-0.07,-0.07,-0.15,-0.14,-0.45],
    ["Positive markup","markups",0.88,3.68,7.29,3.29,3.56,3.56,3.64,6.33],
    ["Negative markup","markups",-0.72,-1.99,-3.96,-2.56,-3.58,-3.72,-3.74,-5.68],
    ["Ten percent adder","markups",1.68,2.54,4.7,1.95,2,3.12,3.06,3.71],
    ["Variable maintenance","markups",1.34,1.36,2.4,2.31,3.18,3.4,3.46,3.77],
    ["Scarcity or operating reserve demand curves","shortage",0.08,0.22,5.05,0.07,0.17,1,1.32,3.48],
    ["Emergency demand response","shortage",0,0,1.75,0,0,0.67,0.89,0.06],
    ["Price responsive demand","shortage",0,0,0,0,0,0,0,0.66],
    ["PJM administrative cap","shortage",0,0,-1.39,0,0,-0.08,-0.11,-0.34],
    ["Market-to-market","other",0,0.41,2.48,0.41,0.34,0.62,0.59,2.66],
    ["Ancillary service redispatch cost","other",0.13,0.35,1.45,0.5,1.33,1.27,1.21,2],
    ["Increase generation differential","other",0.06,0.13,0.35,0.13,0.24,0.46,0.5,1.22],
    ["Decrease generation differential","other",-0.02,-0.03,-0.04,-0.01,-0.04,-0.2,-0.25,-0.13],
    ["LPA rounding difference","other",0.18,0.18,0.64,0.4,0.18,0.32,0.38,0.54],
    ["LPA-SCED differential","other",0.01,0.07,-0.03,0,0,0,0,0],
    ["Unexplained","other",0.91,1.51,0.25,0.15,0.09,1.2,1.41,0.69],
    ["Other","other",0,0.01,0.02,0.02,0.02,0.03,0.02,0.02]];
  const PRINTED = [21.77,39.78,80.14,31.08,33.74,50.73,50.51,74.98]; // totals printed in the reports
  // [PJM zone, area, price and congestion part Jan-Sep 2025, price and congestion part Jan-Sep 2026]
  const AREAS = [
    ["ACEC","Southern New Jersey",47.19,-6.23,62.57,-17.09],
    ["AEP","West Virginia, Ohio and nearby",48.1,-0.69,67.24,-3.99],
    ["APS","Western Maryland and nearby",50.5,-0.1,84.97,8.86],
    ["ATSI","Northern Ohio",47.53,-2.2,64.24,-8.17],
    ["BGE","Baltimore",62.73,9.05,112.33,30.63],
    ["COMED","Chicago and northern Illinois",40.72,-7.12,46.47,-22.5],
    ["DAY","Dayton, Ohio",48.47,-2.47,71.32,-3.73],
    ["DOM","Dominion Virginia",64.13,13.09,108.09,31.69],
    ["DPL","Delaware and eastern shore",51.57,-2.08,73.71,-8.64],
    ["DUKE","Cincinnati, Ohio",46.8,-2.71,73.11,-0.47],
    ["DUQ","Pittsburgh",46.64,-2.81,64.29,-9.19],
    ["EKPC","Eastern Kentucky",48.65,-1.51,69.79,-6.55],
    ["JCPLC","Central New Jersey",47.59,-6.14,64.82,-15.91],
    ["MEC","Reading and York, Pennsylvania",47.58,-3.22,61.92,-14.16],
    ["PE","Northern and western Pennsylvania",49.94,0,64.33,-9.6],
    ["PECO","Philadelphia",44.43,-6.77,60.61,-16.39],
    ["PEPCO","Washington, D.C., area",61.79,8.7,110.73,29.97],
    ["PPL","Central and eastern Pennsylvania",43.21,-6.79,59.64,-15.58],
    ["PSEG","Northern New Jersey",46.85,-5.21,62.78,-14.62],
    ["REC","Rockland Electric, New Jersey",51.59,-1.56,65.74,-12.39]];  // DATA END
  const GROUPS = { fuel: 'Fuel', lines: 'Power line limits', markups: 'Seller markups', emissions: 'Emission costs', shortage: 'Shortage pricing', other: 'Everything else' };
  const HOURS = 273 * 24; // January through September
  const col = p => PERIODS.indexOf(p) + 2;
  const part = (group, p) => PARTS.filter(r => r[1] === group).reduce((s, r) => s + r[col(p)], 0);
  const total = p => PRINTED[PERIODS.indexOf(p)];
  // Change between two periods, by group, biggest move first. Rounding in the reports goes to "other", so the steps add up exactly.
  function change(a, b) {
    const steps = Object.keys(GROUPS).map(g => ({ group: g, by: part(g, b) - part(g, a) }));
    const sum = total(b) - total(a), gap = sum - steps.reduce((s, x) => s + x.by, 0);
    steps.find(x => x.group === 'other').by += gap;
    return { from: total(a), to: total(b), sum, gap, steps: steps.sort((x, y) => (x.group === 'other') - (y.group === 'other') || (sum >= 0 ? y.by - x.by : x.by - y.by)) };
  }
  // Energy cost over nine months for a customer using the same `mw` around the clock
  const cost = (zone, mw, year) => AREAS.find(a => a[0] === zone)[year === 2026 ? 4 : 2] * mw * HOURS;

  const api = { PERIODS, PARTS, PRINTED, AREAS, GROUPS, HOURS, part, total, change, cost };
  if (typeof module !== 'undefined') module.exports = api; else root.Prices = api;
})(this);
