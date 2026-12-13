import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { SearchPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Search · Zythex Labs" };
export default function Page() { return <Shell><SearchPage /></Shell>; }
