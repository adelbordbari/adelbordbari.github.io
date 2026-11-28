import countryData from "../data/countries.json";

export type Country = {
  code: string;
  alpha2: string;
  name: string;
  officialName: string;
  aliases: string[];
  flag: string;
  region: string;
  subregion: string;
  latlng: number[];
  borders: string[];
};

export const countries = countryData as Country[];

export const countryByCode = new Map(
  countries.map((country) => [country.code, country]),
);

export function getCountry(code: string): Country {
  const country = countryByCode.get(code);
  if (!country) {
    throw new Error(`Unknown country code: ${code}`);
  }
  return country;
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .trim();
}

export function searchCountries(query: string, limit = 7): Country[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [];

  return countries
    .map((country) => {
      const names = [country.name, country.officialName, ...country.aliases].map(normalize);
      const prefixMatch = names.some((name) => name.startsWith(normalizedQuery));
      const includesMatch = names.some((name) => name.includes(normalizedQuery));
      const codeMatch = country.code.toLocaleLowerCase().startsWith(normalizedQuery);

      return {
        country,
        score: prefixMatch ? 0 : codeMatch ? 1 : includesMatch ? 2 : 3,
      };
    })
    .filter(({ score }) => score < 3)
    .sort((a, b) => a.score - b.score || a.country.name.localeCompare(b.country.name))
    .slice(0, limit)
    .map(({ country }) => country);
}
