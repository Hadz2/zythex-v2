import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { Addresses } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Addresses · Zythex Labs" };
export default function Page() { return <Shell><Addresses /></Shell>; }
