# OneShop

OneShop is a static storefront built with plain HTML, CSS, and JavaScript.

## Files

- `index.html`: home page with product catalog, search, login, and add-to-cart actions
- `cart.html`: shopping cart view
- `about.html`: about page
- `style.css`: shared styling
- `script.js`: Firebase auth, Firestore cart logic, search, currency conversion, and UI behavior

## Run locally

Because `script.js` uses ES modules, open the site through a local server instead of double-clicking the HTML files.

PowerShell:

```powershell
cd "C:\Users\anujy\Downloads\project (1)"
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Notes

- Firebase is already configured in `script.js`.
- Add-to-cart and login require network access to Firebase.
- Currency and location banners use public APIs, so those features only appear when the APIs are reachable.
