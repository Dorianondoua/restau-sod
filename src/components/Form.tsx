"use client";

import { type ReactNode, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/app/actions";

type FieldProps = {
  name: string;
  label: string;
  state: FormState;
  type?: string;
  autoComplete?: string;
  optional?: boolean;
  area?: boolean;
  options?: string[];
  max?: number;
};

export function Field({ name, label, state, type = "text", autoComplete, optional, area, options, max }: FieldProps) {
  const error = state.errors?.[name];
  const value = state.values?.[name] ?? "";
  const shared = {
    id: name,
    name,
    required: !optional,
    autoComplete,
    defaultValue: value,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${name}-error` : undefined,
  };
  let control = <input type={type} maxLength={max} {...shared} />;
  if (area) control = <textarea rows={4} maxLength={max} {...shared} />;
  if (options) {
    control = (
      // The key restores the choice, because React resets the form after each submission.
      <select key={value} {...shared}>
        <option value="" disabled>Choose</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    );
  }
  return (
    <div className={`field${area ? " is-wide" : ""}`}>
      <label htmlFor={name}>{label}{optional && <small> (optional)</small>}</label>
      {control}
      {error && <p className="field-error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}

type FormProps = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  doneTitle: string;
  onDone?: () => void;
  children: (state: FormState) => ReactNode;
};

export function ActionForm({ action, submit, doneTitle, onDone, children }: FormProps) {
  const [state, run, pending] = useActionState(action, { status: "idle" });
  const result = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "done") {
      onDone?.();
      result.current?.focus();
    }
    if (state.status === "error") form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    // Runs only when a new answer arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state.status === "done") {
    return (
      <div className="glass form-done" ref={result} tabIndex={-1} role="status">
        <h2>{doneTitle}</h2>
        <p>{state.message}</p>
        {state.demo && <p className="form-demo">Demo mode: nothing was sent. Set WEBHOOK_URL on the server to receive it.</p>}
      </div>
    );
  }
  return (
    <form className="glass form" action={run} ref={form}>
      {children(state)}
      <input className="form-trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="form-end">
        <button className="button" disabled={pending}>{pending ? "Sending" : submit}</button>
        <p role="alert">{state.status === "error" && state.message}</p>
      </div>
    </form>
  );
}
