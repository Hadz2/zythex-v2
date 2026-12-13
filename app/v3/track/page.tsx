import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { TrackPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Order tracking · Zythex Labs" };
export default function Page() { return <Shell><TrackPage /></Shell>; }
