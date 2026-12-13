import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { Library } from "@/components/v3/LabResults";
import { PageHeader } from "@/components/v3/PageHeader";
import { I } from "@/components/v3/ui";
export const metadata: Metadata = { title: "Lab results · Zythex Labs" };
export default function Page() {
  return (
    <Shell>
      <PageHeader icon={I.doc} eyebrow="Lab results" title="The report behind every lot" sub="Find your compound or type the lot number printed on your vial label." vials={["ghk-cu", "bpc-157", "zl-r3", "tb-500"]} compact />
      <Library />
    </Shell>
  );
}
