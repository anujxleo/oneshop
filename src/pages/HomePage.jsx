import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Hero from "../components/Hero";
import Highlights from "../components/Highlights";
import ProductGrid from "../components/ProductGrid";
import { brandHighlights } from "../data/products";

export default function HomePage({ products, onAddToCart }) {
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search")?.trim().toLowerCase() ?? "";

  const filteredProducts = useMemo(() => {
    // Search stays data-driven so the navbar can filter the catalog from any route.
    if (!searchTerm) {
      return products;
    }

    return products.filter((product) =>
      [product.brand, product.title, product.description, product.tag]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm)
    );
  }, [products, searchTerm]);

  return (
    <main className="page">
      <Hero />
      <Highlights items={brandHighlights} />
      <ProductGrid products={filteredProducts} onAddToCart={onAddToCart} />
    </main>
  );
}
