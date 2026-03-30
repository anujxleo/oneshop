const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(filePath, 'utf8');

// Move h1 out of product-container
// This regex specifically targets the wrapper and the first H1 child.
html = html.replace(/<div class="product-container">\s*<h1 class="brand-name">([^<]+)<\/h1>/gi, '<h1 class="brand-name">$1</h1>\n<div class="product-container">');

// Remove redundant inline styles on <a> links to product
html = html.replace(/style="text-decoration:none;\s*color:\s*inherit;"/gi, 'class="card-link"');

// Add Buy Now button inside product-info before the closing div
html = html.replace(/(<div class="rating">[\s\S]*?<\/div>)\s*<\/div>/gi, '$1\n<button class="add-to-cart-btn">Buy Now</button>\n</div>');

fs.writeFileSync(filePath, html);
console.log('Successfully processed HTML');
