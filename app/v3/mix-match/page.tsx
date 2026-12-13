import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { MixMatchPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Mix & Match · Zythex Labs" };
export default function Page() { return <Shell><MixMatchPage /></Shell>; }
