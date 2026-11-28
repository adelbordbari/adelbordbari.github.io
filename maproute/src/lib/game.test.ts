import { describe, expect, it } from "vitest";
import { countries } from "./countries";
import { countryContinent, findShortestPath, generateRound, isNeighbor } from "./game";

describe("country graph", () => {
  it("keeps every border bidirectional", () => {
    for (const country of countries) {
      for (const border of country.borders) {
        expect(isNeighbor(border, country.code)).toBe(true);
      }
    }
  });

  it("finds the known Portugal to Poland route in four hops", () => {
    const path = findShortestPath("PRT", "POL");
    expect(path?.length).toBe(5);
    expect(path?.[0]).toBe("PRT");
    expect(path?.at(-1)).toBe("POL");
  });

  it("only generates playable medium-length rounds", () => {
    for (let index = 0; index < 25; index += 1) {
      const round = generateRound({ minHops: 3, maxHops: 7 });
      const hops = round.optimalPath.length - 1;
      expect(hops).toBeGreaterThanOrEqual(3);
      expect(hops).toBeLessThanOrEqual(7);
    }
  });

  it("keeps continent rounds inside the selected continent", () => {
    const round = generateRound({ continent: "Africa", minHops: 2, maxHops: 6 });
    expect(
      round.optimalPath.every((code) => {
        const country = countries.find((candidate) => candidate.code === code)!;
        return countryContinent(country) === "Africa";
      }),
    ).toBe(true);
  });

  it("keeps a player-selected starting country fixed", () => {
    const round = generateRound({ startCode: "IRN", minHops: 2, maxHops: 8 });
    expect(round.start.code).toBe("IRN");
    expect(round.target.code).not.toBe("IRN");
  });

  it("keeps a player-selected destination fixed", () => {
    const round = generateRound({ targetCode: "RUS", minHops: 2, maxHops: 8 });
    expect(round.target.code).toBe("RUS");
    expect(round.start.code).not.toBe("RUS");
  });

  it("never replaces an impossible fixed endpoint with an unrelated route", () => {
    expect(() => generateRound({ continent: "Africa", startCode: "IRN" })).toThrow();
  });
});
