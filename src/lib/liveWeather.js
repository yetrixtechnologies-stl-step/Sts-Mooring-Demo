const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';

function isFiniteNumber(value) {
  return Number.isFinite(Number(value));
}

function normalizeDegrees(value) {
  const deg = Number(value) || 0;
  return ((deg % 360) + 360) % 360;
}

function trueToRelative(trueDirectionDeg, headingDeg) {
  return normalizeDegrees(Number(trueDirectionDeg) - Number(headingDeg || 0));
}

function kmhToKnots(speedKmh) {
  return Number(speedKmh || 0) / 1.852;
}

async function readJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Live feed request failed (${response.status}).`);
  }

  const payload = await response.json();
  if (payload?.error) {
    throw new Error(payload.reason || 'Live feed returned an error.');
  }

  return payload;
}

async function resolveLocation({ query, latitude, longitude }) {
  if (isFiniteNumber(latitude) && isFiniteNumber(longitude)) {
    const numericLat = Number(latitude);
    const numericLon = Number(longitude);
    return {
      query: query || `${numericLat.toFixed(4)}, ${numericLon.toFixed(4)}`,
      locationName: query || `${numericLat.toFixed(4)}, ${numericLon.toFixed(4)}`,
      latitude: numericLat,
      longitude: numericLon,
      timezone: 'auto'
    };
  }

  if (!query || query.trim().length < 2) {
    throw new Error('Enter a port name or latitude/longitude before fetching live data.');
  }

  const url = new URL(GEO_URL);
  url.searchParams.set('name', query.trim());
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const payload = await readJson(url.toString());
  const match = payload?.results?.[0];
  if (!match) {
    throw new Error(`No matching live-feed location found for "${query.trim()}".`);
  }

  const locationName = [match.name, match.admin1, match.country].filter(Boolean).join(', ');
  return {
    query: query.trim(),
    locationName,
    latitude: match.latitude,
    longitude: match.longitude,
    timezone: match.timezone || 'auto'
  };
}

export async function fetchLiveEnvironment({ query, latitude, longitude, headingDeg }) {
  const location = await resolveLocation({ query, latitude, longitude });

  const weatherUrl = new URL(WEATHER_URL);
  weatherUrl.searchParams.set('latitude', String(location.latitude));
  weatherUrl.searchParams.set('longitude', String(location.longitude));
  weatherUrl.searchParams.set('timezone', location.timezone || 'auto');
  weatherUrl.searchParams.set('wind_speed_unit', 'kn');
  weatherUrl.searchParams.set('current', 'wind_speed_10m,wind_direction_10m');

  const marineUrl = new URL(MARINE_URL);
  marineUrl.searchParams.set('latitude', String(location.latitude));
  marineUrl.searchParams.set('longitude', String(location.longitude));
  marineUrl.searchParams.set('timezone', location.timezone || 'auto');
  marineUrl.searchParams.set('current', 'wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction');

  const [weather, marine] = await Promise.all([
    readJson(weatherUrl.toString()),
    readJson(marineUrl.toString())
  ]);

  return {
    source: 'Open-Meteo weather + marine forecast',
    query: location.query,
    locationName: location.locationName,
    latitude: location.latitude,
    longitude: location.longitude,
    timezone: weather?.timezone || marine?.timezone || location.timezone || 'auto',
    observedAt: marine?.current?.time || weather?.current?.time || new Date().toISOString(),
    windSpeedKt: Number(weather?.current?.wind_speed_10m || 0),
    windDirDeg: trueToRelative(weather?.current?.wind_direction_10m, headingDeg),
    hs: Number(marine?.current?.wave_height || 0),
    tp: Number(marine?.current?.wave_period || 0),
    waveDirDeg: trueToRelative(marine?.current?.wave_direction, headingDeg),
    currentSpeedKt: kmhToKnots(marine?.current?.ocean_current_velocity),
    currentDirDeg: trueToRelative(marine?.current?.ocean_current_direction, headingDeg)
  };
}
