"use client";

import { FormEvent, useState } from "react";

export function CheckForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [output, setOutput] = useState("Submit an email to see the JSON response.");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/check-pro-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      setOutput(JSON.stringify({ status: response.status, body: data }, null, 2));
    } catch {
      setOutput(JSON.stringify({ error: "Request failed" }, null, 2));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="email">Email</label>
      <div className="row">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="member@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" disabled={pending}>
          {pending ? "Checking…" : "Check"}
        </button>
      </div>
      <pre aria-live="polite">{output}</pre>
    </form>
  );
}
