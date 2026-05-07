export default function CartPage({ cartItems, onIncrement, onDecrement, subtotal }) {
  return (
    <main className="page page--wide">
      <section className="cart-layout">
        <div className="content-panel">
          <span className="section-heading__eyebrow">Your cart</span>
          <h1>Review your selected products</h1>

          {cartItems.length === 0 ? (
            <p className="cart-empty">
              Your cart is empty right now. Add a few products from the homepage to preview the
              shopping flow.
            </p>
          ) : (
            <div className="cart-list">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <img className="cart-item__image" src={item.image} alt={item.title} />
                  <div className="cart-item__details">
                    <h2>{item.title}</h2>
                    <p>{item.price}</p>
                  </div>
                  <div className="cart-item__actions">
                    <button onClick={() => onDecrement(item.id)} type="button">
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => onIncrement(item.id)} type="button">
                      +
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="summary-card">
          <span className="section-heading__eyebrow">Order summary</span>
          <h2>Subtotal</h2>
          <p className="summary-card__price">Rs. {subtotal.toLocaleString("en-IN")}</p>
          <button className="product-card__button" type="button">
            Proceed to checkout
          </button>
        </aside>
      </section>
    </main>
  );
}
