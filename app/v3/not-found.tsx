import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { NotFoundBody } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Page not found · Zythex Labs" };
export default function NotFound() { return <Shell><NotFoundBody /></Shell>; }
