import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Navbar({ cartCount }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();

    // Keep search in the URL so the catalog state is shareable and route-friendly.
    if (query.trim()) {
      params.set("search", query.trim());
    }

    navigate(`/${params.toString() ? `?${params.toString()}` : ""}`);
    setQuery("");
  };

  const navLinkClassName = ({ isActive }) =>
    `subnav__link ${isActive ? "subnav__link--active" : ""}`;

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link className="brand" to="/">
          <img className="brand__logo" src="/media/Logo.png" alt="OneShop" />
          <div className="brand__text">
            <strong>OneShop</strong>
            <span>Premium mobile store</span>
          </div>
        </Link>

        <form className="search" onSubmit={handleSearch}>
          <input
            aria-label="Search products"
            className="search__input"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for phones, brands, and deals"
            value={query}
          />
          <button className="search__button" type="submit">
            Search
          </button>
        </form>

        <div className="topbar__actions">
          <NavLink className="nav-pill" to="/about">
            <span className="nav-pill__label">Hello, sign in</span>
            <strong>Account</strong>
          </NavLink>
          <NavLink className="nav-pill nav-pill--cart" to="/cart">
            <span className="nav-pill__count">{cartCount}</span>
            <strong>Cart</strong>
          </NavLink>
        </div>
      </div>

      <nav className="subnav" aria-label="Primary">
        <NavLink className={navLinkClassName} to="/">
          Home
        </NavLink>
        <NavLink className={navLinkClassName} to="/about">
          About
        </NavLink>
        <Link
          className={`subnav__link ${location.pathname === "/" ? "" : "subnav__link--muted"}`}
          to="/?search=Apple"
        >
          Apple
        </Link>
        <Link
          className={`subnav__link ${location.pathname === "/" ? "" : "subnav__link--muted"}`}
          to="/?search=Samsung"
        >
          Samsung
        </Link>
        <Link
          className={`subnav__link ${location.pathname === "/" ? "" : "subnav__link--muted"}`}
          to="/?search=Google"
        >
          Google
        </Link>
        <Link
          className={`subnav__link ${location.pathname === "/" ? "" : "subnav__link--muted"}`}
          to="/?search=Vivo"
        >
          Vivo
        </Link>
      </nav>
    </header>
  );
}
