"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@mui/material";

export function LoadMoreEvents({
  shown,
  total,
}: {
  shown: number;
  total: number;
}) {
  const pathname = usePathname();
  const params = new URLSearchParams(useSearchParams());
  const remaining = Math.min(15, total - shown);
  params.set("limit", String(shown + remaining));

  return (
    <Button
      fullWidth
      component={Link}
      href={`${pathname}?${params}`}
      replace
      scroll={false}
      prefetch={false}
      variant="outlined"
    >
      Показать ещё {remaining}
    </Button>
  );
}
