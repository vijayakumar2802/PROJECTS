function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Computes road distance estimate (Haversine * 1.28 road factor) between coordinate pairs.
 */
function estimateRouteMetrics(points, mode = 'CAR') {
  const valid = (points || []).filter(
    (p) => p && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng))
  );
  if (valid.length < 2) {
    return { distanceKm: 0, durationMin: 0, tollEstimate: 0, isEstimate: true };
  }
  let airKm = 0;
  for (let i = 0; i < valid.length - 1; i++) {
    const a = valid[i];
    const b = valid[i + 1];
    const R = 6371;
    const dLat = toRad(Number(b.lat) - Number(a.lat));
    const dLng = toRad(Number(b.lng) - Number(a.lng));
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(Number(a.lat))) * Math.cos(toRad(Number(b.lat))) * Math.sin(dLng / 2) ** 2;
    airKm += 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }
  const roadKm = Math.round(airKm * 1.28 * 100) / 100;
  const avgSpeedKmph = mode === 'BIKE' ? 50 : 62;
  const durationMin = Math.round((roadKm / avgSpeedKmph) * 60);
  const tollEstimate = mode === 'CAR' ? Math.round(roadKm * 1.65) : 0;
  return { distanceKm: roadKm, durationMin, tollEstimate, isEstimate: true };
}

function calcFuelCost(distanceKm, mileageKmpl, fuelPrice) {
  const d = Math.max(0, Number(distanceKm) || 0);
  const m = Math.max(0.1, Number(mileageKmpl) || 1);
  const p = Math.max(0, Number(fuelPrice) || 0);
  return Math.round(((d / m) * p) * 100) / 100;
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseJsonSafe(val, fallback = []) {
  if (Array.isArray(val) || (val && typeof val === 'object')) return val;
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

module.exports = { estimateRouteMetrics, calcFuelCost, slugify, parseJsonSafe };
