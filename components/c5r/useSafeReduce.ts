"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/** Reduced-motion preference that reads false on the server and the first client render, so markup that
 *  branches on it hydrates cleanly and then switches once mounted. */
export function useSafeReduce() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && !!reduce;
}
