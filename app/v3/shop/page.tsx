import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { ShopPage } from "@/components/v3/ShopPage";
export const metadata: Metadata = { title: "Shop all compounds · Zythex Labs" };
export default function Page() { return <Shell><ShopPage /></Shell>; }
