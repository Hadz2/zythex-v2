import type { Metadata } from "next";
import { FaqRoute } from "@/components/v3/Final";
export const metadata: Metadata = { title: "FAQ · Zythex Labs v3 preview" };
export default function Page() { return <FaqRoute />; }
