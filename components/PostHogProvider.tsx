"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initPostHog, trackPageview } from "@/lib/posthog";

/**
 * Initializes PostHog (when a key is configured) and tracks pageviews across
 * App Router route changes. Renders children untouched.
 */
export default function PostHogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    initPostHog();
  }, []);

  useEffect(() => {
    trackPageview();
  }, [pathname]);

  return <>{children}</>;
}
