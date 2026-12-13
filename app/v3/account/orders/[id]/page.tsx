import type { Metadata } from "next";
import { Shell } from "@/components/v3/Final";
import { OrderDetail } from "@/components/v3/Account";
export const metadata: Metadata = { title: "Order · Zythex Labs" };
export function generateStaticParams() { return ["ZX-10428", "ZX-10391", "ZX-10466"].map((id) => ({ id })); }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Shell><OrderDetail id={decodeURIComponent(id)} /></Shell>;
}
