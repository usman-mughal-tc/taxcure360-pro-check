import { isConfigured } from "@/lib/ghl";
import { CheckForm } from "./check-form";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const configured = isConfigured();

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
            {configured ? "Ready" : "Waiting for GHL_PIT_TOKEN"}
          </span>
        </div>
      </section>

      <section className="card">
        <h2>Quick test</h2>
        <p className="hint">
          Enter an email to call <code>POST /api/check-pro-member</code>. The
          response never includes contact details.
        </p>
        <CheckForm />
      </section>

      <section className="card">
        <p className="meta">
          Callers may use <code>GET /api/check-pro-member?email=...</code> or
          POST <code>{`{ "email": "..." }`}</code>. CORS is enabled for
          taxcure360.com and GoHighLevel preview pages.
        </p>
      </section>
    </main>
  );
}
