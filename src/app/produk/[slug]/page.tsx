import React from "react";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { PRODUCTS } from "@/data/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }
  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  return <ProductDetailClient product={product} related={related} />;
}
