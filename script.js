import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";
import { productCatalog } from "./products-data.js";

const firebaseConfig = {
  apiKey: "AIzaSyCtvXcLr0h9QMQszsfdettVXE40d20bPDs",
  authDomain: "oneshop-e2790.firebaseapp.com",
  projectId: "oneshop-e2790",
  storageBucket: "oneshop-e2790.firebasestorage.app",
  messagingSenderId: "513123843960",
  appId: "1:513123843960:web:4a88ab84946c635ba8128d",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const state = {
  currentUser: null,
  toastRoot: null,
  cartItems: [],
  cartUnsubscribe: null,
  checkoutOpen: false,
};

const currencySymbol = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };
let exchangeRates = { INR: 1 };

window.db = db;
window.auth = auth;
window.currentUser = null;

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatPrice(amount, currency = "INR") {
  const symbol = currencySymbol[currency] || "₹";
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return `${symbol}${Number(amount).toLocaleString(locale)}`;
}

function parsePrice(value) {
  return parseInt(String(value).replace(/[^0-9]/g, ""), 10) || 0;
}

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem("oneshop:wishlist") || "[]");
  } catch {
    return [];
  }
}

function setWishlist(items) {
  localStorage.setItem("oneshop:wishlist", JSON.stringify(items));
}

function isWishlisted(productId) {
  return getWishlist().some((item) => item.id === productId);
}

function ensureToastRoot() {
  if (state.toastRoot) return state.toastRoot;
  state.toastRoot = document.createElement("div");
  state.toastRoot.className = "toast-stack";
  document.body.appendChild(state.toastRoot);
  return state.toastRoot;
}

function notify(title, message = "", tone = "info") {
  const root = ensureToastRoot();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.dataset.tone = tone;
  toast.innerHTML = `<span class="toast-title">${title}</span>${message ? `<span class="toast-copy">${message}</span>` : ""}`;
  root.appendChild(toast);
  setTimeout(() => {
    toast.remove();
    if (root.childElementCount === 0) {
      root.remove();
      state.toastRoot = null;
    }
  }, 3200);
}

window.notify = notify;

function updateAuthUI() {
  document.querySelectorAll("[data-auth-link]").forEach((link) => {
    link.innerHTML = state.currentUser ? "Logout" : "Login";
  });
}

function setCurrentUser(user) {
  state.currentUser = user;
  window.currentUser = user;
  updateAuthUI();
  subscribeToCart();
}

const loginModal = document.getElementById("loginModal");
const authForm = document.getElementById("authForm");
const isSignupToggle = document.getElementById("isSignupToggle");
const authTitle = document.getElementById("authTitle");
const authSubmitBtn = document.getElementById("authSubmitBtn");
let isSignupMode = false;

window.openLogin = function openLogin() {
  if (state.currentUser) {
    signOut(auth)
      .then(() =>
        notify("Signed out", "You can log back in anytime.", "success"),
      )
      .catch((error) => notify("Sign out failed", error.message, "error"));
    return;
  }
  if (loginModal) loginModal.style.display = "flex";
};

window.closeLogin = function closeLogin() {
  if (loginModal) loginModal.style.display = "none";
};

window.toggleAuthMode = function toggleAuthMode() {
  isSignupMode = !isSignupMode;
  if (!authTitle || !authSubmitBtn || !isSignupToggle) return;
  if (isSignupMode) {
    authTitle.innerText = "Create Account";
    authSubmitBtn.innerText = "Sign Up";
    isSignupToggle.innerHTML = `Already have an account? <a href="#" onclick="toggleAuthMode(); return false;">Login</a>`;
  } else {
    authTitle.innerText = "Welcome Back!";
    authSubmitBtn.innerText = "Login";
    isSignupToggle.innerHTML = `Don't have an account? <a href="#" onclick="toggleAuthMode(); return false;">Sign up</a>`;
  }
};

if (loginModal) {
  window.addEventListener("click", (event) => {
    if (event.target === loginModal) loginModal.style.display = "none";
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      loginModal.style.display = "none";
      closeWishlistPanel();
      closeCheckoutPanel();
      closeMobileMenu();
    }
  });
}

if (authForm) {
  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("username")?.value || "";
    const password = document.getElementById("password")?.value || "";
    try {
      if (isSignupMode) {
        await createUserWithEmailAndPassword(auth, email, password);
        notify("Account created", "Welcome to OneShop.", "success");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        notify("Logged in", "Your cart is synced.", "success");
      }
      window.closeLogin();
    } catch (error) {
      notify(
        isSignupMode ? "Signup failed" : "Login failed",
        error.message,
        "error",
      );
    }
  });
}

function renderNavigation() {
  const nav = document.getElementById("categoryNav");
  const mobileLinks = document.getElementById("mobileMenuLinks");
  if (!nav || !mobileLinks) return;

  const getBrandLabel = (section) => {
    if (section.id === "iphone-section") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512" width="18" height="18" fill="currentColor" style="transform: translateY(-1px);"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.3 48.6-.6 86.8-82.6 102.1-125.2-46.7-17-71.1-55.8-61.2-85.3zM250 82C264.4 64.9 274.6 40 271.7 15.6c-20.7 1.2-47.1 14.4-61.8 31.4-12.8 14.7-24 40-20.2 64.1 23 1.8 45.9-12.3 60.3-29.1z"/></svg>`;
    }
    return section.brand;
  };

  nav.innerHTML = productCatalog
    .map(
      (section) =>
        `<div class="nav-btn"><a href="#${section.id}">${getBrandLabel(section)}</a></div>`,
    )
    .join("");

  mobileLinks.innerHTML = productCatalog
    .map((section) => `<a href="#${section.id}">${getBrandLabel(section)}</a>`)
    .join("");
}

function productTemplate(section, product) {
  const productId = `${section.id}-${slugify(product.name)}`;
  const saved = isWishlisted(productId);
  const basePrice = parsePrice(product.price);
  return `
    <article class="product-card" id="${productId}" data-product-id="${productId}" data-brand="${section.brand}" data-name="${product.name.toLowerCase()}" data-price="${basePrice}">
      <div class="image-placeholder"><img src="${product.image}" alt="${product.alt || product.name}"></div>
      <div class="product-info">
        <div class="product-card-head">
          <h3 class="product-title">${product.name}</h3>
          <span class="price" data-base-inr="${basePrice}">${product.price}</span>
        </div>
        <p>${product.variant}</p>
        <p>${product.specs.replace(/\n/g, "<br>")}</p>
        <div class="rating">⭐⭐⭐⭐☆ <span>(${product.rating || "4.5"})</span></div>
        <div class="product-actions">
          <a class="product-link" href="${product.href}" target="_blank" rel="noreferrer">View Deal</a>
          <button class="wishlist-btn ${saved ? "is-saved" : ""}" type="button" data-wishlist-toggle data-product-id="${productId}">♥</button>
          <button class="add-to-cart-btn" type="button" data-add-to-cart data-product='${JSON.stringify({ ...product, id: productId, brand: section.brand }).replace(/'/g, "&#39;")}' >Buy Now</button>
        </div>
      </div>
    </article>
  `;
}

function renderCatalog() {
  const mount = document.getElementById("catalogMount");
  if (!mount) return;

  renderNavigation();

  mount.innerHTML = productCatalog
    .map(
      (section) => `
        <section class="catalog-section container-ship" id="${section.id}">
          <div class="catalog-section-header">
            <div class="catalog-section-copy">
              <p class="catalog-meta">${section.products.length} picks</p>
              <h2 class="brand-name">${section.brand}</h2>
              <p>Premium picks from ${section.brand}, arranged for faster comparison and cleaner browsing.</p>
            </div>
          </div>
          <div class="product-container">
            ${section.products.map((product) => productTemplate(section, product)).join("")}
          </div>
        </section>
      `,
    )
    .join("");

  bindProductButtons();
  initSearch();
  initCardObservers();
  initSmoothScrolling();
  applyCurrency(document.getElementById("currencyDropdown")?.value || "INR");
}

function bindProductButtons() {
  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", async () => {
      const product = JSON.parse(button.dataset.product.replace(/&#39;/g, "'"));
      if (!state.currentUser) {
        notify(
          "Login required",
          "Please sign in before adding items to your cart.",
          "info",
        );
        window.openLogin();
        return;
      }
      const original = button.textContent;
      button.disabled = true;
      button.textContent = "Adding";
      try {
        await addDoc(collection(db, "carts"), {
          userId: state.currentUser.uid,
          name: product.name,
          price: parsePrice(product.price),
          image: product.image,
          variant: product.variant,
          href: product.href,
          timestamp: new Date(),
        });
        notify("Added to cart", product.name, "success");
      } catch (error) {
        console.error(error);
        notify("Add to cart failed", "Please try again in a moment.", "error");
      } finally {
        button.disabled = false;
        button.textContent = original;
      }
    });
  });

  document.querySelectorAll("[data-wishlist-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      if (!card) return;
      const productId = card.dataset.productId;
      const product = findProductById(productId);
      if (!product) return;
      const wishlist = getWishlist();
      const existing = wishlist.findIndex((item) => item.id === productId);
      if (existing >= 0) {
        wishlist.splice(existing, 1);
        notify("Removed from wishlist", product.name, "info");
      } else {
        wishlist.unshift(product);
        notify("Saved to wishlist", product.name, "success");
      }
      setWishlist(wishlist);
      updateWishlistUI();
    });
  });
}

function findProductById(productId) {
  for (const section of productCatalog) {
    for (const product of section.products) {
      const id = `${section.id}-${slugify(product.name)}`;
      if (id === productId) {
        return { ...product, id, sectionId: section.id, brand: section.brand };
      }
    }
  }
  return null;
}

function updateWishlistUI() {
  const wishlist = getWishlist();
  const badge = document.getElementById("wishlistCountBadge");
  if (badge) badge.textContent = String(wishlist.length);
  document.querySelectorAll("[data-wishlist-toggle]").forEach((button) => {
    button.classList.toggle(
      "is-saved",
      wishlist.some((item) => item.id === button.dataset.productId),
    );
  });
  renderWishlistPanel();
}

function renderWishlistPanel() {
  const container = document.getElementById("wishlistItems");
  if (!container) return;
  const wishlist = getWishlist();
  if (!wishlist.length) {
    container.innerHTML = `<div class="empty-state-card"><p>Your wishlist is empty. Save a few phones and they will appear here.</p></div>`;
    return;
  }
  container.innerHTML = wishlist
    .map(
      (item) => `
      <article class="wishlist-item">
        <img src="${item.image}" alt="${item.alt || item.name}">
        <div>
          <h3>${item.name}</h3>
          <p>${item.variant || item.brand}</p>
          <div class="price">${item.price}</div>
        </div>
        <div class="wishlist-item-actions">
          <a class="product-link" href="${item.href}" target="_blank" rel="noreferrer">View</a>
          <button class="secondary-btn" type="button" data-wishlist-remove="${item.id}">Remove</button>
        </div>
      </article>`,
    )
    .join("");

  container.querySelectorAll("[data-wishlist-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = getWishlist().filter(
        (item) => item.id !== button.dataset.wishlistRemove,
      );
      setWishlist(next);
      updateWishlistUI();
    });
  });
}

function openWishlistPanel() {
  const panel = document.getElementById("wishlistPanel");
  if (panel) panel.classList.add("active");
}

function closeWishlistPanel() {
  const panel = document.getElementById("wishlistPanel");
  if (panel) panel.classList.remove("active");
}

function initWishlistControls() {
  document
    .getElementById("wishlistTrigger")
    ?.addEventListener("click", openWishlistPanel);
  document
    .getElementById("wishlistQuickAction")
    ?.addEventListener("click", openWishlistPanel);
  document
    .getElementById("wishlistCloseBtn")
    ?.addEventListener("click", closeWishlistPanel);
  document
    .getElementById("wishlistPanel")
    ?.addEventListener("click", (event) => {
      if (event.target.id === "wishlistPanel") closeWishlistPanel();
    });
  updateWishlistUI();
}

function initSearch() {
  const searchInput = document.querySelector(".searchbar input");
  const searchResults = document.getElementById("searchResults");
  const products = Array.from(document.querySelectorAll(".product-card"));
  if (!searchInput || !searchResults) return;

  searchInput.addEventListener("input", () => {
    const filter = searchInput.value.toLowerCase().trim();
    searchResults.innerHTML = "";
    if (!filter) {
      searchResults.style.display = "none";
      return;
    }

    const matches = products.filter((product) =>
      product.innerText.toLowerCase().includes(filter),
    );
    if (!matches.length) {
      searchResults.innerHTML = `<div class="no-result">No matching products found</div>`;
    } else {
      matches.slice(0, 8).forEach((product) => {
        const result = document.createElement("div");
        result.textContent =
          product.querySelector("h3")?.innerText.split("₹")[0].trim() ||
          "Product";
        result.addEventListener("click", () => {
          const top =
            product.getBoundingClientRect().top +
            window.scrollY -
            getScrollOffset();
          window.scrollTo({ top, behavior: "smooth" });
          product.classList.add("highlight");
          setTimeout(() => product.classList.remove("highlight"), 1400);
          searchResults.style.display = "none";
        });
        searchResults.appendChild(result);
      });
    }
    searchResults.style.display = "block";
  });

  document.addEventListener("click", (event) => {
    if (!searchResults.contains(event.target) && event.target !== searchInput) {
      searchResults.style.display = "none";
    }
  });
}

function initCardObservers() {
  const cards = document.querySelectorAll(".product-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.setProperty("--rotate-x", `${rotateX}deg`);
      card.style.setProperty("--rotate-y", `${rotateY}deg`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--rotate-x", `0deg`);
      card.style.setProperty("--rotate-y", `0deg`);
    });
  });

  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("show"));
    return;
  }

  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("show", entry.isIntersecting);
        entry.target.classList.toggle("hide", !entry.isIntersecting);
      });
    },
    { threshold: 0.12 },
  );

  cards.forEach((card) => cardObserver.observe(card));
}

function getScrollOffset() {
  const header = document.querySelector("header");
  const navBar = document.querySelector(".navigation-bar");
  return (header?.offsetHeight || 0) + (navBar?.offsetHeight || 0) + 18;
}

function initSmoothScrolling() {
  const links = Array.from(
    document.querySelectorAll(
      ".navigation-bar a[href^='#'], .mobile-menu-links a[href^='#']",
    ),
  );
  const sections = Array.from(
    new Set(
      links
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean),
    ),
  );
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      const top =
        target.getBoundingClientRect().top + window.scrollY - getScrollOffset();
      window.scrollTo({ top, behavior: "smooth" });
      closeMobileMenu();
    });
  });

  if (!("IntersectionObserver" in window) || !sections.length) return;
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      document
        .querySelectorAll(".navigation-bar a[href^='#']")
        .forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${visible.target.id}`,
          );
        });
    },
    { rootMargin: "-30% 0px -45% 0px", threshold: [0.2, 0.5, 0.8] },
  );
  sections.forEach((section) => sectionObserver.observe(section));
}

function applyCurrency(currency) {
  document.querySelectorAll(".price[data-base-inr]").forEach((element) => {
    const base = Number(element.dataset.baseInr || 0);
    const rate = exchangeRates[currency] || 1;
    element.textContent = formatPrice(Math.round(base * rate), currency);
  });
}

function initCurrency() {
  const dropdown = document.getElementById("currencyDropdown");
  if (!dropdown) return;
  dropdown.addEventListener("change", (event) =>
    applyCurrency(event.target.value),
  );

  fetch("https://open.er-api.com/v6/latest/INR")
    .then((response) => response.json())
    .then((data) => {
      if (data?.rates) {
        exchangeRates = data.rates;
        applyCurrency(dropdown.value);
      }
    })
    .catch(() =>
      notify("Currency API offline", "Showing INR pricing for now.", "info"),
    );
}

function openMobileMenu() {
  const overlay = document.getElementById("mobileMenuOverlay");
  if (!overlay) return;
  overlay.classList.add("active");
  const currencySelector = document.querySelector(".currency-selector");
  const mobileContainer = document.getElementById("mobileCurrencyContainer");
  if (window.innerWidth < 768 && currencySelector && mobileContainer) {
    mobileContainer.appendChild(currencySelector);
    currencySelector.style.display = "block";
  }
}

function closeMobileMenu() {
  const overlay = document.getElementById("mobileMenuOverlay");
  if (overlay) overlay.classList.remove("active");
  const currencySelector = document.querySelector(".currency-selector");
  const header = document.querySelector("header");
  const searchbar = document.querySelector(".searchbar");
  if (
    currencySelector &&
    header &&
    searchbar &&
    !header.contains(currencySelector)
  ) {
    header.insertBefore(currencySelector, searchbar);
    currencySelector.style.display =
      window.innerWidth >= 768 ? "block" : "none";
  }
}

window.closeMobileMenu = closeMobileMenu;

function initMobileMenu() {
  document
    .getElementById("hamburgerMenu")
    ?.addEventListener("click", openMobileMenu);
  document
    .getElementById("mobileMenuClose")
    ?.addEventListener("click", closeMobileMenu);
  document
    .getElementById("mobileMenuOverlay")
    ?.addEventListener("click", (event) => {
      if (event.target.id === "mobileMenuOverlay") closeMobileMenu();
    });
}

function updateCartBadges(count) {
  document.querySelectorAll("#cartCountBadge").forEach((badge) => {
    badge.textContent = String(count);
  });
}

function subscribeToCart() {
  state.cartUnsubscribe?.();
  state.cartItems = [];
  updateCartBadges(0);
  if (!state.currentUser) {
    renderCartPage();
    return;
  }

  const cartQuery = query(
    collection(db, "carts"),
    where("userId", "==", state.currentUser.uid),
  );
  state.cartUnsubscribe = onSnapshot(cartQuery, (snapshot) => {
    state.cartItems = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));
    updateCartBadges(state.cartItems.length);
    renderCartPage();
  });
}

function renderCartPage() {
  const cartPage = document.getElementById("cartPage");
  if (!cartPage) return;
  const layout = document.getElementById("cartLayout");
  const loading = document.getElementById("loadingMsg");
  const list = document.getElementById("cartItemsList");
  if (!layout || !loading || !list) return;

  if (!state.currentUser) {
    layout.style.display = "none";
    loading.style.display = "block";
    loading.innerHTML = `<p>You are not logged in yet. <a href="javascript:void(0)" onclick="openLogin()">Login</a> to view your synced cart.</p>`;
    return;
  }

  if (!state.cartItems.length) {
    layout.style.display = "none";
    loading.style.display = "block";
    loading.innerHTML = `<p>Your cart is empty right now. <a href="index.html">Discover products</a> and add a few flagship picks.</p>`;
    return;
  }

  loading.style.display = "none";
  layout.style.display = "grid";

  list.innerHTML = state.cartItems
    .map(
      (item) => `
      <article class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p>${item.variant || "Premium smartphone"}</p>
          <div class="price" data-base-inr="${item.price}">${formatPrice(item.price, document.getElementById("currencyDropdown")?.value || "INR")}</div>
        </div>
        <div class="cart-item-actions">
          <button class="remove-btn" type="button" data-remove-cart="${item.id}">Remove</button>
        </div>
      </article>`,
    )
    .join("");

  const total = state.cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0,
  );
  document.getElementById("itemCount").textContent = String(
    state.cartItems.length,
  );
  document.getElementById("subTotal").textContent = formatPrice(total, "INR");
  document.getElementById("grandTotal").textContent = formatPrice(total, "INR");
  document.getElementById("checkoutItems").textContent = String(
    state.cartItems.length,
  );
  document.getElementById("checkoutTotal").textContent = formatPrice(
    total,
    "INR",
  );

  list.querySelectorAll("[data-remove-cart]").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await deleteDoc(doc(db, "carts", button.dataset.removeCart));
        notify("Removed", "Item removed from cart.", "success");
      } catch (error) {
        console.error(error);
        notify(
          "Remove failed",
          "Please try removing that item again.",
          "error",
        );
      }
    });
  });
}

function openCheckoutPanel() {
  if (!state.currentUser || !state.cartItems.length) {
    notify("Cart needed", "Add items to your cart before checkout.", "info");
    return;
  }
  document.getElementById("checkoutModal")?.classList.add("active");
}

function closeCheckoutPanel() {
  document.getElementById("checkoutModal")?.classList.remove("active");
}

function initCheckoutPanel() {
  document
    .getElementById("openCheckoutBtn")
    ?.addEventListener("click", openCheckoutPanel);
  document
    .getElementById("checkoutCloseBtn")
    ?.addEventListener("click", closeCheckoutPanel);
  document
    .getElementById("checkoutModal")
    ?.addEventListener("click", (event) => {
      if (event.target.id === "checkoutModal") closeCheckoutPanel();
    });
  document
    .getElementById("checkoutForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      notify(
        "Order request received",
        "This premium checkout flow is ready for backend integration next.",
        "success",
      );
      closeCheckoutPanel();
    });
}

onAuthStateChanged(auth, (user) => {
  setCurrentUser(user);
});

window.addEventListener("load", () => {
  setTimeout(
    () => document.getElementById("intro")?.classList.add("hide-intro"),
    2200,
  );
});

renderCatalog();
initWishlistControls();
initCurrency();
initMobileMenu();
initCheckoutPanel();
renderCartPage();
