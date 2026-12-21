"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";
import { allowsRumMeasurement } from "@/lib/datadog-rum-config";

type PrivacyNavigator = Navigator & { globalPrivacyControl?: boolean };

// Public site token for arcanea.ai. It ships in the page, it is not a secret.
const BEACON_DATA = '{"token": "ef898feccda84bc6a17efd0d6a18d377"}';

function subscribeToPrivacySignal() {
  return () => undefined;
}

/**
 * Cloudflare Web Analytics. Renders nothing when DNT or GPC is active, the same
 * gate as DatadogRum. The layout renders it on production builds only.
 */
export function CloudflareWebAnalytics() {
  const canLoad = useSyncExternalStore(
    subscribeToPrivacySignal,
    () => {
      const privacyNavigator = navigator as PrivacyNavigator;
      return allowsRumMeasurement(
        privacyNavigator.doNotTrack,
        Boolean(privacyNavigator.globalPrivacyControl),
      );
    },
    () => false,
  );

  if (!canLoad) return null;

  return (
    <Script
      id="cloudflare-web-analytics"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
      data-cf-beacon={BEACON_DATA}
    />
  );
}
