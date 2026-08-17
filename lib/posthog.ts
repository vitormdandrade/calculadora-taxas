/**
 * Env-gated PostHog analytics helper (client-side only).
 *
 * PostHog is only initialized when NEXT_PUBLIC_POSTHOG_KEY is set. The
 * posthog-js chunk is loaded dynamically, so with no key configured it is
 * never downloaded by the browser — zero cost by default.
 */
import type { PostHog } from "posthog-js";

let _posthog: PostHog | null | undefined;
let _loading: Promise<PostHog | null> | null = null;

function loadPostHog(): Promise<PostHog | null> {
  if (_posthog !== undefined) return Promise.resolve(_posthog);
  if (_loading) return _loading;

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) {
    _posthog = null;
    return Promise.resolve(null);
  }

  _loading = (async () => {
    try {
      const { default: posthog } = await import("posthog-js");
      posthog.init(key, {
        api_host: "https://us.i.posthog.com",
        capture_pageview: false, // pageviews tracked manually (App Router)
        autocapture: false,
      });
      _posthog = posthog;
      return posthog;
    } catch (err) {
      console.warn("[posthog] init failed", err);
      _posthog = null;
      return null;
    }
  })();

  return _loading;
}

/** Kicks off PostHog initialization (no-op without a key). */
export function initPostHog(): void {
  void loadPostHog();
}

/** Fired when a customer starts a checkout (redirect or embedded). */
export function trackCheckoutStart(
  product: string,
  method: "redirect" | "embedded"
): void {
  void loadPostHog().then((ph) =>
    ph?.capture("checkout_start", { product, method })
  );
}

/** Fired when Stripe confirms the payment succeeded client-side. */
export function trackCheckoutSuccess(product: string, method: string): void {
  void loadPostHog().then((ph) =>
    ph?.capture("checkout_payment_success", { product, method })
  );
}

export function trackPageview(): void {
  void loadPostHog().then((ph) => ph?.capture("$pageview"));
}
