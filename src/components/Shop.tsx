"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useState } from "react";
import { placeOrder, sendContact } from "@/app/actions";
import { addToCart, clearCart, countOf, useCart } from "@/lib/cart";
import { BOWL, bowlId, bowlTotals, CATEGORIES, DAYS, DISHES, findItem, MAX_QUANTITY, money, SLOTS } from "@/lib/menu";
import { ActionForm, Field } from "./Form";
import { Cta } from "./ui";

function Quantity({ id, name }: { id: string; name: string }) {
  const quantity = useCart()[id] ?? 0;
  if (!quantity) return <button className="button is-small" onClick={() => addToCart(id)} aria-label={`Add ${name}`}>Add</button>;
  return (
    <div className="quantity">
      <button onClick={() => addToCart(id, -1)} aria-label={`Remove one ${name}`}>−</button>
      <span aria-live="polite">{quantity}</span>
      <button onClick={() => addToCart(id)} disabled={quantity >= MAX_QUANTITY} aria-label={`Add one ${name}`}>+</button>
    </div>
  );
}

export function CartBar() {
  const cart = useCart();
  const count = countOf(cart);
  const total = Object.entries(cart).reduce((n, [id, q]) => n + (findItem(id)?.price ?? 0) * q, 0);
  return (
    <div className={`cartbar glass${count ? " is-visible" : ""}`} inert={!count}>
      <p>{count} {count === 1 ? "item" : "items"}<strong>{money(total)}</strong></p>
      <Cta href="/checkout" label="Checkout" />
    </div>
  );
}

export function MenuGrid() {
  const [category, setCategory] = useState<string>("All");
  const dishes = DISHES.filter((d) => category === "All" || d.category === category);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter by category">
        {CATEGORIES.map((c) => (
          <button key={c} className="pill" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      <ul className="dishes">
        {dishes.map((d) => (
          <li className="dish glass" key={d.id}>
            <div className={`dish-img${d.img.startsWith("bowl") ? " is-cut" : ""}`}>
              <img src={`/images/${d.img}.webp`} alt="" width={416} height={416} loading="lazy" />
            </div>
            <p className="dish-goal">{d.goal}</p>
            <h2>{d.name}</h2>
            <p className="dish-facts">{d.kcal} kcal, {d.protein} g protein</p>
            <div className="dish-end"><strong>{money(d.price)}</strong><Quantity id={d.id} name={d.name} /></div>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Place of each vegetable in the bowl: left %, top %, size %, rotation. */
const SPOTS = [[31, 31, 34, -14], [69, 33, 32, 22], [34, 69, 32, 38], [68, 68, 34, -28]];

export function BowlBuilder() {
  const [picks, setPicks] = useState<string[][]>([["quinoa"], ["chicken"], ["tomato", "cucumber"], ["chimichurri"]]);
  const [added, setAdded] = useState("");
  const { chosen, kcal, protein, price } = bowlTotals(picks);
  const ready = BOWL.every((step, i) => picks[i].length >= step.min);
  const id = bowlId(picks);
  const imageOf = (step: number, option: string) => BOWL[step].options.find((o) => o.id === option)?.img;

  const toggle = (step: number, option: string) => {
    const { max } = BOWL[step];
    const next = (now: string[]) => {
      if (max === 1) return [option];
      if (now.includes(option)) return now.filter((o) => o !== option);
      return now.length < max ? [...now, option] : now;
    };
    setPicks((all) => all.map((now, i) => (i === step ? next(now) : now)));
  };

  return (
    <div className="builder">
      <div className="builder-steps">
        {BOWL.map((step, i) => (
          <fieldset key={step.key}>
            <legend>{step.title}<small>{step.hint}</small></legend>
            <div className="options">
              {step.options.map((o) => {
                const on = picks[i].includes(o.id);
                const full = !on && step.max > 1 && picks[i].length >= step.max;
                return (
                  <label key={o.id} className="option glass">
                    <input type={step.max === 1 ? "radio" : "checkbox"} name={step.key} checked={on} disabled={full} onChange={() => toggle(i, o.id)} />
                    {o.img && <img src={`/images/${o.img}.webp`} alt="" width={60} height={60} />}
                    <span>{o.name}<small>{o.kcal} kcal</small></span>
                    <b>{money(o.price)}</b>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <aside className="builder-side">
        <div className="plate" aria-hidden="true">
          <img key={picks[0][0]} className="plate-base" src={`/images/${imageOf(0, picks[0][0])}.webp`} alt="" />
          {picks[2].map((v, i) => {
            const [left, top, size, turn] = SPOTS[i];
            return <img key={v} className="plate-slice" src={`/images/${imageOf(2, v)}.webp`} alt="" style={{ left: `${left}%`, top: `${top}%`, width: `${size}%`, rotate: `${turn}deg` }} />;
          })}
        </div>
        <div className="glass builder-sum">
          <h2>Your bowl</h2>
          <p>{chosen.map((o) => o.name).join(", ")}</p>
          <dl>
            <div><dt>Energy</dt><dd>{kcal} kcal</dd></div>
            <div><dt>Protein</dt><dd>{protein} g</dd></div>
            <div><dt>Price</dt><dd>{money(price)}</dd></div>
          </dl>
          <button className="button" disabled={!ready} onClick={() => { addToCart(id); setAdded(id); }}>Add to cart</button>
          <p role="status">{!ready ? "Pick at least one vegetable." : added === id ? "Added to your cart." : ""}</p>
        </div>
      </aside>
    </div>
  );
}

export function Checkout() {
  const cart = useCart();
  const [done, setDone] = useState(false);
  const lines = Object.entries(cart).flatMap(([id, quantity]) => {
    const item = findItem(id);
    return item ? [{ id, quantity, item }] : [];
  });
  const total = lines.reduce((n, l) => n + l.item.price * l.quantity, 0);

  if (!lines.length && !done) {
    return (
      <div className="glass empty">
        <h2>Your cart is empty</h2>
        <p>Pick a few meals, or build your own bowl.</p>
        <div><Cta href="/menu" label="See the menu" /><Cta href="/bowl-builder" label="Build a bowl" clear /></div>
      </div>
    );
  }
  return (
    <div className={`checkout${done ? " is-done" : ""}`}>
      <ActionForm action={placeOrder} submit="Place order" doneTitle="Order received" onDone={() => { setDone(true); clearCart(); }}>
        {(state) => (
          <div className="fields">
            <Field name="name" label="Full name" autoComplete="name" max={80} state={state} />
            <Field name="email" label="Email" type="email" autoComplete="email" max={120} state={state} />
            <Field name="phone" label="Phone" type="tel" autoComplete="tel" max={30} state={state} />
            <Field name="address" label="Delivery address" autoComplete="street-address" max={200} state={state} />
            <Field name="day" label="Day" options={DAYS} state={state} />
            <Field name="slot" label="Time" options={SLOTS} state={state} />
            <Field name="note" label="Allergies or notes" area optional max={500} state={state} />
            <input type="hidden" name="cart" value={JSON.stringify(cart)} />
          </div>
        )}
      </ActionForm>
      {!done && (
        <aside className="glass summary">
          <h2>Your order</h2>
          <ul>
            {lines.map(({ id, item }) => (
              <li key={id}>
                <img src={`/images/${item.img}.webp`} alt="" width={64} height={64} />
                <div><strong>{item.name}</strong><small>{item.detail}</small></div>
                <div className="summary-end"><b>{money(item.price)}</b><Quantity id={id} name={item.name} /></div>
              </li>
            ))}
          </ul>
          <p className="summary-total">Total<strong>{money(total)}</strong></p>
          <p className="summary-note">No payment is taken on this site. <Link href="/menu">Add more meals</Link></p>
        </aside>
      )}
    </div>
  );
}

export function Contact() {
  return (
    <ActionForm action={sendContact} submit="Send message" doneTitle="Message received">
      {(state) => (
        <div className="fields">
          <Field name="name" label="Your name" autoComplete="name" max={80} state={state} />
          <Field name="email" label="Email" type="email" autoComplete="email" max={120} state={state} />
          <Field name="message" label="How can we help?" area max={2000} state={state} />
        </div>
      )}
    </ActionForm>
  );
}
