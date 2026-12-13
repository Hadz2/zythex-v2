import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { Dashboard } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Dashboard · Zythex Labs" };
export default function Page() { return <Shell><Dashboard /></Shell>; }
