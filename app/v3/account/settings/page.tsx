import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { Settings } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Settings · Zythex Labs" };
export default function Page() { return <Shell><Settings /></Shell>; }
