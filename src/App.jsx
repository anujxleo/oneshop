import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import CartPage from "./pages/CartPage";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import useCart from "./hooks/useCart";
import { products } from "./data/products";

export default function App() {
  const cart = useCart();

  return (
    <div className="app-shell">
      <Navbar cartCount={cart.cartCount} />
      <Routes>
        <Route
          path="/"
          element={
            <HomePage products={products} onAddToCart={cart.addToCart} />
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/cart"
          element={
            <CartPage
              cartItems={cart.cartItems}
              onIncrement={cart.incrementQty}
              onDecrement={cart.decrementQty}
              subtotal={cart.subtotal}
            />
          }
        />
      </Routes>
    </div>
  );
}
