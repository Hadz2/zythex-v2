import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { Orders } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Order history · Zythex Labs" };
export default function Page() { return <Shell><Orders /></Shell>; }
