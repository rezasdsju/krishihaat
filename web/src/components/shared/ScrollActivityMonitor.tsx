"use client";

import { useEffect } from "react";
import { observeScrollActivity } from "@/lib/scroll-activity";

export default function ScrollActivityMonitor() {
  useEffect(() => observeScrollActivity(), []);

  return null;
}
