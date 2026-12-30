"use client";

import { useSyncExternalStore } from "react";
import { findItem, MAX_QUANTITY } from "./menu";

/** Cart kept in localStorage and shared between tabs: { [item id]: quantity }. */
type Cart = Record<string, number>;
const KEY = "cart";
const EMPTY: Cart = {};
const listeners = new Set<() => void>();
let cache: { raw: string | null; cart: Cart } = { raw: null, cart: EMPTY };

function read(): Cart {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.cart; // Storage is blocked: the cart only lives in memory.
  }
  if (raw === cache.raw) return cache.cart;
  let cart = EMPTY;
  try {
    const data: unknown = JSON.parse(raw ?? "{}");
    if (data && typeof data === "object") {
      cart = Object.fromEntries(Object.entries(data).filter(([id, n]) => findItem(id) && Number.isInteger(n) && n > 0 && n <= MAX_QUANTITY));
    }
  } catch {
    // Unreadable content is treated as an empty cart.
  }
  cache = { raw, cart };
  return cart;
}

function write(cart: Cart) {
  const raw = JSON.stringify(cart);
  try {
    localStorage.setItem(KEY, raw);
    cache = { raw, cart };
  } catch {
    cache = { ...cache, cart };
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const countOf = (cart: Cart) => Object.values(cart).reduce((a, b) => a + b, 0);
export const clearCart = () => write({});

export function addToCart(id: string, change = 1) {
  const cart = { ...read() };
  const quantity = Math.min(MAX_QUANTITY, (cart[id] ?? 0) + change);
  if (quantity > 0) cart[id] = quantity;
  else delete cart[id];
  write(cart);
}
