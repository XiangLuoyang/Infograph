// Offline Mathematical Map Projections & Lightweight Simplified Basemaps (< 15 KB, zero external deps).
// Supports Equal Earth (global thematic equal-area), Mercator (conformal), and Albers Equal-Area (China).

const DEG = Math.PI / 180;

// Equal Earth pseudocylindrical equal-area projection (Šavrič et al. 2018)
export function projectEqualEarth(lon, lat) {
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796;
  const sinPhi = Math.sin(Math.max(-85, Math.min(85, lat)) * DEG);
  const theta = Math.asin((Math.sqrt(3) / 2) * sinPhi);
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  const x = (2 * Math.sqrt(3) * (lon * DEG) * Math.cos(theta)) /
    (3 * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
  const y = theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  return [x, -y];
}

// Web Mercator conformal projection (clamped to +-80 deg)
export function projectMercator(lon, lat) {
  const clamped = Math.max(-80, Math.min(80, lat));
  const x = lon * DEG;
  const y = Math.log(Math.tan(Math.PI / 4 + (clamped * DEG) / 2));
  return [x, -y];
}

// Albers Equal-Area Conic tuned for China (std parallels 25N / 47N, central meridian 105E)
export function projectAlbersChina(lon, lat) {
  const phi1 = 25 * DEG, phi2 = 47 * DEG, phi0 = 35 * DEG, lam0 = 105 * DEG;
  const n = 0.5 * (Math.sin(phi1) + Math.sin(phi2));
  const C = Math.cos(phi1) ** 2 + 2 * n * Math.sin(phi1);
  const rho0 = Math.sqrt(C - 2 * n * Math.sin(phi0)) / n;
  const phi = Math.max(5, Math.min(60, lat)) * DEG;
  const lam = lon * DEG;
  const rho = Math.sqrt(Math.max(0, C - 2 * n * Math.sin(phi))) / n;
  const theta = n * (lam - lam0);
  const x = rho * Math.sin(theta);
  const y = rho0 - rho * Math.cos(theta);
  return [x, -y];
}

export const PROJECTIONS = {
  equalEarth: { id: 'equalEarth', label: 'Equal Earth (Equal-Area)', equalArea: true, fn: projectEqualEarth },
  mercator: { id: 'mercator', label: 'Mercator (Conformal)', equalArea: false, fn: projectMercator },
  albersChina: { id: 'albersChina', label: 'Albers Equal-Area (China 25°N/47°N)', equalArea: true, fn: projectAlbersChina }
};

// Simplified offline macro-region GeoJSON polygons (thematic visualization only, not cadastral boundaries)
export const BASEMAP_WORLD_REGIONS = {
  type: 'FeatureCollection',
  meta: { id: 'world-regions', defaultProjection: 'equalEarth', simplified: true },
  features: [
    {
      type: 'Feature',
      id: 'NA',
      properties: { id: 'NA', name: 'North America', labelZh: '北美', centroid: [-100, 44] },
      geometry: { type: 'Polygon', coordinates: [[[-164,66],[-135,69],[-95,70],[-64,60],[-56,48],[-76,35],[-82,25],[-98,26],[-105,19],[-118,32],[-125,49],[-150,60],[-164,66]]] }
    },
    {
      type: 'Feature',
      id: 'SA',
      properties: { id: 'SA', name: 'South America', labelZh: '南美', centroid: [-60, -15] },
      geometry: { type: 'Polygon', coordinates: [[[-80,10],[-62,10],[-50,0],[-35,-6],[-39,-20],[-54,-34],[-68,-54],[-74,-44],[-71,-18],[-81,-5],[-80,10]]] }
    },
    {
      type: 'Feature',
      id: 'EU',
      properties: { id: 'EU', name: 'Europe', labelZh: '欧洲', centroid: [15, 51] },
      geometry: { type: 'Polygon', coordinates: [[[-9,37],[-9,44],[2,51],[10,56],[20,69],[38,68],[44,54],[36,45],[25,40],[14,40],[3,43],[-5,36],[-9,37]]] }
    },
    {
      type: 'Feature',
      id: 'AF',
      properties: { id: 'AF', name: 'Africa', labelZh: '非洲', centroid: [18, 4] },
      geometry: { type: 'Polygon', coordinates: [[[-16,15],[-6,35],[11,37],[32,31],[43,12],[51,11],[41,-10],[35,-25],[20,-35],[12,-18],[8,4],[-8,5],[-16,15]]] }
    },
    {
      type: 'Feature',
      id: 'ME',
      properties: { id: 'ME', name: 'Middle East', labelZh: '中东', centroid: [46, 26] },
      geometry: { type: 'Polygon', coordinates: [[[34,36],[48,38],[61,35],[60,25],[56,16],[44,13],[36,28],[34,36]]] }
    },
    {
      type: 'Feature',
      id: 'SAS',
      properties: { id: 'SAS', name: 'South Asia', labelZh: '南亚', centroid: [78, 22] },
      geometry: { type: 'Polygon', coordinates: [[[62,35],[76,36],[92,28],[89,22],[78,8],[70,22],[62,26],[62,35]]] }
    },
    {
      type: 'Feature',
      id: 'EAS',
      properties: { id: 'EAS', name: 'East Asia', labelZh: '东亚', centroid: [112, 35] },
      geometry: { type: 'Polygon', coordinates: [[[75,40],[92,48],[122,53],[135,48],[141,42],[131,33],[121,23],[108,21],[98,25],[80,31],[75,40]]] }
    },
    {
      type: 'Feature',
      id: 'SEA',
      properties: { id: 'SEA', name: 'Southeast Asia', labelZh: '东南亚', centroid: [106, 8] },
      geometry: { type: 'Polygon', coordinates: [[[95,22],[108,21],[110,10],[104,1],[118,-6],[126,2],[122,18],[108,16],[100,12],[95,22]]] }
    },
    {
      type: 'Feature',
      id: 'OC',
      properties: { id: 'OC', name: 'Oceania', labelZh: '大洋洲', centroid: [134, -25] },
      geometry: { type: 'Polygon', coordinates: [[[114,-22],[130,-12],[143,-11],[153,-26],[147,-38],[132,-32],[115,-34],[114,-22]]] }
    }
  ]
};

// Simplified offline China 7-Region macro thematic polygons (Albers Equal-Area)
export const BASEMAP_CHINA_REGIONS = {
  type: 'FeatureCollection',
  meta: { id: 'china-regions', defaultProjection: 'albersChina', simplified: true },
  features: [
    {
      type: 'Feature',
      id: 'NE',
      properties: { id: 'NE', name: 'Northeast', labelZh: '东北', centroid: [125.5, 45.2] },
      geometry: { type: 'Polygon', coordinates: [[[119,40.5],[121,49.5],[125,53.2],[134.5,48.2],[131,42.5],[124,39.8],[119,40.5]]] }
    },
    {
      type: 'Feature',
      id: 'NC',
      properties: { id: 'NC', name: 'North China', labelZh: '华北', centroid: [114.2, 40.5] },
      geometry: { type: 'Polygon', coordinates: [[[106,38],[108,42.5],[118,46.5],[121,43],[119,38.5],[116,35.5],[111,35.5],[106,38]]] }
    },
    {
      type: 'Feature',
      id: 'NW',
      properties: { id: 'NW', name: 'Northwest', labelZh: '西北', centroid: [94.5, 39.5] },
      geometry: { type: 'Polygon', coordinates: [[[75,39.5],[86,48.5],[97,43.5],[106,41.5],[109,34],[101,32.5],[90,35.5],[78,35.5],[75,39.5]]] }
    },
    {
      type: 'Feature',
      id: 'EC',
      properties: { id: 'EC', name: 'East China', labelZh: '华东', centroid: [118.6, 30.8] },
      geometry: { type: 'Polygon', coordinates: [[[115,35.5],[122.5,37],[121.8,31.2],[121.5,27],[118.2,24.2],[114.2,25.5],[114.5,31.5],[115,35.5]]] }
    },
    {
      type: 'Feature',
      id: 'CC',
      properties: { id: 'CC', name: 'Central China', labelZh: '华中', centroid: [112.5, 30.6] },
      geometry: { type: 'Polygon', coordinates: [[[109,34],[115,35.5],[114.5,31.5],[114.2,25.5],[109.5,25.5],[108.8,30.5],[109,34]]] }
    },
    {
      type: 'Feature',
      id: 'SC',
      properties: { id: 'SC', name: 'South China', labelZh: '华南', centroid: [112.0, 23.0] },
      geometry: { type: 'Polygon', coordinates: [[[105.5,22.2],[109.5,25.5],[114.2,25.5],[117.2,23.6],[113.5,21.5],[109.5,19.2],[105.5,22.2]]] }
    },
    {
      type: 'Feature',
      id: 'SW',
      properties: { id: 'SW', name: 'Southwest', labelZh: '西南', centroid: [97.5, 29.5] },
      geometry: { type: 'Polygon', coordinates: [[[79,34],[90,35.5],[101,32.5],[109,34],[108.8,26.5],[105.5,22.2],[98.5,22],[92,28],[82,29],[79,34]]] }
    }
  ]
};

export const BASEMAPS = {
  'world-regions': BASEMAP_WORLD_REGIONS,
  'china-regions': BASEMAP_CHINA_REGIONS
};
