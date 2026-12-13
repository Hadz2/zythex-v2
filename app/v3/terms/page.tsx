import type { Metadata } from "next";
import { DOCS, Legal } from "@/components/v3/Legal";
export const metadata: Metadata = { title: `${DOCS.terms.title} · Zythex Labs (draft)` };
export default function Page() { return <Legal doc={DOCS.terms} />; }
