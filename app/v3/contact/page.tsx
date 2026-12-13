import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { ContactPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Contact · Zythex Labs" };
export default function Page() { return <Shell><ContactPage /></Shell>; }
