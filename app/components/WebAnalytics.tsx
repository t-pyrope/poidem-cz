"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";

function publicPath(path: string) {
  if (
    ["/", "/today", "/tomorrow", "/weekend", "/privacy", "/terms"].includes(
      path,
    )
  ) {
    return path;
  }
  if (/^\/events\/[^/]+\/?$/.test(path)) return "/events/[slug]";
  if (/^\/(cz\/brno|sk\/bratislava|pl\/warsaw)(\/[^/]+)?\/?$/.test(path)) {
    const parts = path.split("/");
    return `/${parts[1]}/${parts[2]}${parts[3] ? "/[section]" : ""}`;
  }
  return null;
}

function beforeSend(event: BeforeSendEvent) {
  if (event.type !== "pageview") return null;
  const url = new URL(event.url);
  const path = publicPath(url.pathname);
  if (!path) return null;
  url.pathname = path;
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

export function WebAnalytics() {
  const pathname = usePathname();
  if (!publicPath(pathname)) return null;
  return <Analytics beforeSend={beforeSend} />;
}
