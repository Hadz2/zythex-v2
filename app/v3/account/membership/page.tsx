import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { MembershipStatus } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Membership · Zythex Labs" };
export default function Page() { return <Shell><MembershipStatus /></Shell>; }
