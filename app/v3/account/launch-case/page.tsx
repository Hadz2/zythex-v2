import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { CaseRewards } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Launch Case rewards · Zythex Labs" };
export default function Page() { return <Shell><CaseRewards /></Shell>; }
