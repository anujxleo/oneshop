export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__copy">
        <span className="hero__eyebrow">Amazon-inspired premium storefront</span>
        <h1>Shop flagship phones with a cleaner, faster, more trusted experience.</h1>
        <p>
          OneShop now uses a focused retail layout with premium spacing, stronger typography,
          better card design, and responsive browsing built for both desktop and mobile shoppers.
        </p>
        <div className="hero__actions">
          <a className="hero__button hero__button--primary" href="#catalog">
            Browse products
          </a>
          <a className="hero__button hero__button--secondary" href="#highlights">
            View highlights
          </a>
        </div>
      </div>

      <div className="hero__panel">
        <div className="hero__stat">
          <strong>12+</strong>
          <span>Carefully presented products</span>
        </div>
        <div className="hero__stat">
          <strong>4.6</strong>
          <span>Average customer rating</span>
        </div>
        <div className="hero__stat">
          <strong>24h</strong>
          <span>Fast support and easy checkout</span>
        </div>
      </div>
    </section>
  );
}
