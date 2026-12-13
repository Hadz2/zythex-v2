import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { LaunchCasePage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Launch Case · Zythex Labs" };
export default function Page() { return <Shell floatingCase={false}><LaunchCasePage /></Shell>; }
