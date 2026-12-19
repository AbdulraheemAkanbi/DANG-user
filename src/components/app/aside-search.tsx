"use client";

import * as React from "react";

import { FeedSearchNav } from "@/components/feed/feed-search-nav";

export const AsideSearch = React.memo(function AsideSearch() {
  return <FeedSearchNav variant="aside" />;
});