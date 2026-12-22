import { checkoutKeyConfigured } from "@/lib/auth";
import { isConfigured } from "@/lib/ghl";
import { CheckForm } from "./check-form";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const configured = isConfigured() && checkoutKeyConfigured();

  return (
    <main>
      <p className="eyebrow">TaxCure360 checkout</p>
      <h1>Pro Member Check</h1>
      <p className="lede">
        This service is running. Checkout pages can ask whether an email belongs
        to a Pro Member and receive a coupon code when it does.
      </p>

      <section className="card">
        <div className="status-row">
          <div>
            <strong>Service status</strong>
            <p className="hint">JSON API at <code>/api/check-pro-member</code></p>
          </div>
          <span className={configured ? "pill ok" : "pill warn"}>
            {configured ? "Ready" : "Waiting for secrets"}
          </span>
        </div>
      </section>

      <section className="card">
        <h2>Quick test</h2>
        <p className="hint">
          Enter an email and the checkout key to call{" "}
          <code>POST /api/check-pro-member</code>. The response never includes
          contact details.
        </p>
        <CheckForm />
      </section>

      <section className="card">
        <p className="meta">
          Callers must POST <code>{`{ "email": "..." }`}</code> with{" "}
          <code>x-checkout-key</code> or <code>Authorization: Bearer</code>.
          Browser calls are limited to the TaxCure360 checkout origins.
        </p>
      </section>
    </main>
  );
}
