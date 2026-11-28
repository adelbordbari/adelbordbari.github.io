import { writeFileSync } from "node:fs";
import countries from "world-countries";

const excludedBorderPairs = new Set([
  "BRA-FRA",
  "FRA-SUR",
  "FRA-NLD",
]);

const included = countries.filter(
  (country) =>
    country.independent === true &&
    country.status === "officially-assigned" &&
    country.region !== "Antarctic" &&
    country.borders?.length,
);

const includedCodes = new Set(included.map((country) => country.cca3));
const byCode = new Map(included.map((country) => [country.cca3, country]));

function pairKey(a, b) {
  return [a, b].sort().join("-");
}

const borderMap = new Map(included.map((country) => [country.cca3, new Set()]));

for (const country of included) {
  for (const neighbor of country.borders) {
    if (!includedCodes.has(neighbor) || excludedBorderPairs.has(pairKey(country.cca3, neighbor))) {
      continue;
    }

    borderMap.get(country.cca3).add(neighbor);
    borderMap.get(neighbor).add(country.cca3);
  }
}

const output = included
  .map((country) => ({
    code: country.cca3,
    alpha2: country.cca2,
    name: country.name.common,
    officialName: country.name.official,
    aliases: [...new Set(country.altSpellings ?? [])]
      .filter((alias) => alias.length > 2 && alias !== country.name.common)
      .slice(0, 5),
    flag: country.flag,
    region: country.region,
    subregion: country.subregion,
    latlng: country.latlng,
    borders: [...borderMap.get(country.cca3)].sort((a, b) =>
      byCode.get(a).name.common.localeCompare(byCode.get(b).name.common),
    ),
  }))
  .filter((country) => country.borders.length > 0)
  .sort((a, b) => a.name.localeCompare(b.name));

writeFileSync(
  new URL("../src/data/countries.json", import.meta.url),
  `${JSON.stringify(output, null, 2)}\n`,
);

console.log(`Generated ${output.length} connected countries.`);
