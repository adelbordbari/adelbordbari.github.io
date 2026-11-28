import { countries, countryByCode, type Country } from "./countries";

export const continentOptions = [
  "World",
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "South America",
] as const;

export type Continent = (typeof continentOptions)[number];

export type Round = {
  start: Country;
  target: Country;
  optimalPath: string[];
};

export function countryContinent(country: Country): Exclude<Continent, "World"> | "Oceania" {
  if (country.region !== "Americas") {
    return country.region as Exclude<Continent, "World"> | "Oceania";
  }

  return country.subregion === "South America" ? "South America" : "North America";
}

export function countriesInContinent(continent: Continent): Country[] {
  if (continent === "World") return countries;
  return countries.filter((country) => countryContinent(country) === continent);
}

export function findShortestPath(
  startCode: string,
  targetCode: string,
  allowedCodes?: ReadonlySet<string>,
): string[] | null {
  if (startCode === targetCode) return [startCode];
  if (allowedCodes && (!allowedCodes.has(startCode) || !allowedCodes.has(targetCode))) return null;

  const queue = [startCode];
  const visited = new Set([startCode]);
  const previous = new Map<string, string>();

  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const current = queue[cursor];
    const country = countryByCode.get(current);
    if (!country) continue;

    for (const neighbor of country.borders) {
      if (visited.has(neighbor) || (allowedCodes && !allowedCodes.has(neighbor))) continue;

      visited.add(neighbor);
      previous.set(neighbor, current);

      if (neighbor === targetCode) {
        const path = [targetCode];
        let step = targetCode;

        while (previous.has(step)) {
          step = previous.get(step)!;
          path.push(step);
        }

        return path.reverse();
      }

      queue.push(neighbor);
    }
  }

  return null;
}

export function isNeighbor(fromCode: string, toCode: string): boolean {
  return countryByCode.get(fromCode)?.borders.includes(toCode) ?? false;
}

export function createRound(
  startCode: string,
  targetCode: string,
  allowedCodes?: ReadonlySet<string>,
): Round {
  const start = countryByCode.get(startCode);
  const target = countryByCode.get(targetCode);
  const optimalPath = findShortestPath(startCode, targetCode, allowedCodes);

  if (!start || !target || !optimalPath) {
    throw new Error(`Cannot create route from ${startCode} to ${targetCode}`);
  }

  return { start, target, optimalPath };
}

type RoundOptions = {
  continent?: Continent;
  startCode?: string;
  targetCode?: string;
  minHops?: number;
  maxHops?: number;
};

function shuffled<T>(values: T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function generateRound({
  continent = "World",
  startCode,
  targetCode,
  minHops = 3,
  maxHops = 7,
}: RoundOptions = {}): Round {
  const pool = countriesInContinent(continent);
  const allowedCodes = continent === "World" ? undefined : new Set(pool.map((country) => country.code));

  if (startCode && targetCode) {
    return createRound(startCode, targetCode, allowedCodes);
  }

  const startPool = startCode
    ? [countryByCode.get(startCode)].filter((country): country is Country => Boolean(country))
    : pool;
  const targetPool = targetCode
    ? [countryByCode.get(targetCode)].filter((country): country is Country => Boolean(country))
    : pool;
  const fallbackCandidates: Array<{ start: Country; target: Country; path: string[] }> = [];
  const shuffledStarts = shuffled(startPool);

  for (const start of shuffledStarts) {
    const candidates = shuffled(targetPool)
      .map((target) => ({ target, path: findShortestPath(start.code, target.code, allowedCodes) }))
      .filter(
        (candidate): candidate is { target: Country; path: string[] } =>
          Boolean(candidate.path) &&
          candidate.target.code !== start.code &&
          candidate.path!.length - 1 >= minHops &&
          candidate.path!.length - 1 <= maxHops,
      );

    for (const target of targetPool) {
      const path = findShortestPath(start.code, target.code, allowedCodes);
      if (path && path.length > 1) fallbackCandidates.push({ start, target, path });
    }

    if (candidates.length > 0) {
      const choice = candidates[Math.floor(Math.random() * candidates.length)];
      return { start, target: choice.target, optimalPath: choice.path };
    }
  }

  if (fallbackCandidates.length > 0) {
    const choice = fallbackCandidates[Math.floor(Math.random() * fallbackCandidates.length)];
    return { start: choice.start, target: choice.target, optimalPath: choice.path };
  }

  if (startCode || targetCode || continent !== "World") {
    throw new Error("No playable route matches the selected scope and endpoints");
  }

  return createRound("PRT", "POL");
}

export function distanceInKm(from: Country, to: Country): number {
  const [lat1, lon1] = from.latlng.map((value) => (value * Math.PI) / 180);
  const [lat2, lon2] = to.latlng.map((value) => (value * Math.PI) / 180);
  const deltaLat = lat2 - lat1;
  const deltaLon = lon2 - lon1;
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function cardinalDirection(from: Country, to: Country): string {
  const [lat1, lon1] = from.latlng.map((value) => (value * Math.PI) / 180);
  const [lat2, lon2] = to.latlng.map((value) => (value * Math.PI) / 180);
  const y = Math.sin(lon2 - lon1) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  const directions = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  return directions[Math.round(((bearing + 360) % 360) / 45) % 8];
}

export function formatCoordinates(latlng: number[]): string {
  if (latlng.length < 2) return "";
  const [lat, lng] = latlng;
  const latitude = `${Math.abs(lat).toFixed(0)}°${lat >= 0 ? "N" : "S"}`;
  const longitude = `${Math.abs(lng).toFixed(0)}°${lng >= 0 ? "E" : "W"}`;
  return `${latitude} · ${longitude}`;
}
