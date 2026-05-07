import RatingStars from "./RatingStars";

export default function ProductCard({ product, onAddToCart }) {
  return (
    <article className="product-card">
      <div className="product-card__media">
        <span className="product-card__tag">{product.tag}</span>
        <img className="product-card__image" src={product.image} alt={product.title} />
      </div>

      <div className="product-card__body">
        <span className="product-card__brand">{product.brand}</span>
        <h3 className="product-card__title">{product.title}</h3>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__meta">
          <p className="product-card__price">{product.price}</p>
          <RatingStars rating={product.rating} />
        </div>
        <button className="product-card__button" onClick={() => onAddToCart(product)} type="button">
          Add to cart
        </button>
      </div>
    </article>
  );
}
