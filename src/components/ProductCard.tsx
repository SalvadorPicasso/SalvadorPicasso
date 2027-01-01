"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { formatIDR } from "@/lib/format";
import { JerseySize, Product } from "@/types/yolk";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useYolkStore();
  const [hovered, setHovered] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent, size: JerseySize) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      key: `${product.id}-${size}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      size,
      quantity: 1,
      unitPrice: product.price,
      image: product.images.front,
      fabric: product.fabric,
    });
  };

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2F2EF]">
        <img
          src={hovered ? product.images.back : product.images.front}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Top badge */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          {product.badge && (
            <span
              className={`rounded-editorial px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
                product.badge === "Best Seller" || product.badge === "Limited"
                  ? "bg-yolk text-white"
                  : "bg-ink text-white"
              }`}
            >
              {product.badge}
            </span>
          )}
        </div>

        {/* Quick add size bar on hover */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-surface/95 p-3 backdrop-blur-sm transition-transform duration-300 group-hover:translate-y-0">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate">
            <span>Tambah Cepat</span>
            <Plus className="h-3 w-3" />
          </div>
          <div className="grid grid-cols-5 gap-1">
            {product.sizes.slice(0, 5).map((size) => (
              <button
                key={size}
                type="button"
                onClick={(e) => handleQuickAdd(e, size)}
                className="rounded-editorial border border-mist bg-white py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-widest text-slate">
            {product.category}
          </span>
          <div className="flex items-center gap-1">
            {product.colors.map((hex) => (
              <span
                key={hex}
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <h3 className="font-display text-base font-semibold tracking-tight text-ink group-hover:underline">
          {product.name}
        </h3>
        <p className="line-clamp-1 text-xs text-slate">{product.subtitle}</p>

        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-bold tabular-nums text-ink">
            {formatIDR(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs tabular-nums text-slate line-through">
              {formatIDR(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
