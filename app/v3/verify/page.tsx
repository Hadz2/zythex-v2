import type { Metadata } from "next";
import { Suspense } from "react";
import Verify from "@/components/v3/Verify";
export const metadata: Metadata = { title: "Researcher verification · Zythex Labs" };
export default function Page() { return <Suspense><Verify /></Suspense>; }
