import { CITY } from "./constants";

const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Great-circle distance in kilometres between two points. */
const distanceKm = (
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number => {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
};

/** "850 m" under one kilometre, "3,4 km" above it. */
const formatDistance = (km: number): string =>
  km < 1
    ? `${Math.round(km * 1000)} m`
    : `${km.toFixed(1).replace(".", ",")} km`;

export type LoketHit = {
  name: string;
  address: string;
  distance: string;
};

/**
 * The closest loketten to a position, nearest first. Distances are straight
 * lines, which is close enough to choose a loket; the route itself is up to
 * the visitor.
 */
export const nearestLoketten = (
  latitude: number,
  longitude: number,
  count = 2
): LoketHit[] => {
  const position = { lat: latitude, lng: longitude };

  return CITY.loketten
    .map((loket) => ({
      name: loket.name,
      address: loket.address,
      distance: formatDistance(
        distanceKm(position, { lat: loket.lat, lng: loket.lng })
      ),
      km: distanceKm(position, { lat: loket.lat, lng: loket.lng }),
    }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count)
    .map(({ name, address, distance }) => ({ name, address, distance }));
};
