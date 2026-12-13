import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { ReturnsPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Returns & refunds · Zythex Labs" };
export default function Page() { return <Shell><ReturnsPage /></Shell>; }
