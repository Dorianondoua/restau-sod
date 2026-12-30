"use server";

import { DAYS, findItem, MAX_QUANTITY, money, SLOTS } from "@/lib/menu";

export type FormState = {
  status: "idle" | "error" | "done";
  /** True when WEBHOOK_URL is not set: the form works, but nothing leaves the server. */
  demo?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const LIMITS: Record<string, number> = { name: 80, email: 120, phone: 30, address: 200, note: 500, message: 2000 };

function parse(form: FormData, fields: string[], optional: string[] = []) {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const value = String(form.get(field) ?? "").trim();
    const limit = LIMITS[field] ?? 100;
    values[field] = value.slice(0, limit);
    if (!value && !optional.includes(field)) errors[field] = "Please fill in this field.";
    else if (value.length > limit) errors[field] = `Please keep this under ${limit} characters.`;
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = "Please enter a valid email, such as name@example.com.";
  if (values.phone && !/^[+\d][\d\s().-]{6,}$/.test(values.phone)) errors.phone = "Please enter a valid phone number.";
  return { values, errors };
}

/** Sends the text to WEBHOOK_URL. The body suits Discord ("content") and Slack ("text") webhooks. */
async function deliver(text: string): Promise<"sent" | "demo" | "failed"> {
  const url = process.env.WEBHOOK_URL;
  if (!url) return "demo";
  try {
    const body = JSON.stringify({ content: text.slice(0, 1900), text, allowed_mentions: { parse: [] } });
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body, signal: AbortSignal.timeout(8000) });
    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

async function finish(text: string, values: Record<string, string>, message: string): Promise<FormState> {
  const result = await deliver(text);
  if (result === "failed") return { status: "error", values, message: "We could not send this right now. Please try again in a moment." };
  return { status: "done", demo: result === "demo", message };
}

const FIX = "Some details need your attention.";
/** Hidden field that people never see, but bots fill in. */
const isBot = (form: FormData) => Boolean(form.get("website"));

export async function sendContact(_: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = parse(form, ["name", "email", "message"]);
  if (Object.keys(errors).length) return { status: "error", errors, values, message: FIX };
  if (isBot(form)) return { status: "done", message: "Thank you." };
  return finish(`New message from ${values.name} (${values.email})\n${values.message}`, values, `Thank you, ${values.name}. We will reply to ${values.email}.`);
}

export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = parse(form, ["name", "email", "phone", "address", "day", "slot", "note"], ["note"]);
  if (values.day && !DAYS.includes(values.day)) errors.day = "Please pick a day.";
  if (values.slot && !SLOTS.includes(values.slot)) errors.slot = "Please pick a time.";
  if (Object.keys(errors).length) return { status: "error", errors, values, message: FIX };

  // Names and prices always come from the server's own menu, never from the browser.
  let cart: unknown = null;
  try {
    cart = JSON.parse(String(form.get("cart")));
  } catch {
    // Handled below as an empty cart.
  }
  const lines = Object.entries(cart && typeof cart === "object" ? cart : {})
    .slice(0, 50)
    .flatMap(([id, quantity]) => {
      const item = findItem(id);
      return item && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY ? [{ item, quantity: quantity as number }] : [];
    });
  if (!lines.length) return { status: "error", values, message: "Your cart is empty." };
  if (isBot(form)) return { status: "done", message: "Thank you." };

  const total = money(lines.reduce((n, l) => n + l.item.price * l.quantity, 0));
  const text = [
    `New order, ${total}, ${values.day} ${values.slot}`,
    ...lines.map((l) => `${l.quantity} x ${l.item.name} (${l.item.detail})`),
    `${values.name}, ${values.phone}, ${values.email}`,
    values.address,
    values.note && `Note: ${values.note}`,
  ]
    .filter(Boolean)
    .join("\n");
  return finish(text, values, `Your order of ${total} is planned for ${values.day}, ${values.slot}.`);
}
