import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { ShippingPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Shipping & delivery · Zythex Labs" };
export default function Page() { return <Shell><ShippingPage /></Shell>; }
