"use client";

import type { ReactNode } from "react";
import { useEffect, useReducer, useRef, useState } from "react";
import { DibsArt } from "./dibs-art";
import { DibsInstall } from "./dibs-install";
import { showPriceGuide, splitDisplayName } from "./dibs-display";
import { DibsHero, DibsSheet, InfoIcon, priceHelp } from "./dibs";
import { cravings, diets, proteinPerDollar } from "./meals";
import { campuses, moods, spots, type Campus } from "./catalogue";

import { rankSpots, type RankedPick } from "./ranking";
import { nextWalkLimit, requestLocation, walkOptions } from "./location";
import { directionsUrl, reportPriceUrl } from "./outbound-links";
import { pilotLoggingEnabled, sendPilotEvents, type SpotEventType } from "./pilot-events";
import { budgetOptions, initialSearch, isValidBudget, maxBudget, minBudget, updateSearch } from "./search-state";

type Preferences = typeof initialSearch.preferences;
type PickData = RankedPick<typeof spots[number]>;

const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });


function mealFor(spot: PickData) {
  return spot.selectedMeal?.meal ?? (spot.usesTypicalMeal ? spot.meal : spot.cheapestMeal || spot.meal);
}

function Pick({ spot, primary, usingLocation, onTap, budget, onSkip }: {
  budget?: number;
  onSkip?: () => void;
  spot: PickData;
  primary?: boolean;
  usingLocation: boolean;
  onTap: (type: "menu_tap" | "directions_tap" | "report_tap") => void;
}) {
  const date = spot.selectedMeal ? spot.selectedMeal.priceDate
    : spot.usesTypicalMeal && spot.cheapestMealPriceCents !== undefined ? null
    : spot.cheapestMealPriceCents !== undefined || spot.deal?.priceCents === undefined ? spot.priceSnapshotDate : spot.deal.verifiedOn;
  const mealName = mealFor(spot);
  const meal = splitDisplayName(mealName);
  const restaurant = splitDisplayName(spot.name);
  const address = spot.address || restaurant.note;
  const selected = spot.selectedMeal;
  const { mainProtein, calories, proteinGrams } = selected ?? {};
  const proteinValue = proteinPerDollar(selected, spot.total);
  const nutrition = [
    mainProtein,
    calories === undefined ? undefined : `${calories} cal`,
    proteinGrams === undefined ? undefined : `${proteinGrams} g protein`,
    proteinValue === undefined ? undefined : `${proteinValue.toFixed(1)} g protein per dollar`,
  ].filter(Boolean).join(" · ");
  const price = money.format(spot.total / 100);
  const menuHref = spot.menu;
  const directionsHref = directionsUrl(spot.name, spot.address || spot.area);
  const reportHref = reportPriceUrl(spot.name);

  if (primary && budget !== undefined && onSkip) {
    return <DibsHero identity={`${spot.id}-${selected?.id ?? mealName}`} name={restaurant.title} meal={meal.title}
      mealNote={meal.note} originalMeal={mealName} address={address}
      craving={selected?.craving ?? "Meal"} cuisine={spot.cuisine} budget={budget} cents={spot.total} walk={spot.walkMinutes}
      usingLocation={usingLocation} calories={calories} protein={proteinGrams} delivery={spot.usesDeliveryAppPrice}
      perPerson={spot.usesPerPersonPrice} date={date} reportHref={reportHref} onReport={() => onTap("report_tap")}
      menuHref={menuHref} directionsHref={directionsHref}
      onMenu={() => onTap("menu_tap")} onDirections={() => onTap("directions_tap")} onSkip={onSkip}
      deal={spot.deal && <p className="deal">{spot.deal.description} · <a href={spot.deal.source} target="_blank" rel="noreferrer">verified on {spot.deal.verifiedOn}</a></p>} />;
  }

  return <article className="dibs-mini">
    <DibsSheet id={`dibs-pick-${spot.id}`} title={restaurant.title} triggerClass="dibs-mini-trigger"
      triggerLabel={`View ${restaurant.title}: ${meal.title}`}
      trigger={<>
        <DibsArt small meal={mealName} craving={selected?.craving} cuisine={spot.cuisine} />
        <strong className="dibs-mini-name">{restaurant.title}</strong>
        <span className="dibs-mini-meal">{meal.title}</span>
        <strong className="dibs-mini-price">{price}</strong>
        <span className="dibs-mini-chip">~{spot.walkMinutes} min walk</span>
      </>}>
      <div className="dibs-detail">
        <DibsArt meal={mealName} craving={selected?.craving} cuisine={spot.cuisine} />
        {address && <p className="dibs-quiet">{address}</p>}
        <h3>{meal.title}</h3>
        {meal.note && <p className="dibs-quiet">{meal.note}</p>}
        {nutrition && <p>{nutrition}</p>}
        <p>Approx. {spot.walkMinutes} min walk{usingLocation && " from your location"}</p>
        <p className="dibs-quiet">{spot.hoursUnknown ? "Hours not confirmed, check before you go" : "Open now"}</p>
        <p><strong className="dibs-detail-price">{price}</strong>{spot.usesPerPersonPrice && " per person"}</p>
        <p className="dibs-quiet">est. total with tax, tip not included</p>
        {spot.deal && <p className="deal">{spot.deal.description} · <a href={spot.deal.source} target="_blank" rel="noreferrer">verified on {spot.deal.verifiedOn}</a></p>}
        {spot.usesDeliveryAppPrice && <button type="button" className="dibs-delivery-button" onClick={showPriceGuide}><span><InfoIcon /> Delivery price</span></button>}
        <button type="button" className="dibs-price-checked" onClick={showPriceGuide}>
          {date ? <>Price checked <time dateTime={date}>{date}</time></> : "Price check date unavailable"}
        </button>
        <div className="dibs-detail-actions">
          {menuHref && <a className="dibs-primary" href={menuHref} onClick={() => onTap("menu_tap")} target="_blank" rel="noreferrer">Call dibs <small>opens menu</small></a>}
          <a className={menuHref ? "dibs-secondary" : "dibs-primary"} href={directionsHref}
            onClick={() => onTap("directions_tap")} target="_blank" rel="noreferrer">Directions</a>
        </div>
        <a className="dibs-quiet" href={reportHref} onClick={() => onTap("report_tap")} target="_blank" rel="noreferrer">Report a wrong price</a>
      </div>
    </DibsSheet>
  </article>;
}

export default function DibsPicker() {
  const [search, dispatch] = useReducer(updateSearch, initialSearch);
  const { preferences, rejectedIds, recentTopPickIds, allowOverBudget } = search;
  const { campus, budget, mood, craving, diet, order, walkLimit } = preferences;
  const [now, setNow] = useState<Date>();
  const [showAll, setShowAll] = useState(false);
  const [draft, setDraft] = useState(preferences);
  const [lastPreset, setLastPreset] = useState<number>(initialSearch.preferences.budget);
  const [custom, setCustom] = useState("");
  const [draftCustom, setDraftCustom] = useState("");
  const filterValues = draft;

  function choosePreset(amount: number) {
    setLastPreset(amount);
    setCustom("");
    dispatch({ type: "preference", change: { budget: amount } });
  }

  function setFilter(change: Partial<Preferences>) {
    setDraft((current) => ({ ...current, ...change }));
  }

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    updateTime();
    const timer = window.setInterval(updateTime, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const requestId = useRef(0);
  const [distances, setDistances] = useState<ReadonlyMap<string, number>>();
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  function clearLocation() {
    requestId.current++;
    setLocating(false);
    setDistances(undefined);
    setLocationMessage("");
    dispatch({ type: "reset" });
  }

  function useMyLocation() {
    const id = ++requestId.current;
    setLocating(true);
    setLocationMessage("");
    const secure = window.isSecureContext && window.location.protocol === "https:";
    requestLocation(secure, secure ? navigator.geolocation : undefined, Object.values(campuses).map(({ point }) => point), spots, (result) => {
      if (requestId.current !== id) return;
      setLocating(false);
      dispatch({ type: "reset" });
      if (result.kind === "located") {
        setDistances(result.distances);
        return;
      }
      setDistances(undefined);
      const messages = {
        insecure: "Location requires HTTPS. Choose a campus instead.",
        unavailable: "Your location is unavailable. Choose a campus instead.",
        denied: "Location permission was denied. Choose a campus instead.",
        "too-far": "You’re more than about 8 km from both campuses. Choose a campus instead.",
      };
      setLocationMessage(messages[result.kind]);
    });
  }

  const budgetCents = Math.round(budget * 100);
  const result = now && rankSpots(spots, {
    origin: campuses[campus].point,
    walkLimit,
    distances,
    mood,
    mealFilters: { craving, diet },
    budgetCents,
    order,
    now,
    rejectedIds,
    recentTopPickIds,
    allowOverBudget,
  });
  const matches = result?.picks ?? [];
  const [top, ...alternates] = matches.slice(0, 4);
  const unknownHoursPicks = result?.unknownHoursPicks ?? [];
  const locationMode = distances ? "device" : "campus";
  const pilotContext = { budget, mood, craving, diet, rankingMode: order, locationMode, walkLimitMinutes: walkLimit } as const;
  const lastImpression = useRef("");
  const lastExpandedImpression = useRef("");
  const fallbackVisible = useRef(false);

  function spotEvent(type: SpotEventType, spot: PickData, rankPosition: number) {
    return { type, restaurantId: spot.id, mealId: spot.selectedMeal?.id, rankPosition };
  }

  function logTap(type: SpotEventType, spot: PickData, rankPosition: number) {
    void sendPilotEvents(pilotContext, [spotEvent(type, spot, rankPosition)]);
  }

  function logRanking(next: typeof order) {
    if (order !== next) void sendPilotEvents({ ...pilotContext, rankingMode: next }, [{ type: "ranking_toggle" }]);
  }

  function setRanking(next: typeof order) {
    setFilter({ order: next });
  }

  useEffect(() => {
    if (!pilotLoggingEnabled || !result) return;
    const shown = [
      ...result.picks.slice(0, 4).map((spot, index) => spotEvent("result_shown", spot, index + 1)),
      ...(result.unknownHoursPicks ?? []).map((spot, index) => spotEvent("result_shown", spot, result.picks.length + index + 1)),
    ];
    const additional = showAll ? result.picks.slice(4).map((spot, index) => spotEvent("result_shown", spot, index + 5)) : [];
    const expandedSignature = JSON.stringify([pilotContext, additional]);
    const signature = JSON.stringify([pilotContext, shown]);
    const fallback = Boolean(result.unknownHoursPicks?.length);
    const events: Parameters<typeof sendPilotEvents>[1][number][] = [];
    if (signature !== lastImpression.current) events.push(...shown);
    if (expandedSignature !== lastExpandedImpression.current) events.push(...additional);
    lastExpandedImpression.current = expandedSignature;
    if (fallback && !fallbackVisible.current) events.push({ type: "hours_fallback_shown" });
    lastImpression.current = signature;
    fallbackVisible.current = fallback;
    if (events.length) void sendPilotEvents(pilotContext, events);
  }, [result, pilotContext, showAll]);

  const widerLimit = result && nextWalkLimit(walkLimit, result.picks.filter((pick) => pick.total <= budgetCents).length);
  const messages = {
    nearby: `Showing picks within a ${walkLimit}-minute walk.`,
    wider: "Showing open picks within your walking limit.",
    "ask-over-budget": `No other open picks fit your budget within a ${walkLimit}-minute walk.`,
    "over-budget": `Showing the lowest-priced open picks above your budget within a ${walkLimit}-minute walk.`,
    "nothing-open": `No spots are confirmed open within a ${walkLimit}-minute walk right now.`,
    exhausted: `You’ve skipped all the open picks within a ${walkLimit}-minute walk.`,
  };
  const empty = Boolean(result && !top && unknownHoursPicks.length === 0);
  const canBroadenDiet = empty && diet !== "Anything";
  const cravingLabel = craving === "Dessert/Drink" ? "dessert and drinks" : craving.toLowerCase();
  const matching = `${cravingLabel} options${canBroadenDiet ? ` with Diet set to ${diet}` : ""}`;
  const emptyReason = result?.kind === "ask-over-budget"
    ? `No open ${matching} fit your budget within a ${walkLimit}-minute walk.`
    : result?.kind === "exhausted"
      ? `You’ve skipped all the open ${matching} within a ${walkLimit}-minute walk.`
      : `No ${matching} are available within a ${walkLimit}-minute walk right now.`;
  const message = empty ? emptyReason : result ? messages[result.kind] : "Checking listed hours…";

  function skipTop() {
    if (!top) return;
    logTap("reroll", top, 1);
    dispatch({ type: "reject", id: top.id, preferences });
  }

  const walkingControls = (
          <fieldset>
            <legend>Maximum walk</legend>
            <div className="options">
              {walkOptions.map((limit) => <button type="button" key={limit} aria-pressed={filterValues.walkLimit === limit}
                onClick={() => setFilter({ walkLimit: limit })}>{limit} min</button>)}
            </div>
          </fieldset>
  );
  const advancedControls: ReactNode = (
    <>
          <fieldset>
            <legend>Rank results by</legend>
            <div className="options">
              <button type="button" aria-pressed={filterValues.order === "best-fit"} onClick={() => setRanking("best-fit")}>Best fit for my budget</button>
              <button type="button" aria-pressed={filterValues.order === "cheapest"} onClick={() => setRanking("cheapest")}>Cheapest first</button>
              <button type="button" aria-pressed={filterValues.order === "most-protein"} onClick={() => setRanking("most-protein")}>Most protein</button>
              <button type="button" aria-pressed={filterValues.order === "protein-per-dollar"} onClick={() => setRanking("protein-per-dollar")}>Most protein per dollar</button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Craving</legend>
            <div className="options">
              {cravings.map((item) => <button type="button" key={item} aria-pressed={item === filterValues.craving}
                onClick={() => setFilter({ craving: item })}>
                {item === "Dessert/Drink" ? "Dessert and drinks" : item}
              </button>)}
            </div>
          </fieldset>
          <fieldset>
            <legend>Diet</legend>
            <div className="options">
              {diets.map((item) => <button type="button" key={item} aria-pressed={item === filterValues.diet}
                onClick={() => setFilter({ diet: item })}>{item}</button>)}
            </div>
          </fieldset>
          <fieldset>
            <legend>Preference</legend>
            <div className="options">
              {moods.map((item) => <button type="button" key={item} aria-pressed={item === filterValues.mood} onClick={() => setFilter({ mood: item })}>{item === "Anything" ? "No preference" : item}</button>)}
            </div>
          </fieldset>
    </>
  );
  const allMatches = (
    <ol>
      {matches.map((spot) => {
        const mealName = mealFor(spot);
        return (
          <li key={spot.id}>
            <DibsArt small meal={mealName} craving={spot.selectedMeal?.craving} cuisine={spot.cuisine} />
            <div className="dibs-match-details">
              <div className="dibs-match-names">
                <strong>{splitDisplayName(spot.name).title}</strong>
                <span>{splitDisplayName(mealName).title}</span>
              </div>
              <div className="dibs-match-chips">
                <span className="dibs-match-walk">~{spot.walkMinutes} min walk</span>
                {spot.usesDeliveryAppPrice && <button className="dibs-delivery-button" type="button"
                  aria-label="Delivery price, how prices work" onClick={showPriceGuide}>
                  <span><InfoIcon /> Delivery price</span>
                </button>}
              </div>
            </div>
            <span className="dibs-match-amount">
              <strong>{money.format(spot.total / 100)}</strong>
              {spot.usesPerPersonPrice && <small>per person</small>}
            </span>
          </li>
        );
      })}
    </ol>
  );

  const dibsMatches = matches.length > 0 && (
    <DibsSheet id="dibs-results" title="All matches" triggerClass="dibs-all" trigger="See all matches"
      onOpen={() => setShowAll(true)} onClose={() => setShowAll(false)}>{allMatches}</DibsSheet>
  );

  return (
    <main className="design design-d">
      <header className="masthead">
        <span>Dibs</span>
        <DibsSheet id="dibs-prices" title="How prices work" trigger={<InfoIcon />}
          triggerClass="dibs-info-button" triggerLabel="How prices work"><p>{priceHelp}</p></DibsSheet>
      </header>
      <div className="intro">
        <h1>Call dibs on dinner.</h1>
      </div>
      <div className="columns">
        <section className="filters" aria-label="Meal preferences">
          <label className="sr-only" htmlFor="campus">Starting point</label>
          <div className="options origin-options">
            <select id="campus" value={campus} onChange={(event) => {
              clearLocation();
              dispatch({ type: "preference", change: { campus: event.target.value as Campus } });
            }}>
              {Object.keys(campuses).map((id) => <option key={id} value={id}>{id === "uw" ? "UW" : "Laurier"}</option>)}
            </select>
            {distances || locating
              ? <button onClick={clearLocation}>{locating ? "Cancel" : "Clear location"}</button>
              : <button onClick={useMyLocation}>
                <svg className="design-icon" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
                  <circle cx="10" cy="10" r="5.5" /><circle cx="10" cy="10" r="1.3" />
                  <path d="M10 1.5v3m0 11v3M1.5 10h3m11 0h3" />
                </svg>
                Use my location
              </button>}
          </div>
          <p role="status">{locating ? "Finding your location…" : distances ? "Using your location" : locationMessage}</p>
          <fieldset>
            <legend>{custom ? `Custom budget · ${money.format(budget)}` : "Meal budget"}</legend>
            <div className="options">
              {budgetOptions.map((amount) => <button key={amount} aria-pressed={!custom && amount === budget} onClick={() => choosePreset(amount)}>${amount}</button>)}
            </div>
          </fieldset>
            <DibsSheet id="dibs-filters" title="Filters" triggerClass="dibs-filter-button" triggerLabel="Filters" trigger={
              <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M2.5 6h7m4 0h4m-15 8h3m4 0h8" /><circle cx="11.5" cy="6" r="2" /><circle cx="7.5" cy="14" r="2" />
              </svg>} onOpen={() => { setDraft(preferences); setDraftCustom(custom); }}>
              {(close) => <form onSubmit={(event) => {
                event.preventDefault();
                const amount = draftCustom === "" ? lastPreset : Number(draftCustom);
                if (!isValidBudget(amount)) return;
                logRanking(draft.order);
                setCustom(draftCustom);
                dispatch({ type: "preference", change: { ...draft, budget: amount } });
                close();
              }}>
                {advancedControls}
                {walkingControls}
                <label className="dibs-custom" htmlFor="dibs-custom-budget">Custom budget ($)</label>
                <input id="dibs-custom-budget" name="dibsBudget" type="number" inputMode="decimal"
                  min={minBudget} max={maxBudget} step="0.01" placeholder={String(lastPreset)}
                  value={draftCustom} onChange={(event) => setDraftCustom(event.target.value)} />
                <p className="dibs-quiet" aria-live="polite">{draftCustom === ""
                  ? `Preset budget: ${money.format(lastPreset)}`
                  : isValidBudget(Number(draftCustom)) ? `Custom budget: ${money.format(Number(draftCustom))}` : "Enter a valid custom budget."}</p>
                <footer><button className="dibs-primary" type="submit">Apply</button></footer>
              </form>}
            </DibsSheet>
        </section>
        <section aria-label="Meal picks">
          <p className="sr-only" role="status">
            {top ? `Top pick: ${splitDisplayName(top.name).title}. ${alternates.length} alternatives shown. ${message}` : message}
          </p>
          {top ? <>
            {message && result?.kind === "over-budget" && <p className="result-note">{message}</p>}
            <Pick spot={top} primary budget={budget} onSkip={skipTop}
              usingLocation={Boolean(distances)} onTap={(type) => logTap(type, top, 1)} />
          </> : !result ? (
            <div className="dibs-skeleton" aria-hidden="true" />
          ) : <div className="pick">
            <p>{message}</p>
            {canBroadenDiet && <button className="result-action" onClick={() => dispatch({ type: "preference", change: { diet: "Anything" } })}>
              Switch Diet to Anything
            </button>}
            {result?.kind === "ask-over-budget" && <button className="result-action" onClick={() => dispatch({ type: "allow-over-budget", preferences })}>
              Show over-budget picks
            </button>}
            {rejectedIds.size > 0 && <button className="result-action" onClick={() => dispatch({ type: "reset" })}>Start over</button>}
          </div>}
          {alternates.length > 0 && <>
            <div className="dibs-more-heading"><h2 className="alternate-title">More dibs</h2>{dibsMatches}</div>
            <div className="alternates">{alternates.map((spot, i) => <Pick key={spot.id} spot={spot} usingLocation={Boolean(distances)} onTap={(type) => logTap(type, spot, i + 2)} />)}</div>
          </>}
          {alternates.length === 0 && dibsMatches}
          {widerLimit && (
            <button className="result-action" onClick={() => dispatch({ type: "preference", change: { walkLimit: widerLimit } })}>
              Too few matches? Widen to {widerLimit} min
            </button>
          )}
          {unknownHoursPicks.length > 0 && (
            <section aria-labelledby="unknown-hours-heading">
              <h2 className="alternate-title" id="unknown-hours-heading">Hours not confirmed, check before you go</h2>
              <div className="alternates">{unknownHoursPicks.map((spot, i) => <Pick key={spot.id} spot={spot} usingLocation={Boolean(distances)} onTap={(type) => logTap(type, spot, matches.length + i + 1)} />)}</div>
            </section>
          )}
          <footer className="dibs-footer">
            <DibsInstall />
            {(top || unknownHoursPicks.length > 0) && <>
              <p>Check with the restaurant for current prices and holiday hours. Walk times are approximate and use straight-line distances adjusted for detours.</p>
              <a href="https://www.openstreetmap.org/copyright">Location data © OpenStreetMap contributors</a>
            </>}
            {pilotLoggingEnabled && <p>Anonymous usage stats. Your location is never stored.</p>}
          </footer>
        </section>
      </div>
    </main>
  );
}
