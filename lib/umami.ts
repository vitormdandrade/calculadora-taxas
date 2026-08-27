/**
 * Env-gated Umami analytics helper (client-side only).
 *
 * Replaces PostHog. Self-hosted Umami (Vercel + Supabase) is initialized only
 * when NEXT_PUBLIC_UMAMI_URL and NEXT_PUBLIC_UMAMI_WEBSITE_ID are set — with no
 * config, nothing is loaded (zero cost by default).
 */

interface UmamiWindow extends Window {
  umami?: {
    track?: (event: string, data?: Record<string, unknown>) => void;
  };
}

let _injected = false;

function getConfig() {
  return {
    url: process.env.NEXT_PUBLIC_UMAMI_URL,
    websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
  };
}

/**
 * Loads the Umami tracker script (no-op without env config or if already
 * injected). Pageviews are tracked automatically by the script via
 * data-website-id, including SPA route changes.
 */
export function initUmami(): void {
  if (_injected) return;
  const { url, websiteId } = getConfig();
  if (!url || !websiteId) return;

  _injected = true;
  const script = document.createElement("script");
  script.defer = true;
  script.src = `${url}/script.js`;
  script.setAttribute("data-website-id", websiteId);
  document.head.appendChild(script);
}

function track(event: string, data?: Record<string, unknown>): void {
  const umami = (window as UmamiWindow).umami;
  umami?.track?.(event, data);
}

/** Fired when a customer starts a checkout (redirect or embedded). */
export function trackCheckoutStart(
  product: string,
  method: "redirect" | "embedded"
): void {
  track("checkout_start", { product, method });
}

/** Fired when Stripe confirms the payment succeeded client-side. */
export function trackCheckoutSuccess(product: string, method: string): void {
  track("checkout_payment_success", { product, method });
}

/** Kept for API compatibility — Umami tracks pageviews automatically. */
export function trackPageview(): void {}
