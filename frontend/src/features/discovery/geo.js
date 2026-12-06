// Distances and external route links. Distances are straight-line (as the crow
// flies): pages must never present them as a travel time.
const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

export function distanceKm(a, b) {
  if (!a || !b) return null;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(km, lang = 'en') {
  if (km == null) return null;
  const n = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`;
  return lang === 'he' ? n.replace('km', 'ק״מ').replace(' m', ' מ׳') : n;
}

export function routeLinks({ lat, lon }, name = '') {
  const q = encodeURIComponent(name);
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`,
    waze: `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`,
    apple: `https://maps.apple.com/?daddr=${lat},${lon}&q=${q}`,
    osm: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`,
  };
}
