import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { MembershipPage } from "@/components/v3/Info";
export const metadata: Metadata = { title: "Membership · Zythex Labs" };
export default function Page() { return <Shell><MembershipPage /></Shell>; }
