"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { showPriceGuide } from "./dibs-display";
import { DibsArt } from "./dibs-art";
import type { Craving } from "./meals";

const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

export const priceHelp = "Prices are estimates per person. They include 13% Ontario HST and exclude tip. We show when the price was checked. Delivery-app prices may be higher than in-store prices.";

export function InfoIcon() {
  return <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
    <circle cx="10" cy="10" r="7.25" /><path d="M10 9v4.5m0-7.25v.5" strokeLinecap="round" />
  </svg>;
}

export function DibsSheet({ id, title, trigger, triggerClass, triggerLabel, onOpen, onClose, children }: {
  id: string;
  title: string;
  trigger: ReactNode;
  triggerClass?: string;
  triggerLabel?: string;
  onOpen?: () => void;
  onClose?: () => void;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const anchor = useRef<HTMLButtonElement>(null);
  const openedFromTrigger = useRef(false);
  const close = () => dialog.current?.close();
  return <>
    <button ref={anchor} className={triggerClass} aria-label={triggerLabel} aria-haspopup="dialog" aria-controls={id} onClick={() => {
      onOpen?.();
      openedFromTrigger.current = true;
      dialog.current?.showModal();
    }}>{trigger}</button>
    <dialog ref={dialog} className="dibs-sheet" id={id} aria-labelledby={id + "-title"} onClose={() => {
      dialog.current?.querySelector("form")?.reset();
      onClose?.();
      if (openedFromTrigger.current) anchor.current?.focus();
      openedFromTrigger.current = false;
    }} onClick={(event) => { if (event.target === dialog.current) close(); }}>
      <div className="dibs-sheet-inner">
        <header><h2 id={id + "-title"}>{title}</h2><button type="button" aria-label="Close" onClick={close}>×</button></header>
        {typeof children === "function" ? children(close) : children}
      </div>
    </dialog>
  </>;
}

function MovingPrice({ cents, budget }: { cents: number; budget: number }) {
  const previousBudget = useRef(budget);
  const shown = useRef(cents);
  const [visual, setVisual] = useState(cents);
  useEffect(() => {
    const from = shown.current;
    const animate = previousBudget.current !== budget && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    previousBudget.current = budget;
    if (!animate || from === cents) {
      shown.current = cents;
      setVisual(cents);
      return;
    }
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / 250);
      shown.current = Math.round(from + (cents - from) * (1 - (1 - progress) ** 3));
      setVisual(shown.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [budget, cents]);

  return <strong className="dibs-amount"><span className="sr-only">{money.format(cents / 100)}</span><span aria-hidden="true">{money.format(visual / 100)}</span></strong>;
}

export function DibsHero({ identity, name, meal, mealNote, originalMeal, address, craving, cuisine, budget, cents, walk, usingLocation, calories, protein, delivery,
  perPerson, date, reportHref, onReport, menuHref, directionsHref, onMenu, onDirections, onSkip, deal }: {
  identity: string; name: string; meal: string; mealNote: string; originalMeal: string; address: string; craving: Craving; cuisine: string; budget: number; cents: number; walk: number;
  usingLocation: boolean; calories?: number; protein?: number; delivery: boolean; perPerson: boolean; date: string | null;
  reportHref: string; onReport: () => void; menuHref?: string | null; directionsHref: string;
  onMenu: () => void; onDirections: () => void; onSkip: () => void; deal?: ReactNode;
}) {
  const art = useRef<HTMLElement>(null);
  const current = useRef<Animation | null>(null);
  const inlineActions = useRef<HTMLDivElement>(null);
  const [showDock, setShowDock] = useState(false);
  const press = useRef<{ id: number; x: number; y: number } | null>(null);


  useEffect(() => () => { current.current?.cancel(); current.current = null; }, [identity, budget]);

  useEffect(() => {
    const actions = inlineActions.current;
    if (!actions || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setShowDock(!entry.isIntersecting));
    observer.observe(actions);
    return () => observer.disconnect();
  }, []);

  function dismiss(direction = -1) {
    if (current.current) return;
    const card = art.current;
    if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onSkip();
      return;
    }
    const transform = getComputedStyle(card).transform;
    const animation = card.animate([{ transform, opacity: 1 }, {
      transform: `translateX(${direction * (card.offsetWidth + 32)}px) rotate(${direction * 5}deg)`, opacity: 0,
    }], { duration: 220, easing: "ease-in", fill: "forwards" });
    current.current = animation;
    animation.onfinish = () => {
      onSkip();
      animation.cancel();
      current.current = null;
    };
  }

  function startSwipe(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || current.current || (event.target as Element).closest("a, button, summary, .dibs-chips")) return;
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveSwipe(event: PointerEvent<HTMLElement>) {
    const start = press.current;
    if (!start || start.id !== event.pointerId || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy)) event.currentTarget.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
  }
  function finishSwipe(event: PointerEvent<HTMLElement>, cancelled = false) {
    const start = press.current;
    press.current = null;
    if (start && !cancelled && start.id === event.pointerId) {
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (Math.abs(dx) >= 65 && Math.abs(dx) > Math.abs(dy) * 1.4) dismiss(Math.sign(dx));
    }
    event.currentTarget.style.transform = "";
  }

  return <>
    <div className="dibs-stage">
      <article ref={art} className="dibs-hero" aria-label="Top pick"
        onPointerDown={startSwipe} onPointerMove={moveSwipe} onPointerUp={finishSwipe}
        onPointerCancel={(event) => finishSwipe(event, true)}>
        <div className="dibs-result-intro" key={identity}>
          <div className="dibs-visual">
            <span className="dibs-top-label">Top pick</span>
            <span className="dibs-open">Open now</span>
            <DibsArt meal={originalMeal} craving={craving} cuisine={cuisine} />
          </div>
          <div className="dibs-card-title">
            <h2>{name}</h2>
            {address && <p className="dibs-quiet">{address}</p>}
            <p className="dibs-meal">{meal}</p>
            {mealNote && <p className="dibs-quiet">{mealNote}</p>}
          </div>
        </div>
        <ul className="dibs-chips" aria-label="Meal details">
          <li aria-label={`Approx. ${walk} minute walk${usingLocation ? " from your location" : ""}`}>~{walk}m walk{usingLocation && <span className="sr-only"> from your location</span>}</li>
          {calories !== undefined && <li>{calories} cal</li>}
          {protein !== undefined && <li>{protein} g protein</li>}
          {delivery && <li className="dibs-delivery">
            <button className="dibs-delivery-button" type="button" onClick={showPriceGuide}><span><InfoIcon /> Delivery price</span></button>
          </li>}
        </ul>
        <div className="dibs-price">
          <MovingPrice cents={cents} budget={budget} />
          <div><span>est. total with tax</span>{perPerson && <span> per person</span>}<small>tip not included</small></div>
        </div>
        <div className="dibs-inline-actions" ref={inlineActions} aria-label="Top pick actions">
          {menuHref && <a className="dibs-primary" href={menuHref} onClick={onMenu} target="_blank" rel="noreferrer">
            <span>Call dibs</span><small>opens menu</small>
          </a>}
          <div>
            <a className={menuHref ? "dibs-secondary" : "dibs-primary"} href={directionsHref} onClick={onDirections} target="_blank" rel="noreferrer">Directions</a>
            <button className="dibs-skip" onClick={() => dismiss()}>Not feeling it</button>
          </div>
        </div>
        {deal}
        <div className="dibs-price-meta">
          <button className="dibs-price-checked" type="button" onClick={showPriceGuide}>
            {date ? <>Price checked <time dateTime={date}>{date}</time></> : "Price check date unavailable"}
          </button>
          <a href={reportHref} onClick={onReport} target="_blank" rel="noreferrer">Report a wrong price</a>
        </div>
      </article>
      <span key={budget} className="dibs-shimmer" aria-hidden="true" />
    </div>
    {showDock && <div className="dibs-action-bar" aria-label="Quick actions for the top pick">
      {menuHref && <a className="dibs-primary" href={menuHref} onClick={onMenu} target="_blank" rel="noreferrer">
        <span>Call dibs</span><small>opens menu</small>
      </a>}
      <a className={menuHref ? "dibs-secondary" : "dibs-primary"} href={directionsHref} onClick={onDirections} target="_blank" rel="noreferrer">Directions</a>
    </div>}
  </>;
}
