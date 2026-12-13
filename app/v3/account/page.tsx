import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { AccountAuth } from "@/components/v3/Account";
export const metadata: Metadata = { title: "My account · Zythex Labs" };
export default function Page() { return <Shell><AccountAuth /></Shell>; }
