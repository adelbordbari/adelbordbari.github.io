"use client";

import {
  Check,
  CircleHelp,
  Compass,
  Lightbulb,
  RefreshCw,
  Search,
  Share2,
  Undo2,
  X,
} from "lucide-react";
import {
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { RouteMap } from "./RouteMap";
import { getCountry, searchCountries, type Country } from "@/src/lib/countries";
import {
  cardinalDirection,
  continentOptions,
  countriesInContinent,
  countryContinent,
  distanceInKm,
  findShortestPath,
  generateRound,
  isNeighbor,
  type Continent,
  type Round,
} from "@/src/lib/game";

type GameStatus = "playing" | "won";
type Feedback = { kind: "error" | "success" | "info"; message: string } | null;
type PlayerStats = { played: number; perfect: number };

const EMPTY_STATS: PlayerStats = { played: 0, perfect: 0 };

function EndpointSelect({
  label,
  value,
  countries,
  onChange,
  excludeCode,
}: {
  label: string;
  value: string;
  countries: Country[];
  onChange: (value: string) => void;
  excludeCode?: string;
}) {
  return (
    <label className="endpoint-select">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Random country</option>
        {countries.map((country) => (
          <option key={country.code} value={country.code} disabled={country.code === excludeCode}>
            {country.flag} {country.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function Game() {
  const [round, setRound] = useState<Round | null>(null);
  const [route, setRoute] = useState<string[]>([]);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [continent, setContinent] = useState<Continent>("World");
  const [fixedStart, setFixedStart] = useState("");
  const [fixedTarget, setFixedTarget] = useState("");
  const [query, setQuery] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintCode, setHintCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [stats, setStats] = useState<PlayerStats>(EMPTY_STATS);
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const feedbackTimer = useRef<number | null>(null);

  const continentCountries = useMemo(() => countriesInContinent(continent), [continent]);
  const continentCodes = useMemo(
    () => continent === "World" ? undefined : new Set(continentCountries.map((country) => country.code)),
    [continent, continentCountries],
  );
  const suggestions = useMemo(
    () => searchCountries(query, 12).filter((country) => continent === "World" || countryContinent(country) === continent).slice(0, 7),
    [continent, query],
  );
  const currentCountry = route.length > 0 ? getCountry(route[route.length - 1]) : null;
  const routeCountries = route.map(getCountry);
  const routeHops = Math.max(0, route.length - 1);
  const par = round ? round.optimalPath.length - 1 : 0;
  const overPar = routeHops - par;
  const remainingDistance = currentCountry && round ? distanceInKm(currentCountry, round.target) : 0;
  const direction = currentCountry && round ? cardinalDirection(currentCountry, round.target) : "";

  const showFeedback = useCallback((nextFeedback: NonNullable<Feedback>) => {
    setFeedback(nextFeedback);
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 3000);
  }, []);

  useEffect(() => {
    const initialRound = generateRound();
    setRound(initialRound);
    setRoute([initialRound.start.code]);
    try {
      const savedStats = window.localStorage.getItem("atlas-run-stats");
      if (savedStats) setStats(JSON.parse(savedStats) as PlayerStats);
    } catch {
      // Local statistics are optional.
    }

    return () => {
      if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    };
  }, []);

  useEffect(() => setActiveSuggestion(0), [query]);

  function startNewRound() {
    try {
      const nextRound = generateRound({
        continent,
        startCode: fixedStart || undefined,
        targetCode: fixedTarget || undefined,
        minHops: fixedStart || fixedTarget ? 2 : 3,
        maxHops: 8,
      });
      setRound(nextRound);
      setRoute([nextRound.start.code]);
      setStatus("playing");
      setQuery("");
      setMistakes(0);
      setHints(0);
      setHintCode(null);
      setFeedback(null);
      setShareState("idle");
      window.setTimeout(() => inputRef.current?.focus(), 120);
    } catch {
      showFeedback({
        kind: "error",
        message: "Those countries cannot be connected within this continent. Change one endpoint.",
      });
    }
  }

  function changeContinent(nextContinent: Continent) {
    setContinent(nextContinent);
    const nextCountries = countriesInContinent(nextContinent);
    const nextCodes = new Set(nextCountries.map((country) => country.code));
    if (fixedStart && !nextCodes.has(fixedStart)) setFixedStart("");
    if (fixedTarget && !nextCodes.has(fixedTarget)) setFixedTarget("");
  }

  function finishRoute(nextRoute: string[]) {
    if (!round) return;
    const perfect = nextRoute.length - 1 === round.optimalPath.length - 1;
    const nextStats = {
      played: stats.played + 1,
      perfect: stats.perfect + (perfect ? 1 : 0),
    };
    setStatus("won");
    setStats(nextStats);
    try {
      window.localStorage.setItem("atlas-run-stats", JSON.stringify(nextStats));
    } catch {
      // The game remains fully playable without storage.
    }
  }

  function chooseCountry(country: Country) {
    if (!round || !currentCountry || status === "won") return;

    if (route.includes(country.code)) {
      setMistakes((value) => value + 1);
      showFeedback({ kind: "error", message: `${country.name} is already in the field log.` });
      window.setTimeout(() => inputRef.current?.focus(), 0);
      return;
    }

    if (!isNeighbor(currentCountry.code, country.code)) {
      setMistakes((value) => value + 1);
      showFeedback({
        kind: "error",
        message: `${currentCountry.name} and ${country.name} do not share a land border.`,
      });
      window.setTimeout(() => inputRef.current?.focus(), 0);
      return;
    }

    if (continentCodes && !continentCodes.has(country.code)) {
      setMistakes((value) => value + 1);
      showFeedback({ kind: "error", message: `${country.name} is outside this round’s scope.` });
      return;
    }

    const nextRoute = [...route, country.code];
    setRoute(nextRoute);
    setQuery("");
    setHintCode(null);
    setInputFocused(false);

    if (country.code === round.target.code) {
      showFeedback({ kind: "success", message: `Arrived in ${round.target.name}.` });
      finishRoute(nextRoute);
    } else {
      showFeedback({ kind: "success", message: `${country.name} logged. The map has been recentered.` });
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const selection = suggestions[activeSuggestion] ?? suggestions[0];
    if (selection) chooseCountry(selection);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestion((index) => Math.min(index + 1, suggestions.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestion((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Escape") {
      setQuery("");
      setInputFocused(false);
    }
  }

  function undoMove() {
    if (route.length <= 1 || status === "won") return;
    const removed = getCountry(route[route.length - 1]);
    setRoute((value) => value.slice(0, -1));
    setHintCode(null);
    setQuery("");
    showFeedback({ kind: "info", message: `${removed.name} removed from the field log.` });
    window.setTimeout(() => inputRef.current?.focus(), 80);
  }

  function revealHint() {
    if (!round || !currentCountry || status === "won") return;
    const path = findShortestPath(currentCountry.code, round.target.code, continentCodes);
    if (!path?.[1]) return;
    setHintCode(path[1]);
    setHints((value) => value + 1);
    showFeedback({ kind: "info", message: `Survey note: ${getCountry(path[1]).name} keeps you on a shortest route.` });
  }

  async function copyResult() {
    if (!round) return;
    const result = [
      `ATLAS RUN — ${continent.toUpperCase()}`,
      `${round.start.name} / ${round.target.name}`,
      route.map((code) => getCountry(code).flag).join(" "),
      `${routeHops} hops · par ${par}${overPar === 0 ? " · exact" : ` · +${overPar}`}`,
      window.location.href,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(result);
      setShareState("copied");
      window.setTimeout(() => setShareState("idle"), 1800);
    } catch {
      showFeedback({ kind: "info", message: "Copy is unavailable in this browser." });
    }
  }

  if (!round || !currentCountry) {
    return <main className="game-shell game-loading"><Compass size={24} /><span>Plotting field map…</span></main>;
  }

  return (
    <>
    <a className="skip-link" href="#game-content">Skip to game</a>
    <main className="game-shell" id="game-content">
      <header className="masthead">
        <a className="site-return" href="/">
          <span>Independent web notebook</span>
          <strong>Adel B.</strong>
        </a>
        <nav className="site-nav" aria-label="Primary navigation">
          <a href="/">Home</a>
          <a href="/code/">Code</a>
          <a href="/album/">Albums</a>
          <a href="/theater/">Theater</a>
          <a href="/comics/">Comics</a>
          <a href="/farsi/"><span lang="fa" dir="rtl">فارسی</span></a>
          <a href="/etc/">Et cetera</a>
          <a href="/maproute/" className="selected" aria-current="page">Atlas Run</a>
        </nav>
      </header>

      <section className="game-intro" aria-labelledby="game-title">
        <div>
          <span className="config-label">Field experiment / 01</span>
          <h1 id="game-title">Atlas Run</h1>
          <p>Connect two countries by land in as few border crossings as possible.</p>
        </div>
        <div className="masthead-actions">
          <span>{stats.played} routes logged on this device</span>
          <button type="button" onClick={() => setRulesOpen(true)}>
            <CircleHelp size={18} /> How to play
          </button>
        </div>
      </section>

      <section className="route-config" aria-label="Route settings">
        <div className="scope-control">
          <span className="config-label">Route scope</span>
          <div className="continent-tabs">
            {continentOptions.map((option) => (
              <button
                type="button"
                key={option}
                className={continent === option ? "active" : ""}
                onClick={() => changeContinent(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="endpoint-controls">
          <EndpointSelect
            label="Start"
            value={fixedStart}
            countries={continentCountries}
            onChange={setFixedStart}
            excludeCode={fixedTarget}
          />
          <span className="endpoint-separator">to</span>
          <EndpointSelect
            label="Destination"
            value={fixedTarget}
            countries={continentCountries}
            onChange={setFixedTarget}
            excludeCode={fixedStart}
          />
          <button type="button" className="plot-button" onClick={startNewRound}>
            <RefreshCw size={16} /> Plot route
          </button>
        </div>
      </section>

      <div className="workspace">
        <section className="map-panel" aria-label="Route map">
          <header className="panel-heading">
            <div>
              <span className="config-label">Orientation map</span>
              <h2>{round.start.name} <span>/</span> {round.target.name}</h2>
            </div>
            <div className="map-key" aria-label="Map legend">
              <span><i className="key-current" /> Current</span>
              <span><i className="key-target" /> Target</span>
            </div>
          </header>
          <div className="map-frame">
            <RouteMap route={routeCountries} target={round.target} />
          </div>
          <footer className="bearing-readout">
            <div>
              <span>From {currentCountry.name}</span>
              <strong>{round.target.name} lies {direction}</strong>
            </div>
            <div>
              <span>Straight-line distance</span>
              <strong>{remainingDistance.toLocaleString()} km</strong>
            </div>
            <p>The line gives orientation, not the answer. You still have to find the land route.</p>
          </footer>
        </section>

        <aside className="play-panel">
          <header className="play-header">
            <div>
              <span className="config-label">Field log</span>
              <h2>Find the next border.</h2>
            </div>
            <div className="metrics">
              <Metric label="Par" value={par} />
              <Metric label="Hops" value={routeHops} />
              <Metric label="Misses" value={mistakes} />
            </div>
          </header>

          <div className="route-ledger" aria-label="Countries in your route">
            {route.map((code, index) => {
              const country = getCountry(code);
              const isCurrent = index === route.length - 1;
              return (
                <div className={`ledger-entry ${isCurrent ? "ledger-entry--current" : ""}`} key={`${code}-${index}`}>
                  <span className="ledger-index">{String(index).padStart(2, "0")}</span>
                  <span className="ledger-flag">{country.flag}</span>
                  <div><strong>{country.name}</strong><small>{isCurrent ? "current position" : index === 0 ? "departure" : country.subregion}</small></div>
                  <span className="ledger-code">{country.code}</span>
                </div>
              );
            })}
            <div className="ledger-entry ledger-entry--target">
              <span className="ledger-index">··</span>
              <span className="ledger-flag">{round.target.flag}</span>
              <div><strong>{round.target.name}</strong><small>destination</small></div>
              <span className="ledger-code">{round.target.code}</span>
            </div>
          </div>

          <div className="move-entry">
            <form className="country-search" onSubmit={submitSearch}>
              <Search size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => window.setTimeout(() => setInputFocused(false), 120)}
                onKeyDown={handleSearchKeyDown}
                placeholder={`Country bordering ${currentCountry.name}`}
                aria-label={`Choose a country bordering ${currentCountry.name}`}
                aria-autocomplete="list"
                aria-controls="country-suggestions"
                autoComplete="off"
              />
              {query && <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>}
              <button type="submit" className="submit-move" disabled={suggestions.length === 0}>Log move</button>
            </form>

            {inputFocused && query.trim() && (
              <div className="suggestions" id="country-suggestions" role="listbox">
                {suggestions.length > 0 ? suggestions.map((country, index) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={activeSuggestion === index}
                    className={activeSuggestion === index ? "suggestion active" : "suggestion"}
                    key={country.code}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseCountry(country)}
                  >
                    <span>{country.flag}</span>
                    <div><strong>{country.name}</strong><small>{country.subregion}</small></div>
                    <kbd>{country.code}</kbd>
                  </button>
                )) : <div className="no-results">No country found in this scope.</div>}
              </div>
            )}

            {hintCode && (
              <button className="hint-line" type="button" onClick={() => chooseCountry(getCountry(hintCode))}>
                Survey note: try {getCountry(hintCode).name}
              </button>
            )}
          </div>

          <footer className="play-controls">
            <button type="button" onClick={undoMove} disabled={route.length <= 1}><Undo2 size={16} /> Undo</button>
            <button type="button" onClick={revealHint}><Lightbulb size={16} /> Hint {hints > 0 ? `(${hints})` : ""}</button>
            <button type="button" onClick={startNewRound}><RefreshCw size={16} /> New route</button>
          </footer>
        </aside>
      </div>

      <footer className="site-footer">
        <div className="site-footer__copy">
          <span className="config-label">Production note</span>
          <p>Atlas Run is a work in progress by Adel B. · Land borders only.</p>
        </div>
        <nav className="footer-nav" aria-label="External links">
          <a href="/about/">About</a>
          <a href="mailto:bordbariadel@gmail.com">Mail</a>
          <a href="https://github.com/adelbordbari">Github</a>
        </nav>
      </footer>

      <div className={`feedback-bar ${feedback ? `feedback-bar--${feedback.kind} visible` : ""}`} role="status" aria-live="polite">
        <span>{feedback?.kind === "success" ? "OK" : feedback?.kind === "error" ? "NO" : "NOTE"}</span>
        <p>{feedback?.message}</p>
      </div>

      {rulesOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setRulesOpen(false)}>
          <section className="modal-card rules-card" role="dialog" aria-modal="true" aria-labelledby="rules-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setRulesOpen(false)} aria-label="Close"><X size={19} /></button>
            <span className="config-label">Field guide</span>
            <h2 id="rules-title">Cross borders. Reach the target.</h2>
            <p>Name a country that shares a land border with your current position. The map tells you where the target is, but never which route to take.</p>
            <dl className="rule-grid">
              <div><dt>Par</dt><dd>The fewest possible border crossings.</dd></div>
              <div><dt>Scope</dt><dd>World or one connected continent.</dd></div>
              <div><dt>Endpoints</dt><dd>Fix either end, both ends, or leave both random.</dd></div>
              <div><dt>Boundaries</dt><dd>Google Maps provides the visual boundary layer. The game graph is audited separately.</dd></div>
            </dl>
            <button className="text-button text-button--primary" onClick={() => setRulesOpen(false)}>Return to map</button>
          </section>
        </div>
      )}

      {status === "won" && (
        <div className="modal-backdrop">
          <section className="modal-card result-card" role="dialog" aria-modal="true" aria-labelledby="result-title">
            <span className="result-mark"><Check size={22} /></span>
            <span className="config-label">Route complete</span>
            <h2 id="result-title">{overPar === 0 ? "Exact route." : "Destination reached."}</h2>
            <p>{round.start.name} to {round.target.name}. You crossed {routeHops} borders; par was {par}.</p>
            <div className="result-numbers">
              <div><span>Your route</span><strong>{routeHops}</strong></div>
              <div><span>Par</span><strong>{par}</strong></div>
              <div><span>Result</span><strong>{overPar === 0 ? "Exact" : `+${overPar}`}</strong></div>
            </div>
            <div className="shortest-route">
              <span>One shortest route</span>
              <p>{round.optimalPath.map((code) => `${getCountry(code).flag} ${getCountry(code).name}`).join("  /  ")}</p>
            </div>
            <div className="result-actions">
              <button className="text-button" onClick={copyResult}>{shareState === "copied" ? <Check size={16} /> : <Share2 size={16} />}{shareState === "copied" ? "Copied" : "Copy result"}</button>
              <button className="text-button text-button--primary" onClick={startNewRound}><RefreshCw size={16} /> Plot another</button>
            </div>
          </section>
        </div>
      )}
    </main>
    </>
  );
}
