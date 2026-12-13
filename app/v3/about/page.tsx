import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { AboutPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "About · Zythex Labs" };
export default function Page() { return <Shell><AboutPage /></Shell>; }
