import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOG } from "@/components/v3/config";
import { Shell } from "@/components/v3/Final";
import { ProductPage } from "@/components/v3/ProductPage";

export const dynamicParams = false;
export function generateStaticParams() { return CATALOG.map((c) => ({ id: c.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = CATALOG.find((x) => x.id === id);
  return { title: c ? `${c.name} · Zythex Labs` : "Not found · Zythex Labs" };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!CATALOG.some((c) => c.id === id)) notFound();
  return <Shell floatingCase={false}><ProductPage id={id} /></Shell>;
}
