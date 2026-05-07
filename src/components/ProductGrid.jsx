import ProductCard from "./ProductCard";

export default function ProductGrid({ products, onAddToCart }) {
  return (
    <section className="catalog" id="catalog">
      <div className="section-heading">
        <div>
          <span className="section-heading__eyebrow">Featured collection</span>
          <h2>Mobile deals designed for confident shopping</h2>
        </div>
        <p>
          Compare top devices with cleaner cards, better spacing, and quick add-to-cart actions.
        </p>
      </div>

      <div className="catalog__grid">
        {products.map((product) => (
          <ProductCard key={product.id} onAddToCart={onAddToCart} product={product} />
        ))}
      </div>
    </section>
  );
}
