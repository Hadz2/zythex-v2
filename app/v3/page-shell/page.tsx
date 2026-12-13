import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { DocSlot } from "@/components/v3/DocSlot";
// WordPress build: the frame (nav, cart, footer, case, particles) for the company, help and policy pages.
export const metadata: Metadata = {}; // WordPress prints the page title, description and robots tags
export default function Page() { return <Shell><DocSlot /></Shell>; }
