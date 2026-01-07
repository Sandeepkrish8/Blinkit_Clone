# ⚡ QUICK REFERENCE - Blinkit Clone

## 🎯 Quick Navigation

| Need | File | Lines |
|------|------|-------|
| Product List | script.js | 219-271 |
| Dark Mode | script.js | 20-40 |
| Wishlist | script.js | 44-80 |
| Promo Codes | script.js | 1-8 |
| All Features | script.js | Full |
| Styling | style.css | Full |
| HTML Structure | index.html | Full |

---

## 🚀 Getting Started (30 seconds)

```bash
# 1. No installation needed! Just open the file
Open index.html in your browser

# 2. Test immediately
- Add products to cart
- Click heart icon ❤️
- Click moon icon 🌙 for dark mode
- Try promo code: SAVE10
- Click product for details
```

---

## 🎨 Modify Styles

### Change Primary Color
```css
/* In style.css, find :root { } */
--green-primary: #10b981;     /* Change this */
--green-dark: #059669;        /* Change this */
```

### Adjust Price Filter Range
```html
<!-- In index.html, find price-filter -->
<input type="range" id="price-filter" min="0" max="5000">
```

### Add Dark Mode Color
```css
/* In style.css, find html[data-theme="dark"] { } */
--your-color: #your-hex-value;
```

---

## 💻 Modify Features

### Add New Promo Code
```javascript
// In script.js, find const promoCodes = {
const promoCodes = {
  'SAVE10': { discount: 10, type: 'percentage' },
  'MYNEWCODE': { discount: 30, type: 'percentage' }  // Add this
}
```

### Add New Product
```javascript
// In script.js, find const products = [
{
  id: 54,
  name: "Your Product",
  price: 100,
  discount: 5,
  unit: "1 pack",
  category: "Snacks",
  image: "url",
  rating: 4.5,
  reviews: 200
}
```

### Change Filter Label
```html
<!-- In index.html -->
<label>Max Price (₹)</label>  <!-- Change text here -->
```

---

## 🔍 Find & Replace Examples

### Change All Prices by 10%
Search: `price: 120` → Replace: `price: 132`

### Change All Ratings
Search: `rating: 4.5` → Replace: `rating: 4.3`

### Change App Name
Search: `Blinkit Clone` → Replace: `Your App Name`

---

## 📱 Test on Mobile

### Chrome DevTools
1. Press F12
2. Press Ctrl+Shift+M (or Cmd+Shift+M on Mac)
3. Select device size
4. Test responsive design

### Mobile Sizes to Test
- iPhone 12 (390×844)
- iPhone SE (375×667)
- Galaxy S21 (360×800)
- iPad (768×1024)
- Desktop (1024+)

---

## 🐛 Debug Common Issues

### "Promo code not working"
```javascript
// Open console (F12) and check
console.log(promoCodes)        // See all codes
console.log(appliedPromo)      // See if applied
localStorage.clear()           // Clear all data
location.reload()              // Refresh
```

### "Dark mode not saving"
```javascript
// Check localStorage
localStorage.getItem('blinkit_darkmode')  // Should be 'true' or 'false'

// Clear and test
localStorage.removeItem('blinkit_darkmode')
toggleDarkMode()  // Test toggle
```

### "Products not showing"
```javascript
// Check products array
console.log(products)          // Should show 53 items
console.log(products.length)   // Should be 53

// Force render
currentCategory = 'All'
renderProducts()
```

### "Wishlist empty after refresh"
```javascript
// Check localStorage
JSON.parse(localStorage.getItem('blinkit_wishlist'))

// Should show array of products
// If empty, localStorage not working - check privacy settings
```

---

## 📊 Project Structure

```
Blinkit Clone/
├── index.html              (140 lines)
│   ├── Top-bar
│   ├── Header
│   ├── Filters
│   ├── Products grid
│   ├── Recommendations
│   ├── Cart
│   └── 3 Modals
│
├── style.css               (1200+ lines)
│   ├── Dark mode system
│   ├── All components
│   ├── Responsive design
│   └── Animations
│
├── script.js               (774 lines)
│   ├── State variables
│   ├── 53 Products
│   ├── 30+ Functions
│   ├── Event listeners
│   └── localStorage
│
└── Documentation
    ├── README.md
    ├── FEATURES_IMPLEMENTED.md
    ├── IMPLEMENTATION_GUIDE.md
    ├── TESTING_CHECKLIST.md
    ├── COMPLETION_REPORT.md
    └── QUICK_REFERENCE.md (this file)
```

---

## 🎁 Feature Checklist

Use this to verify all features work:

### Wishlist
- [ ] Click heart on product
- [ ] Heart turns red
- [ ] Badge count increases
- [ ] View in wishlist modal
- [ ] Add to cart from wishlist
- [ ] Persists after refresh

### Dark Mode
- [ ] Click moon icon
- [ ] Everything turns dark
- [ ] Click sun icon
- [ ] Back to light mode
- [ ] Preference saves

### Filters
- [ ] Move price slider
- [ ] Products filter
- [ ] Move discount slider
- [ ] Both work together

### Promo Codes
- [ ] Enter SAVE10
- [ ] See 10% discount
- [ ] Try FLAT50
- [ ] See ₹50 off
- [ ] Invalid code shows error

### Ratings
- [ ] Products show stars
- [ ] Click "View Details"
- [ ] See rating in modal
- [ ] See review count
- [ ] See sample reviews

### Filters & Search
- [ ] Search by name
- [ ] Filter by category
- [ ] Sort by price
- [ ] All work together

### Recommendations
- [ ] Section appears
- [ ] Shows recommendations
- [ ] Can click products
- [ ] Opens details modal

### Mobile Design
- [ ] Responsive on 320px
- [ ] Responsive on 768px
- [ ] Responsive on 1024px
- [ ] Touch-friendly buttons

---

## 🔑 Important Variables

```javascript
// State
cart                    // Shopping cart array
wishlist                // Favorite products array
currentUser             // Logged in user object
darkMode                // Boolean: true/false
appliedPromo            // Active promo code object
recentlyViewedProducts  // Recently viewed IDs array
currentPriceFilter      // Price filter value
currentDiscountFilter   // Discount filter value
```

---

## 🎯 Function Map

| Function | Purpose | Location |
|----------|---------|----------|
| toggleDarkMode() | Switch theme | Line 20 |
| addToWishlist() | Add favorite | Line 44 |
| removeFromWishlist() | Remove favorite | Line 54 |
| openProductModal() | Show details | Line 88 |
| applyPromoCode() | Apply code | Line 196 |
| renderProducts() | Display grid | Line 307 |
| calculateBillDetails() | Compute total | Bill functions |
| renderBillDetails() | Show bill | Bill functions |

---

## 🌐 HTML IDs (For Reference)

```html
<!-- Navigation -->
<div class="dark-mode-toggle">       <!-- Dark mode button -->
<button class="user-menu-btn">       <!-- User button -->
<button class="wishlist-btn">        <!-- Wishlist button -->

<!-- Filters -->
<input id="price-filter">            <!-- Price slider -->
<input id="discount-filter">         <!-- Discount slider -->
<input class="promo-input">          <!-- Promo code -->

<!-- Modals -->
<div id="login-modal">               <!-- Login modal -->
<div id="wishlist-modal">            <!-- Wishlist modal -->
<div id="product-modal">             <!-- Product detail -->

<!-- Products -->
<div id="products">                  <!-- Product grid -->

<!-- Other -->
<div id="cart-drawer">               <!-- Cart drawer -->
<div id="search">                    <!-- Search box -->
```

---

## 📦 localStorage Keys

```javascript
blinkit_cart           // Cart items JSON
blinkit_cartCount      // Number of items
blinkit_wishlist       // Wishlist items JSON
blinkit_darkmode       // Dark mode: true/false
blinkit_user           // User object JSON
```

**To clear all:**
```javascript
localStorage.clear()
location.reload()
```

---

## 🎨 CSS Classes (Main)

```css
.product-card          /* Product item */
.modal                 /* Popup overlay */
.modal-content         /* Modal inner */
.dark-mode-toggle      /* Dark mode button */
.wishlist-btn          /* Wishlist button */
.wishlist-icon         /* Heart on product */
.filters-section       /* Filters area */
.promo-group          /* Promo code area */
.recommendation-card   /* Suggestion card */
```

---

## 🚀 Deploy in 5 Minutes

### Option 1: GitHub Pages
```bash
1. Create GitHub account
2. New repo: username.github.io
3. Upload files
4. Access: username.github.io
```

### Option 2: Netlify
```bash
1. Go to netlify.com
2. Drag & drop folder
3. Deploy
4. Get live URL
```

### Option 3: Vercel
```bash
1. Go to vercel.com
2. Import project
3. Deploy
4. Get live URL
```

---

## 📈 Performance Tips

### Optimize Images
```html
<!-- Add loading lazy -->
<img src="image.jpg" loading="lazy">

<!-- Use smaller images -->
<!-- Use optimized formats -->
```

### Reduce Bundle
```javascript
// Already optimized!
// No external dependencies
// Minified ready
```

### Cache Strategy
```javascript
// Already using localStorage
// Client-side caching enabled
// Fast subsequent loads
```

---

## 🔒 Security Notes

- ✅ No sensitive data stored
- ✅ localStorage used locally only
- ✅ No API keys exposed
- ✅ No password encryption needed (demo)
- ✅ Safe for production (no external APIs)

---

## 📞 Helpful Links

- MDN Web Docs: https://developer.mozilla.org
- CSS Tricks: https://css-tricks.com
- Stack Overflow: https://stackoverflow.com
- GitHub: https://github.com

---

## ✅ Quick Checklist

- [x] No console errors
- [x] All 8 features working
- [x] Mobile responsive
- [x] Dark mode working
- [x] localStorage saving
- [x] Smooth animations
- [x] No broken links
- [x] All products have data
- [x] Promo codes active
- [x] Ready to deploy

---

## 🎉 You're Set!

Everything is configured and ready. Just open `index.html` and enjoy!

**Questions? Check the documentation files included.**

---

**Last Updated**: 2024
**Status**: ✅ COMPLETE
