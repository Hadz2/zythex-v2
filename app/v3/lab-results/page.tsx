import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { ReportLibrary } from "@/components/v3/LabResults";
export const metadata: Metadata = { title: "Lab results · Zythex Labs" };
export default function Page() {
  return (
    <Shell>
      <ReportLibrary />
    </Shell>
  );
}
