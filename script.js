import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

// ====== FIREBASE CONFIGURATION ======
const firebaseConfig = {
  apiKey: "AIzaSyCtvXcLr0h9QMQszsfdettVXE40d20bPDs",
  authDomain: "oneshop-e2790.firebaseapp.com",
  projectId: "oneshop-e2790",
  storageBucket: "oneshop-e2790.firebasestorage.app",
  messagingSenderId: "513123843960",
  appId: "1:513123843960:web:4a88ab84946c635ba8128d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;

// ====== UI ELEMENTS & EVENTS ======
const loginModal = document.getElementById("loginModal");
const authForm = document.getElementById("authForm");
const accountBtnLink = document.querySelector(".account a");

// Attach to window so HTML inline click handlers work
window.openLogin = function() {
    if (currentUser) {
        // If logged in, click acts as LOGOUT
        signOut(auth).then(() => {
            alert("Signed out successfully!");
        }).catch((error) => {
            alert(error.message);
        });
    } else {
        loginModal.style.display = "flex";
    }
};

window.closeLogin = function() {
    loginModal.style.display = "none";
};

// Close modal when clicking outside
window.addEventListener("click", function(event) {
    if (event.target === loginModal) {
      loginModal.style.display = "none";
    }
});

// ====== AUTHENTICATION STATE OBSERVER ======
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        if (accountBtnLink) accountBtnLink.innerHTML = "Logout";
        if (loginModal) loginModal.style.display = "none";
    } else {
        currentUser = null;
        if (accountBtnLink) accountBtnLink.innerHTML = "Login &#9662";
    }
});

// ====== HANDLE LOGIN / SIGNUP ======
if (authForm) {
    const isSignupToggle = document.getElementById('isSignupToggle');
    const authTitle = document.getElementById('authTitle');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    
    let isSignupMode = false;

    window.toggleAuthMode = function() {
        isSignupMode = !isSignupMode;
        if(isSignupMode) {
            authTitle.innerText = "Create Account";
            authSubmitBtn.innerText = "Sign Up";
            isSignupToggle.innerHTML = `Already have an account? <a href="#" onclick="toggleAuthMode(); return false;">Login</a>`;
        } else {
            authTitle.innerText = "Welcome Back!";
            authSubmitBtn.innerText = "Login";
            isSignupToggle.innerHTML = `Don't have an account? <a href="#" onclick="toggleAuthMode(); return false;">Sign up</a>`;
        }
    }

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (isSignupMode) {
            createUserWithEmailAndPassword(auth, email, password)
                .then((userCredential) => {
                    alert("Account created successfully!");
                })
                .catch((error) => {
                    alert("Error: " + error.message);
                });
        } else {
            signInWithEmailAndPassword(auth, email, password)
                .then((userCredential) => {
                    alert("Logged in successfully!");
                })
                .catch((error) => {
                    alert("Error: " + error.message);
                });
        }
    });
}

// ====== DYNAMIC ADD TO CART LOGIC (INDEX.HTML) ======
document.querySelectorAll('.product-info').forEach(info => {
    // Add button dynamically so we don't have to edit massive HTML
    if (!info.querySelector('.add-to-cart-btn')) {
        const btn = document.createElement('button');
        btn.className = 'add-to-cart-btn';
        btn.innerHTML = 'Add to Cart 🛒';
        
        btn.addEventListener('click', async (e) => {
            e.preventDefault(); // Stop linking to flipkart
            
            if (!currentUser) {
                alert("Please login first to add items to your cart!");
                window.openLogin();
                return;
            }

            const h3 = info.querySelector('h3');
            let name = "";
            if (h3 && h3.childNodes.length > 0) {
                name = h3.childNodes[0].nodeValue ? h3.childNodes[0].nodeValue.trim() : h3.innerText.split("\n")[0];
            }
            
            const priceElement = info.querySelector('.price');
            const priceText = priceElement ? priceElement.innerText : "0";
            const price = parseInt(priceText.replace(/[^0-9]/g, '')) || 0;
            
            const imageElement = info.parentElement.querySelector('img');
            const image = imageElement ? imageElement.src : "";

            const originalText = btn.innerHTML;
            btn.innerHTML = "Adding...";
            btn.disabled = true;

            try {
                await addDoc(collection(db, "carts"), {
                    userId: currentUser.uid,
                    name: name,
                    price: price,
                    image: image,
                    timestamp: new Date()
                });
                btn.innerHTML = "Added! ✔";
                btn.style.background = "var(--accent-hover)";
                btn.style.color = "#fff";
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                    btn.style.background = "";
                }, 2000);
            } catch (error) {
                console.error("Error adding to cart: ", error);
                alert("Failed to add to cart.");
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        });
        
        info.appendChild(btn);
    }
});

// ====== INTRO & SEARCH LOGIC ======
const searchInput = document.querySelector(".searchbar input");
const searchResults = document.getElementById("searchResults");
const products = document.querySelectorAll(".product-card");

if(searchInput && searchResults) {
    searchInput.addEventListener("input", function () {
      const filter = searchInput.value.toLowerCase().trim();
      searchResults.innerHTML = "";
    
      if (filter === "") {
        searchResults.style.display = "none";
        return;
      }
    
      let found = 0;
      products.forEach((product) => {
        const text = product.innerText.toLowerCase();
        if (text.includes(filter)) {
          found++;
          const resultItem = document.createElement("div");
          resultItem.textContent = product.querySelector("h3")?.innerText.split("\n")[0] || "Product";
    
          resultItem.onclick = () => {
            searchResults.style.display = "none";
            product.scrollIntoView({ behavior: "smooth", block: "center" });
            product.classList.add("highlight");
            setTimeout(() => product.classList.remove("highlight"), 1500);
          };
    
          searchResults.appendChild(resultItem);
        }
      });
    
      if (found === 0) {
        const noResult = document.createElement("div");
        noResult.textContent = "No matching products found";
        noResult.classList.add("no-result");
        searchResults.appendChild(noResult);
      }
    
      searchResults.style.display = "block";
    });
    
    document.addEventListener("click", (e) => {
      if (!searchResults.contains(e.target) && e.target !== searchInput) {
        searchResults.style.display = "none";
      }
    });
}

// Scroll animation
const cards = document.querySelectorAll(".product-card");
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      entry.target.classList.remove("hide");
    } else {
      entry.target.classList.remove("show");
      entry.target.classList.add("hide");
    }
  });
}, { threshold: 0.1 });
cards.forEach(card => observer.observe(card));

// Intro Screen dismissal
window.addEventListener("load", () => {
    setTimeout(() => {
        const intro = document.getElementById("intro");
        if(intro) intro.classList.add("hide-intro");
    }, 3200);
});

// Export tools to window so cart.html can use them
window.db = db;
window.auth = auth;
window.currentUser = null;
onAuthStateChanged(auth, (user) => {
   window.currentUser = user; 
});

// ====== PUBLIC API INTEGRATIONS ======
// 1. IP Location Personalization
fetch('https://ipapi.co/json/')
    .then(res => res.json())
    .then(data => {
        if(data.city && data.country_name) {
            const banner = document.getElementById('locationBanner');
            if(banner) {
                banner.innerHTML = `🚀 Fast & Free Delivery available to <strong>${data.city}, ${data.country_name}</strong>! <span style="float:right; cursor:pointer; margin-left: 20px; font-weight:bold; font-size:16px;" onclick="document.getElementById('locationBanner').style.display='none'">&times;</span>`;
                banner.style.display = 'block';
            }
        }
    })
    .catch(err => console.log("Location API Error:", err));

// 2. Real-time Currency Converter
let exchangeRates = {};
const currencySymbol = { 'INR': '₹', 'USD': '$', 'EUR': '€', 'GBP': '£' };

fetch('https://open.er-api.com/v6/latest/INR')
    .then(res => res.json())
    .then(data => {
        exchangeRates = data.rates;
    })
    .catch(err => console.log("Exchange API Error:", err));

// Wait briefly for DOM and products to fully initialize
setTimeout(() => {
    // Save original INR prices
    document.querySelectorAll('.price').forEach(el => {
        const priceText = el.innerText;
        // Keep only numbers to find base integer value
        const num = parseInt(priceText.replace(/[^0-9]/g, ''));
        if(num) {
            el.setAttribute('data-base-inr', num);
        }
    });

    const currencyDropdown = document.getElementById('currencyDropdown');
    if(currencyDropdown) {
        currencyDropdown.addEventListener('change', (e) => {
            if(!exchangeRates || Object.keys(exchangeRates).length === 0) return;
            
            const targetCur = e.target.value;
            const rate = exchangeRates[targetCur];
            const sym = currencySymbol[targetCur];
            
            document.querySelectorAll('.price').forEach(el => {
                const base = el.getAttribute('data-base-inr');
                if(base) {
                    const converted = Math.round(base * rate);
                    el.innerText = sym + converted.toLocaleString(); // e.g. "€300"
                }
            });
        });
    }
}, 500);

// ====== SPOTLIGHT HOVER EFFECT ======
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// ====== MOBILE MENU LOGIC ======
const hamburger = document.getElementById('hamburgerMenu');
const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
const mobileMenuClose = document.getElementById('mobileMenuClose');

if(hamburger && mobileMenuOverlay) {
    hamburger.addEventListener('click', () => {
        mobileMenuOverlay.classList.add('active');
        // Move currency selector to mobile menu if on mobile
        const currencySelector = document.querySelector('.currency-selector');
        const mobileContainer = document.getElementById('mobileCurrencyContainer');
        if (window.innerWidth < 768 && currencySelector && mobileContainer) {
            currencySelector.style.display = 'block';
            currencySelector.style.marginBottom = '16px';
            mobileContainer.appendChild(currencySelector);
        }
    });

    mobileMenuClose.addEventListener('click', closeMobileMenu);
    mobileMenuOverlay.addEventListener('click', (e) => {
        if(e.target === mobileMenuOverlay) closeMobileMenu();
    });
}
window.closeMobileMenu = function() {
    if(mobileMenuOverlay) {
        mobileMenuOverlay.classList.remove('active');
        // Return currency selector to header
        const currencySelector = document.querySelector('.currency-selector');
        const header = document.querySelector('header');
        if(currencySelector && header) {
            currencySelector.style.display = window.innerWidth >= 768 ? 'block' : 'none';
            currencySelector.style.marginBottom = '0';
            header.insertBefore(currencySelector, document.querySelector('.searchbar'));
        }
    }
};
