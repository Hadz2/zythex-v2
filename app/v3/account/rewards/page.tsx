import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { Rewards } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Rewards · Zythex Labs" };
export default function Page() { return <Shell><Rewards /></Shell>; }
