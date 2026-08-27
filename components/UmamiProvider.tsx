"use client";

import { useEffect } from "react";
import { initUmami } from "@/lib/umami";

/**
 * Initializes Umami analytics (when env config is present) and renders
 * children untouched. Pageviews are tracked automatically by the tracker.
 */
export default function UmamiProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    initUmami();
  }, []);

  return <>{children}</>;
}
