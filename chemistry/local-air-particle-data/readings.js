// EPA AirData hourly_88101_2023.csv. POC 4, FEM method 236, local-condition µg/m³.
// Each array starts at 00:00 EDT (04:00 UTC) on June 7, 2023. Null = no archive row.
const airSites = [
  {
    name: {en: 'East Syracuse', zh: '东锡拉丘兹'},
    location: [-76.05921, 43.05235],
    readings: [
      76.9, 76.5, 75.5, 75.1, 113.6, 167.3, 214.1, 316.8,
      357, 403.1, 379, 317.3, 219.8, 230.4, 182.2, 141.4,
      152.6, 140.4, 95.9, 120, 124.8, 126.3, 123.3, 117.3
    ]
  },
  {
    name: {en: 'The Bronx', zh: '布朗克斯'},
    location: [-73.902, 40.816],
    readings: [
      125.2, 112.3, 105.1, 89, 83.8, 78.9, 78.6, 76.7,
      80.3, 78.4, null, 109.7, 234.7, 306.6, 358.3, 267.2,
      229.4, 222.7, 235.6, 244, 234.9, 234.8, 226.7, 220.5
    ]
  }
];
