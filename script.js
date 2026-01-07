// ============= PROMO CODES =============
const promoCodes = {
  'SAVE10': { discount: 10, type: 'percentage' },
  'SAVE20': { discount: 20, type: 'percentage' },
  'FLAT50': { discount: 50, type: 'flat' },
  'WELCOME': { discount: 15, type: 'percentage' },
  'BLINKIT': { discount: 25, type: 'percentage' }
};

// ============= STATE VARIABLES =============
let wishlist = [];
let currentUser = null;
let darkMode = false;
let appliedPromo = null;
let recentlyViewedProducts = [];
let currentPriceFilter = 2000;
let currentDiscountFilter = 0;

// ============= DARK MODE =============
function toggleDarkMode() {
  darkMode = !darkMode;
  document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  localStorage.setItem('blinkit_darkmode', darkMode);
  const btn = document.querySelector('.dark-mode-toggle i');
  if (btn) btn.className = darkMode ? 'fas fa-sun' : 'fas fa-moon';
}

document.querySelector('.dark-mode-toggle')?.addEventListener('click', toggleDarkMode);
if (localStorage.getItem('blinkit_darkmode') === 'true') {
  toggleDarkMode();
}

// ============= WISHLIST =============
function saveWishlistToStorage() {
  localStorage.setItem('blinkit_wishlist', JSON.stringify(wishlist));
}

function loadWishlistFromStorage() {
  const saved = localStorage.getItem('blinkit_wishlist');
  if (saved) wishlist = JSON.parse(saved);
  updateWishlistCount();
}

function addToWishlist(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  if (!wishlist.find(p => p.id === productId)) {
    wishlist.push(product);
    saveWishlistToStorage();
    updateWishlistCount();
    showToast(`${product.name} added to wishlist!`, 'success');
    renderProducts(currentCategory, currentQuery, currentSort);
  }
}

function removeFromWishlist(productId) {
  wishlist = wishlist.filter(p => p.id !== productId);
  saveWishlistToStorage();
  updateWishlistCount();
  renderProducts(currentCategory, currentQuery, currentSort);
  renderWishlist();
}

function updateWishlistCount() {
  const el = document.querySelector('.wishlist-count');
  if (el) el.textContent = wishlist.length;
}

function renderWishlist() {
  const container = document.getElementById('wishlist-items');
  if (!container) return;
  
  if (wishlist.length === 0) {
    container.innerHTML = '<p class="empty-state">Your wishlist is empty</p>';
    return;
  }
  
  container.innerHTML = wishlist.map(product => {
    const finalPrice = product.price - (product.price * product.discount) / 100;
    const inCart = !!cart.find(p => p.id === product.id);
    
    return `
      <div class="wishlist-item">
        <div class="wishlist-item-info">
          <h4>${product.name}</h4>
          <p>${product.unit}</p>
          <div class="price-info">
            ${product.discount ? `<span class="old-price">₹${product.price}</span>` : ''}
            <span class="price">₹${finalPrice}</span>
          </div>
        </div>
        <div class="wishlist-item-actions">
          ${inCart ? `<button class="btn-small" disabled>In Cart</button>` : `<button class="btn-small add-to-cart-from-wishlist" data-id="${product.id}">Add to Cart</button>`}
          <button class="btn-small btn-remove" data-id="${product.id}">Remove</button>
        </div>
      </div>
    `;
  }).join('');
}

// ============= RATINGS & REVIEWS MODAL =============
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  if (!recentlyViewedProducts.includes(productId)) {
    recentlyViewedProducts.push(productId);
    if (recentlyViewedProducts.length > 10) recentlyViewedProducts.shift();
  }
  
  const modal = document.getElementById('product-modal');
  const gallery = document.getElementById('product-gallery');
  const info = document.getElementById('product-info');
  
  const ratingStars = '⭐'.repeat(Math.round(product.rating));
  const finalPrice = product.price - (product.price * product.discount) / 100;
  
  gallery.innerHTML = `<img src="${product.image}" alt="${product.name}" class="main-image">`;
  
  info.innerHTML = `
    <h2>${product.name}</h2>
    <p class="unit">${product.unit}</p>
    <div class="rating-display">
      <span class="stars">${ratingStars}</span>
      <span class="rating-value">${product.rating}/5 (${product.reviews} reviews)</span>
    </div>
    <div class="price-section">
      ${product.discount ? `<span class="old-price">₹${product.price}</span>` : ''}
      <span class="final-price">₹${finalPrice}</span>
      ${product.discount ? `<span class="discount-badge">${product.discount}% OFF</span>` : ''}
    </div>
    <div class="reviews-section">
      <h3>Customer Reviews</h3>
      <div class="reviews-list">
        <p class="review-item">⭐⭐⭐⭐⭐ Great quality! Highly recommend.</p>
        <p class="review-item">⭐⭐⭐⭐ Good product, fast delivery.</p>
        <p class="review-item">⭐⭐⭐⭐⭐ Exactly as described. Perfect!</p>
      </div>
    </div>
    <button class="btn-primary" data-id="${product.id}" onclick="document.getElementById('product-modal').setAttribute('aria-hidden', 'true'); addToCart(${product.id});">Add to Cart</button>
  `;
  
  modal.setAttribute('aria-hidden', 'false');
}

// ============= RECOMMENDATIONS =============
function getRecommendations() {
  if (cart.length === 0 && recentlyViewedProducts.length === 0) return [];
  
  const viewedIds = recentlyViewedProducts;
  const cartIds = cart.map(item => item.id);
  const relevantIds = [...viewedIds, ...cartIds];
  
  if (relevantIds.length === 0) return [];
  
  const viewedProduct = products.find(p => p.id === relevantIds[relevantIds.length - 1]);
  if (!viewedProduct) return [];
  
  return products.filter(p => p.category === viewedProduct.category && !relevantIds.includes(p.id)).slice(0, 6);
}

function renderRecommendations() {
  const recs = getRecommendations();
  const section = document.getElementById('recommendations-section');
  const container = document.getElementById('recommendations');
  
  if (!container) return;
  
  if (recs.length === 0) {
    section.style.display = 'none';
    return;
  }
  
  section.style.display = 'block';
  container.innerHTML = recs.map(product => {
    const finalPrice = product.price - (product.price * product.discount) / 100;
    const inCart = !!cart.find(p => p.id === product.id);
    const ratingStars = '⭐'.repeat(Math.round(product.rating));
    
    return `
      <div class="recommendation-card">
        ${product.discount ? `<div class="badge">${product.discount}% OFF</div>` : ''}
        <img src="${product.image}" alt="${product.name}">
        <h4>${product.name}</h4>
        <p class="unit">${product.unit}</p>
        <div class="rating-display">${ratingStars}</div>
        ${product.discount ? `<div class="price-wrap"><span class="old-price">₹${product.price}</span><span class="price">₹${finalPrice}</span></div>` : `<span class="price">₹${product.price}</span>`}
        ${inCart ? `<button class="btn-small" disabled>In Cart</button>` : `<button class="add-btn" data-id="${product.id}">Add</button>`}
      </div>
    `;
  }).join('');
}

// ============= PROMO CODE APPLICATION =============
function applyPromoCode(code) {
  const upperCode = code.toUpperCase();
  if (!promoCodes[upperCode]) {
    showToast('Invalid promo code', 'error');
    return false;
  }
  
  appliedPromo = { code: upperCode, ...promoCodes[upperCode] };
  showToast(`Promo code ${upperCode} applied!`, 'success');
  renderBillDetails();
  return true;
}

const products = [
  // 🍎 Fruits & Veggies
  { id: 1, name: "Apple", price: 120, discount: 10, unit: "1 kg", category: "Fruits & Veggies", image: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTFSLoiCDYNGgp-94WKM1mcMtHUAWEVPX_8L4uALBzInetcUs0Ms9F4aC2Y_K8bjAklZCaxk4FWCCbvVtjXCEQmg2_0xO7UXY5N_CRnuUXoUOkQ8vSWUQST", rating: 4.5, reviews: 128 },
  { id: 2, name: "Banana", price: 60, discount: 0, unit: "1 dozen", category: "Fruits & Veggies", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQQ1ATaAyYGIApcUzTBk1MhGc1PVfdjMV_wTq8vnBa0QHb02PXweci0Uk2LIccrz5kHbwoqq1KroFV2s8l6yMWrrgfgydF1Fi-deK7gWp2noZKafkxGX2yUjg", rating: 4.3, reviews: 95 },
  { id: 3, name: "Tomato", price: 40, discount: 5, unit: "1 kg", category: "Fruits & Veggies", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTZ6r3lZkGfHA2HyaScz9mupliGN8TnUnFE1P-LvgaYAHZoZiEwEJR4rozcKS6KtXJypxs3-OCr3R0Do2zkfMqRrHtG6c5f", rating: 4.2, reviews: 76 },
  { id: 4, name: "Orange", price: 100, discount: 8, unit: "1 kg", category: "Fruits & Veggies", image: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTS4E5jLXjYZe_iWPkzkGtbVyrcf2KLNaxRRSsbbnhdNYk2f6P9KnwPTa1Wy5QxAMIqzTlHpxMgi9S9HhlErbUOqsB7Lnfg2JqES1TvBIuRllTP2F-sji62Yw", rating: 4.4, reviews: 142 },
  { id: 5, name: "Onion", price: 30, discount: 0, unit: "1 kg", category: "Fruits & Veggies", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTcbB3V67vPRbs01O6ta4_5Gtd8WbzQwjXHKjAYWDvaa0-JVIg0OTA4QaOaFeRMA-IbZr2BSzjEN-TV5vpBlYQslyST7sT9E18JD95E3fOCZPY3T7Ss3rCG", rating: 4.1, reviews: 58 },
  { id: 6, name: "Carrot", price: 50, discount: 5, unit: "500 g", category: "Fruits & Veggies", image: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcS1jvKfLFYXDdC2v7yQ4HMP4yjYz5dpNrYm9yUI4SICVx-nHH9XP1hwOYDVaRg7KDh34tPQdbhdfwE4vkGWRSbpWUQCCrdBZALXmqKTdftNZe0RN2s7iRwh6Q", rating: 4.4, reviews: 103 },
  
  // 🥛 Dairy & Bread
  { id: 7, name: "Milk", price: 50, discount: 0, unit: "1 litre", category: "Dairy & Bread", image: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTbjoXrQDpEqGUO6OYPtM5XcVdkaRnKfGqZ21f5TCtVnrxa3q5wOMLiFqkK5HOSyPB2ZzBwj5iKfM0iUBltZwBTd3DQJPNEv0OWs7_SXgjB0pl0LygjqGNS", rating: 4.6, reviews: 256 },
  { id: 8, name: "Bread", price: 40, discount: 5, unit: "1 pack", category: "Dairy & Bread", image: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRLzqqWMFkNWz0jXhX5XemfYkfbvVd479At0sYCDy2V67WkZDNCvf0PCJSxHAUTwWL7F3NdxpWk9CuYHx2WI_e6rsns2e8ORxltLbOKsMxJE_BF5eDafQHE", rating: 4.3, reviews: 189 },
  { id: 9, name: "Butter", price: 120, discount: 10, unit: "200 g", category: "Dairy & Bread", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcT28jqLOIGZ03T7pOLPZ2aAZyimL6UL15N-YvumhnEZlCKAQL9eavvff1rn_mtYD6Dsh1ENGxK2koQX0DSh6KkfgvI9iLQ4BvbGfjesjZ9hHisLN5LtIyoQog", rating: 4.5, reviews: 213 },
  { id: 10, name: "Cheese", price: 200, discount: 12, unit: "250 g", category: "Dairy & Bread", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcRGgqHsNnq0iZJM8WZpfiKlgP2w0FmlcMdgTIbWSvYrih_NxngSIa72S1ugl_MEICJ_eX4TxCB6IqhQZRrwiTfoBFKm9OWJrx77HQml77JDApKiDGjMpBlOKA", rating: 4.4, reviews: 167 },
  { id: 11, name: "Yogurt", price: 60, discount: 0, unit: "500 g", category: "Dairy & Bread", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQDP2i0-UA9hUar_YTG30lNVPPBgGX2RdBCZp6EWHkFQM91-2muPy3COmORikNKyQsyKd_vJlNj8xcrqowsti23V0FiZKOkidpQreow9X-F8hpChws0aAK4", rating: 4.3, reviews: 145 },
  
  // 🍪 Snacks
  { id: 12, name: "Chips", price: 30, discount: 0, unit: "1 pack", category: "Snacks", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQWj54FUk7VT3VjDDRI3YWTad8ap5AHUz6bgTyE0DBHp8TUrzz4fj3P7i4-ZeViw5WTOHVgQlFebd-ctEJdj4d7O81rCjQpbP7jRc2fO8aI_lUapm6fZtqrjg", rating: 4.2, reviews: 234 },
  { id: 13, name: "Biscuits", price: 25, discount: 0, unit: "1 pack", category: "Snacks", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQVPL3E_pQf8tLtGZZC46NF3MvTb29xLD9k_FB9m9-UpobGOMO9ViS2EhU7HS86xD5dQu4hCC40FRcXh4i8Iv8vNZU5wSLRGqjTXEKCDg", rating: 4.1, reviews: 178 },
  { id: 14, name: "Cookies", price: 40, discount: 8, unit: "200 g", category: "Snacks", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTnMTcNJFkFRXrN8K864iPemQ3l6aWLxZc1IJuLj7NmxtwMKiPmmKSjvAe9mqCA3Nl9lcKB8lwXVxXOUlnGBaMf1Q1iH9kwg6TrUelkp8y9qClfmdgBt-AP", rating: 4.4, reviews: 201 },
  { id: 15, name: "Popcorn", price: 35, discount: 0, unit: "100 g", category: "Snacks", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcSk0bQaztJKEkNAenlxQEn2sVSGNf0HsNGKE69oZdnw69WYYeibsTiQa2vLnSjcJrix4hPJ8BccKxnu3Kc1wFwl8aVsbevVVXxV7zEjuAbAkusU09QSHlk60w", rating: 4.0, reviews: 89 },
  
  // 🥤 Drinks
  { id: 16, name: "Cold Drink", price: 40, discount: 5, unit: "750 ml", category: "Drinks", image: "data:image/jpeg;base64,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", rating: 4.3, reviews: 267 },
  { id: 17, name: "Juice", price: 80, discount: 10, unit: "1 litre", category: "Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe59F-jwPDmXYNOflnqH12Q8zlCBxsJrc07Q&s", rating: 4.5, reviews: 345 },
  { id: 18, name: "Coffee", price: 120, discount: 15, unit: "250 g", category: "Drinks", image: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxMSEhUSEhAVFRIXFRAWFRAQEBAQEBAQFRUWFhUVFRUYHSggGBolHRUVITEhJSkrLi4uFx8zODMtNygtLisBCgoKDg0OGhAQGy0lIB8tKy0rLS8tLSstLS0tLSstLSstLS0rLS0rLS0tLS0rKystLy0tLS0wLS0tLS0tLS0rL//AABEIALcBEwMBIgACEQEDEQH/xAAbAAABBQEBAAAAAAAAAAAAAAAEAAIDBQYBB//EAD8QAAIBAgMFBgMFBwIHAQAAAAECAAMRBAUhEjFBUWEGEyJxgZEyobEHI0JSwRQzYnLR8PFDYxZTc4KSouEV/8QAGQEAAwEBAQAAAAAAAAAAAAAAAQIDAAQF/8QALxEAAgICAgAEBAUEAwAAAAAAAAECEQMhEjEEQVHwE0KBoTJhcZHBFCLR4SMzUv/aAAwDAQACEQMRAD8A8aoCSgRmHkyiRb2XS0MtHqI7Zj1WK2MkJBJVWJFk6rEbHSOKslRZ1RJVWK2MkJBDKAkKpC8PTiNjpAWb0vDe0fkeoheaUfAYF2d32mf4QLUiXFU7GCVVlpmqWMr9i8WL0O1sdQOkcRHUKWkc1Oaw0QlYgJOKU53c1moSU480o5FhCiCw0Ad1rH4zC7SwpqUcg0Ims1GTFCxIne6lhi6VnjDTl+VnPxAu5jTRhjCMhs1AndyGqkP2ZHUpwqQHErWEVJrGSutpFxlfIkWYNxIKoktBriddZDplu0VdYRlFrGEV1gjTojtHPLTDLRRiVNIotMaybCppJ1WdwC+EyXZiN7HS0RhY8CPCx6pFbGoSLJ1WcQSSI2MkJUhKJIkhNKKx0PppD8NTkdFIfh6cRsdIgx1O6SkyMWqEdZp8RS8Mz+W4ciuZltMD7RZZrQvK5aek0WPoXA8pUPRtEiyjRHQTScanJKM5UaMYaBObMVKSCYA0ADfJk2bXvAczJC6SjoYqrfW8dQvYrnToucTmWybCE4Ovta2gOBwgY3Y6y7w9BRuglRlZT5tT1vAzqBNBmeFut+Uzim1xyjQdoWapnGWRskc7yBnlBGdKxjGLbjTDQoPWWQMIW4kDLKJk2iTDNDQLytpGxllQMnkQ8GBYpIBUEucTTlVWWUxyJ5EDgzsRWdliRc5ctwfWTWncpTwMfOOAnI3s6UtC2Y9YySU1gGJUElCRqrCKSRGx0hqJCqSRqpCqVOK2MkS0kh1CQ0VhVJYoxORcSpwoAqy9RNJR1NKvrGh2LPosswrgCU9WsDuMMz6me7uJjcvx9nIY+V4I47sZzqjQI45yN8QlrX1lLicQxfw7pyhlzv4ibSigl2I5t6SJcRXKEkHSPweYX3mVGLdgdgywy3CC1ybRpJJCRk2y5Uh5Di8OFFwJISqDQyvxGZX0kqbLNpdgLY5lO+XuUYktvMoWwlxtGGZVjVU2vKSSa0Si2ns1lQbSkcxMjjE2annCsbmjIQV1EqcfjC5vFxwaYck00PqtIjOXvOGXolY0mc2o0xKYaFOtGERwnCJjERFoXQqSBl0kdJrGZq0ZaZavqJV4pJYUXg+JSTg6Y0torCJySkRTpshRfZYLUjH2jMuF6clCzkfZ0ro4oktMRlo4QDInSTq8hoLeFbHhMUZECY5b2vC6eMU6XmYrYCoXJHOWuXZYw1JjSjGuxVKV9Gjwr3hlOA4fZXS8sqC33SLLIkRrSkxtQd7Lp1tvlJmSANtXhj2CStFpiXVqezcbpkDlSd5vixGKqFtL7IlY+OKvckyijKxJSjRoe4RbDSPVwNARaZqvjGqsNkzaZZ2WKqtTGVDTUi60V/f1B1B+AdTFlDirbCsibpIqc1y8MB3alnO5VBYn0E5Q7K4ogNVKYdP95xt+ijWapsx2BsYdBRTd4NajebnUmOw2VV6ni2DY/jqG31kf6qK1BX79+g7wt7k6KZOzuHAu+Jq1OfdUwi+7SSlg8DT3Yaox/wByqRf2E0tHsxf4qhPRFJ+cKp9lKdxtFt4+JgoMX4ueXSXv9bDwwrtszLPg2FjggR1qvI0y/LjvwZXqldx+k1GO7N4ekLuwA107zX2lV3WD3EuD08V4ss2eDptfb/Ayx4Zq0n9wQdnsDUHhetTPXYqj+spcy+z6qbnD16Vb+C/dVP8AxbfNFUwdLfT748iU0vOojrazg/wvdT7GKvGZYPaT+3+vsF+GxyWm0eY43AVqDbFak9NuTqRfyO4+kYpnsa45ai91Xph1t+7rDaXzU719Jme0XYkUx3uGuy72oHWog33Q/jX5zqxeOx5XXT9Gc8/DTht7RgFnCJ3GMAdJDTczsXVnO3uiS0TLHWitMYaBIXEJEjqrMmZodh30hNTUSvR7QtDpFlHdhiwVl1nJK0UexaLfLl+7Ekc2k2W0/uVixOF2gRIeZZdFZiccBujcHidox65HfeZY4LLFSO+KQq5NhOEpG0OSlpOUgAIqhPCQZZDlpiV+c5l3XhG+HUVN9ZS9qMCxYOBcQxpvZndaIcDjGdtTNlk9eYHLEYHcfaazC1wguxt0i5tPRTC7Wyx7U4vu0DA66THVszZmW50uIs+znvm2QfCJW06ROspjhSuRDLO5f2m/oUVNPRRMjm+CO2QBNj2fO0o8hDsvyha+Np0iPCWu/wDIoLMPUKR6zNvloCrhsD7I9n1wlJcTVQNiai7VCiwuKVL/AJ7jiT+EevkY+3XqhVJeo+8sdb8Sxlrm2M29uruaoW2dNFooSEUchYA+s72QwRWlUxLfEfCvlfUzzck3ny1f9q92dmOKxY+Xm/dB2X5UlLRQHq8ajC6r0US+o4JQNqo1+N2Ogg2V09bW6nzOspcbVfF4ruUYimDqQeA3mXjKMIp1bbpIhJOcmrqu2H43OQWKUVDgDXZBBv53sBKnN8diLDvHCckX4rcDzl9mjU8HSC0lHeNogtfX8x5mF5dkiIm1UUVKpF3dwGNzvAvulHiyZJOHLfn6L8vzFWXHCKlWvL1Z5hXqM7EEm3Mm5mtyjJqdJduot3sDa1yt9yqPzSnOF7zFstNfB3m4DwqoP0m2Wj95tsDsgkhbaXsACfac3hsXJt+nuy+fJSS9/oOw2Cci7KiLwXZ23t1J0Epe0OUBxZEJN96DZHW/CaRsyTiP/el+rQPE5sDooF+TVU+ibRPtPQy48cocb9/wcWOeRSujA5hRqoQjKVsLgbzbnf0hOU5kQwDEkbw2+xllneMF9qoQACCbjZZwuqpTp7wL72a0yYq31GhJNugni58CTpf7PVw5HJbO/aP2bQAY6igCswWsijwpVO5wOTTAlAJ7Vg0GIwlei34qFT0anYqfPxTxDvxPY8JkllxKT78/1R52aCxzcf2Jbzu0BIma8fiWBAtvnTRFs47RhaMBkTNraMkK5DqslpPpIC0VNrTNaAnsmInYzaii0NZqsr/cLJ2PCD5Y33CR+1IPssuiRBaODSJSYtYrGQekkUwOkTxhCmKx0dY6wvYDIQReAVFsYeHCUyTEl0PDsqMfiqdEfCLzKY7MXqHU2HIS9x9MODUb0Er8twSvtOTuvpL4kkiOVtukD5ZgS5mxwuTqE1tumPSrU2/uwfQTVZXhqzCzXJOgUXuT0hyXdsXHQJh8e9GuKa6ruvPRuwmW1jjBWZT3ZpVhtHTxsulvnIuyvYRaR7/FeJ960t4Xz5mbnBYm1RLCy3AsOR0nRDDbUmc+TMqcUee4rL3NFLXugZGBO5qZKt8wZd9mmD4J6YPiQtf32pZdqMqFGs1Ug/s9a23qQtKvawY8lOgJ4EDmZlkrvgK+2oLU23j8JHnPGeP+nzNS6ev3PTU/j4lXa3+xqMrcnbG7aU7J4XIGl5R9kauxjHVhqwIHsD+ktsJjAympQa9M6mmbXpHiCOUBxNJiD3Tdy3Ei1n833+mkdvi4P/zv9SaVqS9Q7tTgXq1qTIDsrqzWJA1BFgNSfKGYzMkf7s1zRuLXam6MfJmAAmfoZvjsPo9PvUHH4jb+Yf8A2Hp2ypN4atF1PIptr85ZZsbcndOXaaf8Mm8U0kqvj001/KH/APCdNl+7xVS3R1K+wteA4ns7WogsuOCAfmLUx7gyPEZtgnNxR1OumHdT7qwlZjq2GbdQq8ddaY8rsSZHJLCuor6SZWEcvm39UiNM2xbHYSq1QjSyqHv1FxuguZ4/FIdipVZSb+FXUH1CfSFUxU2BsKMPSY/EivUqObcG4nytC3yXDU0JZ3d7HaqOdlUbyGrN/Dc+kkuTX4vuVfFPr7GUoIXbxtvPE3NzJSo27D4Qd+gsBLDGkbW2BY7IWmhHi2Rptt14xZTlrOwAFz10HC5J4Ac5J23r6Fk62y4wdfucHiKx0tSemt/xPUtu9F+cyHaLsnS+Kn4WsPU2h/azNFcphKJvSRrs4/1ahPiby4DpJsXX2p6/hsfwsaj5/wA+9Hk+Jnzny90eZ4zDvTOyw9eEH25ucww6uCCLzH5nlxpm41X6Toi/Jkn6oELaxNIrzpMpQtnbzhM5ecJmoFkgeKQ3im4m5Gvy1vuVhCmCYA/cr6whTON9nWuiZWnWvGxyDrFGJlJhCCQU06xV8QEQk74oxOUuR5yLOsXsgLw3SbKH2kNT0HnKLtLVIYCL3PiP1DkC5li7gKNwhWSYO+vAylTUzS4aq1JNoLfnLtUqRBO3bLbD4ZEsAl2OgsLkmeldnMmGGpipVANZhov5BylJ9nWWisP2uovhTRAeNTifSaqtULtcy2DF8zIeIzfKjjuWNzHUxbWJVkqJOs4zTlFqJZgGVl1Ui4II5THZt2XekD3K97Q/5JI72kN9kJ+Jeh1HA7hNVlb3S3L6cIbI5sMciqSL4ssoO4njDYNkdqmHdkqAi6EFXF+BU6geYk650RcYiiRzqUxv/mWepZhlVGv+9phjwb4XHkw1Ez+M7Fqb93XYfw1VFQDhv0b5zzJeAyQ/63a9Dvj4zHL8a2ZjDYtG1pYgX08LHYPs2ntDe+qEeKmHHMi+nneQYzsDV4d03UM6E9SCDAm7I4pL7KP02Kw4W6jrw4yXws0flf09sr8TFL5l9faLh8dpsmgBpbcoB9d8jxWOqMuzshV3W1sR1J/rKR+zmNNrisLf7qH6tI/+FMSfi0/6lYEDrpe8NeIeuL9/QH/CvmXv6hGJxyIblwxGgG8KOSquglTiMyL/AAgctt7HZHIAaKJZL2cRB46ovypJtNf+Zv6SPEbNAfdURtcKlU94wPML8I9oV4PJL8Wvf5GficcetgdPAkDvKrhU41al1X/tXe58tOsrs37RgoaOGBSmdHqH97W8+S/wiVOcY2pVf7xyx6nd5DhH4fLza7buXOdOLBHH136++iOTNKffQPhE12jLB60DxLbOn92ka1ZVEJbCmMFxdIMLESVqu75xUqTVDsopY8gLwi9GLzDCmm1uHAwWabPcIbEEeIajcfYiZi8tB2hZKhThnbxpMcQUU5FMA1eE/dJ6ydTBsA/3CebSZTOJ9ncuiTE4jYS9r9JzA4m+8W4xyNH0wL3gvQdhqVL8JDiqJNrC/C3nJqTyzy5Qbsdy/WTcuOx+PLRLRw60qaoNwFz5zB55X26zHgNJrs0xuzTdr6nQTBM20Ses3h423JgzS0ooscpw2001YpkJYDh7yryGgAL8ZqMup7VWkOBqUwfIsI03bNHUT0jB4L9mwtDDjeEBfq51Y+5M6iwzOP3lugg6iemlSo8pu2dVYRRSQqIbhljChmD8JliDAaYhVMxWMh5jTHXjTMEjaD1DCGg9SYwBiWMpsbfnLrESqxKzMKZS9zdx5j6y3wfZxcQDtGwHAbzIaaajzljgs27oFdm54coKNyKHNewFFbsos28NvN/WYzMh3ZKOLMNejLzE9iy/MlxIZCNmoBfZ3hhzE82+0bLdCbaiJOK42ikJO6Z5xXxO0xPDh5TneWgzaaRwOk5y7DaVS+m8nQec1uX4Flp7J8K73I07w7/E35Ry3aTFYYm+h9ZaK9etZC7sPyk6ew3w0KxvaKqjsBT1VRYtwY9OkwdcWZhyJHznoeNy006bEi2nGee4o3dv5j9ZSCpiSeiKcinJQmKKKKExp8HpRTzMnvBMOSKaDpf5mTCpznE+zsTCAxtO0m375Cr6SSm5/sRWMg+gdJZK+yoUcdTK3LELOB6noBLKopFyRzkJlo9Gd7R4r8Mo8Kt29ZPm1faqGSZPTuSZ1RXGBzSfKRqsrNl3cpdYWrZgw3qVb2N5U4dNNDrpD8Oxsbzmb2dFaPXs5sStQfCygg9CLwVDIuzGI/aMGKf+pRstuJT8J9tPSPpj3nqwkpRTPJnFxbTJlhuFMBEJw1SUELSnCFglJoShgGRLGGOBiYQBIXMHqGEOIPUUzAAa5gFVZZ1KZkDUecagWA0qOsqc7xq0uBJ5AEy2bOMMjhHqjUgELdtm/wCbZ+EdTNBVy6m66KpBGhFrEHrFl+QYnkGL7VnD1Uel4nVlZhw2PxJ5kXHS81/2iKtTDrWTVXVWB5qwuD85XdqewBYmpQ38UOl/I85P2gptSyaktQEOqBbHQgAkAe1pPaTstp1R4zV1+cQWy+ZhOWYNqm0baXAHnrf9IeuXXIFvCPnIJFpMHynBFuG+eh5DlC01uR4jv/pK/s9gFUBjv4dJpalZaaF2NgBL44ebITn5Ix32iYpaVK3E/Qazx4maXttnv7TWNvhG4dOH9ZmTN27M9KjkUUUYUUU5FMY0aH7un/L9CY3b6aTlP90nkfqYwGclHYFhtBJVaDBo4PzitDJlvlOLNMk2BuCNfQ3hOY5ozIVCi5GhFhKanUHLSTpUBI5aybirHUtFUMqc3ZiOdhrLnLsGEG+SMRsnyO4mEIo5njDKTZoxSCMMRYm8sKGgv0lbhwNk3HC8OovoOQA8zJMojRZJmb4Z1qp5Ml9HU7weU9AqqlZBiKBurbxxB4gjgRPK6lUAHhcfOW3Z7PqmGa6+JDbapk6OP0PWVwZuDp9Ec+HmrXZtka86DaT4WpSxS95h2s34qbaMp6j9RpIXBBswses9KLTVo82UWtMNw1aWFN5RU3sbj2h1KvGAWgaO2oElWSCpBQbCCZG1Mf4JjO8nC81GG1MPf8TehgGIyim/xbTdGdiPa9pYF40tCAqf/wAWkuioo8gBCcGzUdF1T8h3Dy5QkmRtNRgsY+mRrcHkQf0mc7WUVxainr3YNyBptf8AyWTLGd2JuKDyZkW7PKAAq2AFgByg1bJxTGo9JtXsJQ57jqNJS9ZwByv4j5CBxRlJlHSYLdibKOegAmC7ddsO8+6pHwD/ANup6QXtd2xNYlKXhTdb+sxTsSbk3POTbvXkUSrfmNY31iiihAKcnYpjHIp2KYxd0m+6XoP1MavnIwbU1HT+s4jTmo6bCgZ2mxv7SDbklJtbwNDJhqPawk6N+sA2/ENefLpCKdQc5NodMN29N3OFo4J4SuR+R+klpVD8zqPMxGh0yzRwBYHh9JOlTQ87SsokkbuBuZNSrHlvG/6QUGy4pVeF7+e/dFh6xAF9elh8oPTOt41H2hx4g8Dobem4RKHs0OVY11YMrMrC9mFgbn6iaRPtBRHSjjKRIewWvTA0J0G2n6r7TFYSqRuN9OfiNt8p+19bSm4bdrbj4TcSmKcovRPJCMls9yw9GlXXbw9ZXXUeFr2I0II3g9DOfs7LvB8xPIcBi3UVXpsVZX8Lhitu8VCBp1Pylll/2gY+jpVZKyg/6yBTbo6kfMGdUPFK6kjln4V9xZ6cHkgrTHYT7S8M4HfYd6ZI1KFaijW3Q/KWtHtXl77sSFO61QNT182FpeOaD6ZCWGa8i/FeLvpW0sdh3+DFUm/lqIf1ku0vCov/AJCUtE2mg3vZzvZXvWUb6i+4glfN6KfFXQf9wm0amXRqxhqzI4ztvg6e/EKTyVgZn8w+1CkulNGY87WHzgc4rzGWOT8j0pqsrMyz2jRF3qKOl9faeOZj9oeKrXC+Bdba6n0EzGKxdWq3jqE3vpc6/wB6ycsy8ikcL8z0rtF9poF1w4ufzHU+3D1nmmaZxWxDbVRyb9b/AOIJVo+Y8oqdGwPPjuP98ZNzvsqoKL0gG3CcIk1WnZrecd3HL+/71j2JxBoo/ZnLQiUctOWjooTDYp20UxiwJ8KfyicDTkUiWJAZKkUUVjImB13cD9RJFP8AfpOxRByVDu09fSEU7Dffj+sUUVhCqdYC2nG3QX0ncOeA4ae3+J2KIx0GU3O++vvuuJG9cBxrceK/C2lwRp0nYoqCSriXADLsm5tqDe2u+C58hNI3I5jZUr7kk3+H6RRQrsz6JcsxJKbOyGJp0XAJsC63XX2B9JW4vE3OyUF9q4VrFWN+Gmg3xRQpLkzNviiVWDAsOtxyOt+E6Qd45kxRSctMpHaGbAu2nAa+/wDSRFBwA47haKKAIO4uPWDtTHL5dYopVCMb3c73UUUaxKG4ahqdNOJud/lJGS2otffa2+3Dpviimb2CtHa9Aa6/5jFChbm+tt+uu6KKGGwS0BZgLbL7xf3E5wItxI36zsUsuiXmwWvTsd+/+/0jJyKUXRJ9jSJwxRRhWcvFFFCA/9k=", rating: 4.4, reviews: 298 },
  { id: 19, name: "Tea", price: 90, discount: 10, unit: "250 g", category: "Drinks", image: "https://cdn-icons-png.flaticon.com/128/6086/6086675.png", rating: 4.2, reviews: 212 },
  { id: 20, name: "Water Bottle", price: 25, discount: 0, unit: "500 ml", category: "Drinks", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTt6CqqBqPKCEET_DetnTA8_BYia_WC6RUgnA&s", rating: 4.6, reviews: 156 },
  
  // 🧼 Household
  { id: 21, name: "Detergent", price: 180, discount: 15, unit: "1 kg", category: "Household", image: "data:image/jpeg;base64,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", rating: 4.3, reviews: 289 },
  { id: 22, name: "Dishwash Liquid", price: 90, discount: 0, unit: "500 ml", category: "Household", image: "data:image/jpeg;base64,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", rating: 4.2, reviews: 154 },
  { id: 23, name: "Tissue Roll", price: 60, discount: 10, unit: "4 roll", category: "Household", image: "data:image/jpeg;base64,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", rating: 4.4, reviews: 198 },
  { id: 24, name: "Soap", price: 50, discount: 0, unit: "100 g", category: "Household", image: "data:image/jpeg;base64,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", rating: 4.1, reviews: 121 },
  
  // 🐶 Pet Care
  { id: 25, name: "Dog Food", price: 350, discount: 10, unit: "2 kg", category: "Pet Care", image: "data:image/jpeg;base64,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", rating: 4.4, reviews: 167 },
  { id: 26, name: "Cat Food", price: 300, discount: 5, unit: "1.5 kg", category: "Pet Care", image: "data:image/jpeg;base64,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", rating: 4.3, reviews: 134 },
  { id: 27, name: "Pet Shampoo", price: 200, discount: 12, unit: "200 ml", category: "Pet Care", image: "data:image/jpeg;base64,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", rating: 4.2, reviews: 98 },
  { id: 28, name: "Dog Treats", price: 120, discount: 15, unit: "150 g", category: "Pet Care", image: "data:image/jpeg;base64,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", rating: 4.5, reviews: 176 },
  
  // 💄 Beauty & Personal Care
  { id: 29, name: "Face Wash", price: 150, discount: 20, unit: "100 ml", category: "Beauty & Personal Care", image: "data:image/jpeg;base64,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", rating: 4.4, reviews: 342 },
  { id: 30, name: "Moisturizer", price: 250, discount: 15, unit: "50 ml", category: "Beauty & Personal Care", image: "data:image/jpeg;base64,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", rating: 4.5, reviews: 289 },
  { id: 31, name: "Toothpaste", price: 80, discount: 10, unit: "100 g", category: "Beauty & Personal Care", image: "data:image/jpeg;base64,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", rating: 4.3, reviews: 267 },
  { id: 32, name: "Shampoo", price: 180, discount: 12, unit: "200 ml", category: "Beauty & Personal Care", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcTfO1M9zr_EbN9m7B6AMuFi_CZY7X1fgMOrhcr5Z-0NnJw3adEHwFUH1OGMbnMyYvdzCVdsfvDpfhd91MHFK1Xs6Z2yTtCrrDQZGQxrRyMqCfp2jUqBA3y3Pw", rating: 4.4, reviews: 298 },
  { id: 33, name: "Conditioner", price: 180, discount: 12, unit: "200 ml", category: "Beauty & Personal Care", image: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcT1tDoBJyMasZbTEhlr2gKfYw8Vb0UYCqncyiwbBC24YElvothTHBBFRX6U9G0siUG2X5zM7ByGOjuAornveOf4wYmGJRrCdaHtR5QjBGxpKvYDW1P08otCiQ", rating: 4.3, reviews: 245 },
  
  // 🏋️ Sports & Fitness
  { id: 34, name: "Protein Powder", price: 450, discount: 18, unit: "1 kg", category: "Sports & Fitness", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQjjHaRV-kFvvQd_gzRYj1aDhnr6lnKEfX98weBiebd5ICjYZV8nBuir_YT007w-CzAzrO1Y40M6HFhwKoaVb8jPM5E5TOh5NIijtCOyeP1LdOIivmhaJEl", rating: 4.4, reviews: 312 },
  { id: 35, name: "Energy Bar", price: 40, discount: 0, unit: "50 g", category: "Sports & Fitness", image: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcRT9uzAPcjQFv1nbgIc3sw1mMAf-lsx0-XXRC-qp_Y3nVlD02NrvwNeO0DXEVa-217v_OPe1TFGvCCtS5XrSvb5rYpCRRqQqa9QpsXDZfGNOdiE3LFvbyQR", rating: 4.2, reviews: 165 },
  { id: 36, name: "Sports Bottle", price: 350, discount: 20, unit: "1 pc", category: "Sports & Fitness", image: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcRHMUJFDeBwF8MQHhgFX_ZeFTCNkBsFkb2UyjGHTSkzoOLjBJS567_tQGiSnggmiMBwGX7WthMEe7LYQLsWqCPk86Up7wtlb9RzLYtskmhzeqpH-axPg7ULyg", rating: 4.5, reviews: 234 },
  
  // 👶 Baby Care
  { id: 37, name: "Baby Diapers", price: 280, discount: 10, unit: "30 pcs", category: "Baby Care", image: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQ3lS_dxW3RuPJ7VSev6OIG45KqztmzAMGDEoyE8dG-CzAhtIQrAYegTqDD1AtCInJT1HRkn-qComM73IWKD-dy6Re-mCvS_JcNBspA1qswqXth873bCUFZRg", rating: 4.5, reviews: 398 },
  { id: 38, name: "Baby Wipes", price: 120, discount: 5, unit: "80 pcs", category: "Baby Care", image: "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTlhh5U-6xqsHt_GNM8YKYylpGkhxu1l3u40RsTz67EZoeWlOUaZjv4Ne4c4xO_XLj8ZoNgOk2Ey32Q6EqL0iyCX5GdAzWVd2On8CXwNfLkC_w8Yh5epadN", rating: 4.4, reviews: 267 },
  { id: 39, name: "Baby Powder", price: 150, discount: 12, unit: "200 g", category: "Baby Care", image: "https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcR9WDB5Ypd6IdMGlQqn0xFe1B-He7NCUMpFpSS3qCweTosG6yRQT_rD9Hh1fv2XkJtDk0TXFxD5vIrnUe7m-MB4nNZSUQxLKoh_W_5UxR2oBqJyyTSs15bL", rating: 4.3, reviews: 189 },
  
//   // 🎒 Accessories & Utilities
//   { id: 40, name: "Phone Charger", price: 300, discount: 25, unit: "1 pc", category: "Accessories & Utilities", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.2, reviews: 401 },
//   { id: 41, name: "USB Cable", price: 100, discount: 15, unit: "1 m", category: "Accessories & Utilities", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.3, reviews: 278 },
//   { id: 42, name: "Headphones", price: 800, discount: 30, unit: "1 pc", category: "Accessories & Utilities", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.4, reviews: 512 },
//   { id: 43, name: "Power Bank", price: 1200, discount: 20, unit: "10000 mAh", category: "Accessories & Utilities", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.5, reviews: 623 },
//   { id: 44, name: "Screen Protector", price: 150, discount: 25, unit: "1 pc", category: "Accessories & Utilities", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.1, reviews: 189 },
  
//   // 🧳 Travel & Outdoor
//   { id: 45, name: "Backpack", price: 800, discount: 15, unit: "1 pc", category: "Travel & Outdoor", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.3, reviews: 234 },
//   { id: 46, name: "Water Flask", price: 500, discount: 20, unit: "1 L", category: "Travel & Outdoor", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.4, reviews: 178 },
//   { id: 47, name: "Travel Kit", price: 400, discount: 18, unit: "1 set", category: "Travel & Outdoor", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.2, reviews: 145 },
  
//   // 🎓 Books & Stationery
//   { id: 48, name: "Notebook", price: 80, discount: 10, unit: "200 pages", category: "Books & Stationery", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.4, reviews: 167 },
//   { id: 49, name: "Pen Set", price: 150, discount: 15, unit: "10 pcs", category: "Books & Stationery", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.3, reviews: 201 },
//   { id: 50, name: "Pencil", price: 20, discount: 0, unit: "1 pc", category: "Books & Stationery", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.1, reviews: 78 },
  
//   // 🏠 Home & Kitchen
//   { id: 51, name: "Knife Set", price: 500, discount: 20, unit: "3 pcs", category: "Home & Kitchen", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.5, reviews: 312 },
//   { id: 52, name: "Mixing Bowl", price: 200, discount: 10, unit: "1 set", category: "Home & Kitchen", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.3, reviews: 156 },
//   { id: 53, name: "Cooking Spoon", price: 100, discount: 5, unit: "1 pc", category: "Home & Kitchen", image: "https://cdn-icons-png.flaticon.com/512/924/924514.png", rating: 4.2, reviews: 98 }
];




const productsContainer = document.getElementById("products");

let currentCategory = 'All';
let currentQuery = '';
let currentSort = '';

function debounce(fn, wait = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

function renderProducts(selectedCategory = currentCategory, query = currentQuery, sortBy = currentSort) {
  productsContainer.innerHTML = "";

  const byCategory =
    selectedCategory === "All"
      ? products
      : products.filter(p => p.category === selectedCategory);

  const q = (query || '').trim().toLowerCase();
  let filteredProducts = q
    ? byCategory.filter(p => (p.name + ' ' + p.unit + ' ' + p.category).toLowerCase().includes(q))
    : byCategory;

  // Apply sorting
  if (sortBy === 'price-asc') {
    filteredProducts = filteredProducts.sort((a, b) => {
      const priceA = a.price - (a.price * a.discount) / 100;
      const priceB = b.price - (b.price * b.discount) / 100;
      return priceA - priceB;
    });
  } else if (sortBy === 'price-desc') {
    filteredProducts = filteredProducts.sort((a, b) => {
      const priceA = a.price - (a.price * a.discount) / 100;
      const priceB = b.price - (b.price * b.discount) / 100;
      return priceB - priceA;
    });
  } else if (sortBy === 'discount') {
    filteredProducts = filteredProducts.sort((a, b) => b.discount - a.discount);
  }

  if (filteredProducts.length === 0) {
    productsContainer.innerHTML = `<p class="no-results">No products found for “${query}”.</p>`;
    return;
  }

  filteredProducts.forEach(product => {
    const finalPrice =
      product.price - (product.price * product.discount) / 100;

    const card = document.createElement("div");
    card.className = "product-card";

    // Highlight matching text in name
    const highlightedName = q ? highlightText(product.name, q) : product.name;

    // Check if item is in cart
    const cartItem = cart.find(p => p.id === product.id);
    const inCart = !!cartItem;

    card.innerHTML = `
      ${product.discount ? `<div class="badge">${product.discount}% OFF</div>` : ''}
      <img src="${product.image}" class="product-img" alt="${product.name}" loading="lazy" />
      <h4>${highlightedName}</h4>
      <p class="unit">${product.unit}</p>
      ${
        product.discount
          ? `<div class="price-wrap"><span class="old-price">₹${product.price}</span><span class="price"> ₹${finalPrice}</span></div>`
          : `<span class="price">₹${product.price}</span>`
      }
      ${inCart
        ? `<div class="product-controls">
             <button class="product-qty-btn" data-id="${product.id}" data-action="dec" aria-label="Decrease">−</button>
             <span class="product-qty-display">${cartItem.qty}</span>
             <button class="product-qty-btn" data-id="${product.id}" data-action="inc" aria-label="Increase">+</button>
           </div>`
        : `<button class="add-btn" data-id="${product.id}" aria-label="Add ${product.name} to cart">Add</button>`
      }
    `;

    productsContainer.appendChild(card);
  });
}

function highlightText(text, query) {
  const q = query.trim().toLowerCase();
  const regex = new RegExp(`(${q})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

const categoryCards = document.querySelectorAll(".category-card");

categoryCards.forEach(card => {
  card.addEventListener("click", () => {
    const category = card.dataset.category;
    currentCategory = category;
    categoryCards.forEach(c => {
      c.classList.remove("active");
      c.setAttribute('aria-selected','false');
    });
    card.classList.add("active");
    card.setAttribute('aria-selected','true');
    renderProducts(currentCategory, currentQuery, currentSort);
  });
});

// ============= SEARCH SUGGESTIONS =============
function showSearchSuggestions(query) {
  const suggestionsContainer = document.getElementById('search-suggestions');
  const suggestionsList = document.getElementById('suggestions-list');
  
  if (!query.trim()) {
    suggestionsContainer.hidden = true;
    return;
  }

  // Filter products by name or category matching the query
  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.category.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 6); // Show max 6 suggestions

  if (filtered.length === 0) {
    suggestionsList.innerHTML = '<div class="suggestion-item no-results">No products found</div>';
    suggestionsContainer.hidden = false;
    return;
  }

  suggestionsList.innerHTML = filtered.map(product => {
    const finalPrice = product.price - (product.price * product.discount) / 100;
    const discount = product.discount ? `<span class="discount-badge">${product.discount}%</span>` : '';
    return `
      <div class="suggestion-item" role="option" data-id="${product.id}">
        <img src="${product.image}" alt="${product.name}" class="suggestion-img">
        <div class="suggestion-info">
          <div class="suggestion-name">${product.name}</div>
          <div class="suggestion-price">
            <span class="price">₹${Math.round(finalPrice)}</span>
            ${product.price !== finalPrice ? `<span class="old-price">₹${product.price}</span>` : ''}
            ${discount}
          </div>
        </div>
      </div>
    `;
  }).join('');

  suggestionsContainer.hidden = false;

  // Add click handlers to suggestions
  document.querySelectorAll('.suggestion-item:not(.no-results)').forEach(item => {
    item.addEventListener('click', () => {
      const productId = parseInt(item.dataset.id);
      const product = products.find(p => p.id === productId);
      if (product) {
        document.getElementById('search').value = product.name;
        addToCart(productId);
        suggestionsContainer.hidden = true;
      }
    });
  });
}

// Search handling
const searchInput = document.getElementById('search');
if (searchInput) {
  const doSearch = debounce(() => {
    const query = searchInput.value.trim();
    currentQuery = query;
    showSearchSuggestions(query);
    renderProducts(currentCategory, currentQuery, currentSort);
  }, 300);

  const doShowSuggestions = debounce(() => {
    showSearchSuggestions(searchInput.value.trim());
  }, 200);

  searchInput.addEventListener('input', doShowSuggestions);
  
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      currentQuery = searchInput.value.trim();
      renderProducts(currentCategory, currentQuery, currentSort);
      document.getElementById('search-suggestions').hidden = true;
    }
  });

  // Hide suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper') && !e.target.closest('.search-suggestions')) {
      document.getElementById('search-suggestions').hidden = true;
    }
  });

  // Show suggestions on focus if there's text
  searchInput.addEventListener('focus', () => {
    if (searchInput.value.trim()) {
      showSearchSuggestions(searchInput.value.trim());
    }
  });
}


let cart = [];
let cartCount = 0;

// localStorage persistence
function saveCartToStorage() {
  localStorage.setItem('blinkit_cart', JSON.stringify(cart));
  localStorage.setItem('blinkit_cartCount', cartCount.toString());
}

function loadCartFromStorage() {
  const savedCart = localStorage.getItem('blinkit_cart');
  const savedCount = localStorage.getItem('blinkit_cartCount');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    cartCount = savedCount ? Number(savedCount) : cart.reduce((sum, item) => sum + item.qty, 0);
  }
}

function addToCart(productId) {
  const item = cart.find(p => p.id === productId);
  const product = products.find(p => p.id === productId);

  if (item) {
    item.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  cartCount++;
  updateCartCountDisplay();
  saveCartToStorage();
  renderProducts(currentCategory, currentQuery, currentSort);
  renderCart();
  showToast(`${product.name} added to cart!`, 'success');
}

function showToast(message, type = 'info', duration = 2500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toast.setAttribute('role', 'status');

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function updateCartCountDisplay() {
  const badge = document.querySelector(".cart-badge");
  if (badge) badge.textContent = cartCount;
}

const cartDrawer = document.getElementById("cart-drawer");
const cartItemsContainer = document.getElementById("cart-items");
const cartButton = document.querySelector(".cart-button");

function renderCart() {
  if (!cartItemsContainer) return;
  cartItemsContainer.innerHTML = "";
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p class='bill-row empty'>Your cart is empty</p>";
    renderBillDetails();
    return;
  }
  cart.forEach(item => {
    const finalPrice = item.price - (item.price*item.discount)/100;
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <div class="unit">${item.unit} · ₹${finalPrice}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-id="${item.id}" data-action="dec" aria-label="Decrease quantity">−</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" data-id="${item.id}" data-action="inc" aria-label="Increase quantity">+</button>
      </div>
    `;
    cartItemsContainer.appendChild(div);
  });
  renderBillDetails();
}

function calculateBillDetails() {
  const itemsTotal = cart.reduce((sum, item) => {
    const finalPrice = item.price - (item.price * item.discount) / 100;
    return sum + (finalPrice * item.qty);
  }, 0);

  let promoDiscount = 0;
  if (appliedPromo) {
    promoDiscount = appliedPromo.type === 'percentage' 
      ? (itemsTotal * appliedPromo.discount) / 100
      : appliedPromo.discount;
  }

  const afterPromo = itemsTotal - promoDiscount;
  const deliveryCharge = cart.length > 0 ? 25 : 0;
  const handlingCharge = cart.length > 0 ? 2 : 0;
  const smallCartCharge = afterPromo < 100 && cart.length > 0 ? 20 : 0;

  const grandTotal = afterPromo + deliveryCharge + handlingCharge + smallCartCharge;

  return {
    itemsTotal,
    promoDiscount,
    afterPromo,
    deliveryCharge,
    handlingCharge,
    smallCartCharge,
    grandTotal
  };
}

function renderBillDetails() {
  const billDetails = document.getElementById('bill-details');
  if (!billDetails) return;

  if (cart.length === 0) {
    billDetails.innerHTML = '';
    return;
  }

  const { itemsTotal, promoDiscount, afterPromo, deliveryCharge, handlingCharge, smallCartCharge, grandTotal } = calculateBillDetails();

  billDetails.innerHTML = `
    <div class="bill-row">
      <span>Items total</span>
      <span>₹${itemsTotal}</span>
    </div>
    ${promoDiscount > 0 ? `<div class="bill-row promo"><span>Promo discount (${appliedPromo.code})</span><span>-₹${promoDiscount.toFixed(0)}</span></div>` : ''}
    ${deliveryCharge > 0 ? `<div class="bill-row"><span>Delivery charge</span><span>₹${deliveryCharge}</span></div>` : ''}
    ${handlingCharge > 0 ? `<div class="bill-row"><span>Handling charge</span><span>₹${handlingCharge}</span></div>` : ''}
    ${smallCartCharge > 0 ? `<div class="bill-row"><span>Small cart charge</span><span>₹${smallCartCharge}</span></div>` : ''}
    <div class="bill-row total">
      <span>Grand total</span>
      <span>₹${grandTotal}</span>
    </div>
  `;
}

document.addEventListener("click", (e) => {
  if (e.target.matches(".cart-button") || e.target.closest(".cart-button")) {
    openCart();
  }
  if (e.target.matches(".cart-close") || e.target.closest(".cart-close")) {
    closeCart();
  }
  if (e.target.matches(".qty-btn")) {
    const id = Number(e.target.dataset.id);
    const action = e.target.dataset.action;
    const item = cart.find(p => p.id === id);
    if (!item) return;
    if (action === "inc") {
      item.qty++;
      cartCount++;
    } else if (action === "dec") {
      item.qty--;
      cartCount--;
      if (item.qty <= 0) {
        cart = cart.filter(p => p.id !== id);
      }
    }
    updateCartCountDisplay();
    saveCartToStorage();
    renderProducts(currentCategory, currentQuery, currentSort);
    renderCart();
  }
  if (e.target.matches('.product-qty-btn')) {
    const id = Number(e.target.dataset.id);
    const action = e.target.dataset.action;
    const item = cart.find(p => p.id === id);
    if (!item) return;
    if (action === "inc") {
      item.qty++;
      cartCount++;
    } else if (action === "dec") {
      item.qty--;
      cartCount--;
      if (item.qty <= 0) {
        cart = cart.filter(p => p.id !== id);
      }
    }
    updateCartCountDisplay();
    saveCartToStorage();
    renderProducts(currentCategory, currentQuery, currentSort);
    renderCart();
  }
  if (e.target.matches('.add-btn')) {
    const id = Number(e.target.dataset.id);
    addToCart(id);
    const card = e.target.closest('.product-card');
    if (card) {
      card.classList.add('added');
      setTimeout(() => card.classList.remove('added'), 600);
    }
  }
});

function openCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  if (cartButton) cartButton.setAttribute("aria-expanded", "true");
  const focusable = cartDrawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusable.length) focusable[0].focus();
  document.addEventListener("keydown", handleKeyDown);
}

function closeCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  if (cartButton) cartButton.setAttribute("aria-expanded", "false");
  if (cartButton) cartButton.focus();
  document.removeEventListener("keydown", handleKeyDown);
}

function handleKeyDown(e) {
  if (e.key === "Escape") {
    closeCart();
    return;
  }
  if (e.key === "Tab") {
    const focusable = Array.from(cartDrawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length -1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

// Sort handling
const sortSelect = document.getElementById('sort');
if (sortSelect) {
  sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderProducts(currentCategory, currentQuery, currentSort);
  });
}

// initial render
loadCartFromStorage();
loadWishlistFromStorage();
updateCartCountDisplay();
renderProducts();
renderRecommendations();

// ============= ADVANCED FILTERS =============
const priceFilter = document.getElementById('price-filter');
const priceDisplay = document.getElementById('price-display');
if (priceFilter) {
  priceFilter.addEventListener('input', (e) => {
    currentPriceFilter = Number(e.target.value);
    priceDisplay.textContent = `₹${currentPriceFilter}`;
    renderProducts(currentCategory, currentQuery, currentSort);
  });
}

const discountFilter = document.getElementById('discount-filter');
const discountDisplay = document.getElementById('discount-display');
if (discountFilter) {
  discountFilter.addEventListener('input', (e) => {
    currentDiscountFilter = Number(e.target.value);
    discountDisplay.textContent = `${currentDiscountFilter}%`;
    renderProducts(currentCategory, currentQuery, currentSort);
  });
}

// ============= PROMO CODE INPUT =============
const applyPromoBtn = document.getElementById('apply-promo');
const promoCodeInput = document.getElementById('promo-code');
if (applyPromoBtn) {
  applyPromoBtn.addEventListener('click', () => {
    const code = promoCodeInput.value.trim();
    if (code) {
      applyPromoCode(code);
      promoCodeInput.value = '';
    }
  });
}

// ============= WISHLIST & PRODUCT DETAIL EVENTS =============
document.addEventListener("click", (e) => {
  // Wishlist button in header
  if (e.target.matches('.wishlist-button') || e.target.closest('.wishlist-button')) {
    openWishlistModal();
  }

  // Orders button in header
  if (e.target.matches('.orders-button') || e.target.closest('.orders-button')) {
    openOrdersModal();
  }

  // Modal close button
  if (e.target.matches('.modal-close') || e.target.closest('.modal-close')) {
    const modal = e.target.closest('.modal-drawer');
    if (modal) {
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  // Wishlist toggle
  if (e.target.matches('.wishlist-icon') || e.target.closest('.wishlist-icon')) {
    const btn = e.target.matches('.wishlist-icon') ? e.target : e.target.closest('.wishlist-icon');
    const id = Number(btn.dataset.id);
    const inWishlist = wishlist.find(p => p.id === id);
    if (inWishlist) {
      removeFromWishlist(id);
    } else {
      addToWishlist(id);
    }
  }

  // Remove from wishlist
  if (e.target.matches('.btn-remove')) {
    const id = Number(e.target.dataset.id);
    removeFromWishlist(id);
  }

  // Add to cart from wishlist
  if (e.target.matches('.add-to-cart-from-wishlist')) {
    const id = Number(e.target.dataset.id);
    addToCart(id);
  }

  // Product detail
  if (e.target.matches('.product-detail-btn')) {
    const id = Number(e.target.dataset.id);
    addToRecentlyViewed(id);
    openProductModal(id);
  }

  // Modal outside click
  if (e.target.matches('.modal')) {
    e.target.setAttribute('aria-hidden', 'true');
  }

  // Checkout button click
  if (e.target.matches('.checkout-btn')) {
    if (cart.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }
    openCheckout();
  }

  // Checkout close button
  if (e.target.matches('.checkout-close') || e.target.closest('.checkout-close')) {
    closeCheckout();
  }

  // Checkout step navigation
  if (e.target.matches('#next-payment')) {
    if (validateAddressForm()) {
      goToStep('payment');
    }
  }

  if (e.target.matches('#next-summary')) {
    goToStep('summary');
    populateSummary();
  }

  if (e.target.matches('#back-address')) {
    goToStep('address');
  }

  if (e.target.matches('#back-payment')) {
    goToStep('payment');
  }

  if (e.target.matches('#place-order')) {
    placeOrder();
  }

  // Success modal continue button
  if (e.target.matches('#continue-shopping')) {
    closeSuccess();
    closeCheckout();
    cart = [];
    cartCount = 0;
    saveCartToStorage();
    updateCartCountDisplay();
    renderCart();
    renderProducts();
    renderRecentlyViewed();
  }
});

// ============= CHECKOUT FUNCTIONALITY =============

let checkoutData = {
  address: {},
  payment: 'upi',
  orderId: null
};

function openCheckout() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.setAttribute('aria-hidden', 'false');
    resetCheckout();
  }
}

function closeCheckout() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.setAttribute('aria-hidden', 'true');
  }
}

function closeSuccess() {
  const modal = document.getElementById('success-modal');
  if (modal) {
    modal.setAttribute('aria-hidden', 'true');
  }
}

function resetCheckout() {
  checkoutData = {
    address: {},
    payment: 'upi',
    orderId: null
  };
  goToStep('address');
  document.getElementById('address-form').reset();
}

function goToStep(stepName) {
  // Update step indicators
  document.querySelectorAll('.step').forEach(step => {
    step.classList.remove('active');
    if (step.dataset.step === stepName) {
      step.classList.add('active');
    }
  });

  // Update step content
  document.querySelectorAll('.checkout-step').forEach(step => {
    step.classList.remove('active');
  });
  const activeStep = document.getElementById(`step-${stepName}`);
  if (activeStep) {
    activeStep.classList.add('active');
  }
}

function validateAddressForm() {
  const form = document.getElementById('address-form');
  if (!form.checkValidity()) {
    showToast('Please fill all required fields', 'error');
    return false;
  }

  const formData = new FormData(form);
  checkoutData.address = {
    fullname: formData.get('fullname'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    city: formData.get('city'),
    pincode: formData.get('pincode')
  };

  return true;
}

function populateSummary() {
  // Populate address
  const addressText = `${checkoutData.address.fullname}, ${checkoutData.address.phone}\n${checkoutData.address.address}\n${checkoutData.address.city} - ${checkoutData.address.pincode}`;
  document.getElementById('summary-address').textContent = addressText;

  // Populate payment method
  const paymentMethod = document.querySelector('input[name="payment"]:checked').parentElement.querySelector('.payment-card span').textContent;
  document.getElementById('summary-payment').textContent = paymentMethod;
  checkoutData.payment = document.querySelector('input[name="payment"]:checked').value;

  // Populate items
  const itemsContainer = document.getElementById('summary-items');
  itemsContainer.innerHTML = '';
  cart.forEach(item => {
    const finalPrice = item.price - (item.price * item.discount) / 100;
    const itemDiv = document.createElement('div');
    itemDiv.className = 'summary-item';
    itemDiv.innerHTML = `
      <span>${item.name} x${item.qty}</span>
      <span>₹${(finalPrice * item.qty).toFixed(0)}</span>
    `;
    itemsContainer.appendChild(itemDiv);
  });

  // Populate bill details
  const billDetails = calculateBillDetails();
  document.getElementById('summary-items-total').textContent = `₹${billDetails.itemsTotal.toFixed(0)}`;
  
  if (billDetails.promoDiscount > 0) {
    document.getElementById('summary-promo-row').style.display = 'flex';
    document.getElementById('summary-promo').textContent = `-₹${billDetails.promoDiscount.toFixed(0)}`;
  } else {
    document.getElementById('summary-promo-row').style.display = 'none';
  }

  document.getElementById('summary-delivery').textContent = `₹${billDetails.deliveryCharge}`;
  document.getElementById('summary-handling').textContent = `₹${billDetails.handlingCharge}`;

  if (billDetails.smallCartCharge > 0) {
    document.getElementById('summary-small-cart-row').style.display = 'flex';
    document.getElementById('summary-small-cart').textContent = `₹${billDetails.smallCartCharge}`;
  } else {
    document.getElementById('summary-small-cart-row').style.display = 'none';
  }

  document.getElementById('summary-total').textContent = `₹${billDetails.grandTotal.toFixed(0)}`;
}

function placeOrder() {
  // Generate order ID
  checkoutData.orderId = 'BLK' + Date.now().toString().slice(-8).toUpperCase();

  // Calculate estimated delivery time (10-30 mins from now)
  const orderTime = new Date();
  const deliveryMinutes = Math.floor(Math.random() * 20) + 10; // 10-30 mins
  const estimatedDeliveryTime = new Date(orderTime.getTime() + deliveryMinutes * 60000);

  // Save to order history
  const billDetails = calculateBillDetails();
  saveOrderToHistory(checkoutData.orderId, {
    items: [...cart],
    address: checkoutData.address,
    payment: checkoutData.payment,
    total: billDetails.grandTotal,
    orderTime: orderTime,
    estimatedDeliveryTime: estimatedDeliveryTime,
    deliveryMinutes: deliveryMinutes
  });

  // Show success modal
  const successModal = document.getElementById('success-modal');
  const orderIdElement = document.getElementById('success-order-id');
  
  if (successModal && orderIdElement) {
    orderIdElement.textContent = `Order ID: ${checkoutData.orderId}`;
    successModal.setAttribute('aria-hidden', 'false');
  }

  // Log order (in real app, this would send to server)
  console.log('Order placed:', {
    orderId: checkoutData.orderId,
    items: cart,
    address: checkoutData.address,
    payment: checkoutData.payment,
    timestamp: new Date().toISOString(),
    estimatedDelivery: estimatedDeliveryTime.toLocaleString()
  });

  showToast('Order placed successfully!', 'success');
}

// ============= ORDER HISTORY =============
let orderHistory = [];

function saveOrderToHistory(orderId, orderData) {
  const orderTime = orderData.orderTime || new Date();
  const estimatedDeliveryTime = orderData.estimatedDeliveryTime || new Date(orderTime.getTime() + (10 + Math.random() * 20) * 60000);
  const deliveryMinutes = orderData.deliveryMinutes || 15;
  
  const order = {
    orderId,
    items: orderData.items || cart,
    address: orderData.address,
    payment: orderData.payment,
    total: orderData.total || calculateBillDetails().grandTotal,
    timestamp: orderTime.toLocaleString(),
    orderTimeMs: orderTime.getTime(),
    estimatedDeliveryTime: estimatedDeliveryTime.toLocaleString(),
    estimatedDeliveryTimeMs: estimatedDeliveryTime.getTime(),
    deliveryMinutes: deliveryMinutes,
    status: 'Confirmed',
    deliveryStatus: 'Confirmed'
  };
  orderHistory.unshift(order);
  if (orderHistory.length > 50) orderHistory.pop();
  localStorage.setItem('blinkit_orders', JSON.stringify(orderHistory));
  updateOrdersCount();
}

function loadOrdersFromStorage() {
  const saved = localStorage.getItem('blinkit_orders');
  if (saved) orderHistory = JSON.parse(saved);
  updateOrdersCount();
}

function updateOrdersCount() {
  const el = document.querySelector('.orders-count');
  if (el) el.textContent = orderHistory.length;
}

function getDeliveryStatus(orderTimeMs, estimatedDeliveryTimeMs) {
  const now = new Date().getTime();
  const totalTime = estimatedDeliveryTimeMs - orderTimeMs;
  const elapsedTime = now - orderTimeMs;
  const progressPercent = Math.min((elapsedTime / totalTime) * 100, 100);
  
  let status, statusColor;
  if (now < orderTimeMs + totalTime * 0.25) {
    status = 'Confirmed';
    statusColor = '#fbbf24';
  } else if (now < orderTimeMs + totalTime * 0.5) {
    status = 'Preparing';
    statusColor = '#60a5fa';
  } else if (now < orderTimeMs + totalTime * 0.9) {
    status = 'On the way';
    statusColor = '#f97316';
  } else if (now < estimatedDeliveryTimeMs) {
    status = 'Arriving soon';
    statusColor = '#10b981';
  } else {
    status = 'Delivered';
    statusColor = '#10b981';
  }
  
  return { status, statusColor, progressPercent };
}

function getTimeRemaining(estimatedDeliveryTimeMs) {
  const now = new Date().getTime();
  const remaining = estimatedDeliveryTimeMs - now;
  
  if (remaining <= 0) return 'Delivered';
  
  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  
  if (minutes > 0) {
    return `Arriving in ${minutes}m ${seconds}s`;
  }
  return `Arriving in ${seconds}s`;
}

function renderOrdersHistory() {
  const container = document.getElementById('orders-items');
  if (!container) return;

  if (orderHistory.length === 0) {
    container.innerHTML = '<p class="empty-state">You have no orders yet. Start shopping!</p>';
    return;
  }

  container.innerHTML = orderHistory.map((order, index) => {
    const { status, statusColor, progressPercent } = getDeliveryStatus(order.orderTimeMs, order.estimatedDeliveryTimeMs);
    const timeRemaining = getTimeRemaining(order.estimatedDeliveryTimeMs);
    
    return `
      <div class="order-card" data-order-id="${order.orderId}">
        <div class="order-header">
          <div class="order-title">
            <span class="order-id">${order.orderId}</span>
            <span class="order-time">${order.timestamp}</span>
          </div>
          <span class="order-total">₹${order.total.toFixed(0)}</span>
        </div>
        
        <div class="order-items-count">
          <strong>${order.items.length}</strong> item(s)
        </div>
        
        <div class="delivery-section">
          <div class="delivery-status-badge" style="background: ${statusColor};">${status}</div>
          <div class="delivery-time-text">${timeRemaining}</div>
          
          <div class="delivery-progress">
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${progressPercent}%"></div>
            </div>
            <div class="progress-stages">
              <div class="stage" style="${progressPercent >= 0 ? 'color: #10b981;' : ''}">✓ Confirmed</div>
              <div class="stage" style="${progressPercent >= 25 ? 'color: #10b981;' : ''}">✓ Preparing</div>
              <div class="stage" style="${progressPercent >= 50 ? 'color: #10b981;' : ''}">✓ On the way</div>
              <div class="stage" style="${progressPercent >= 90 ? 'color: #10b981;' : ''}">✓ Delivered</div>
            </div>
          </div>
        </div>
        
        <button class="expand-order-btn" data-order-index="${index}" onclick="toggleOrderDetails(${index})">View Details</button>
        <div class="order-details-expanded" id="order-details-${index}" style="display: none;">
          <div class="details-section">
            <strong>Delivery Address:</strong>
            <p>${order.address.fullname}<br>${order.address.address}<br>${order.address.city} - ${order.address.pincode}<br>Phone: ${order.address.phone}</p>
          </div>
          <div class="details-section">
            <strong>Items:</strong>
            <ul class="order-items-list">
              ${order.items.map(item => `<li>${item.name} × ${item.qty} - ₹${((item.price - (item.price * item.discount) / 100) * item.qty).toFixed(0)}</li>`).join('')}
            </ul>
          </div>
          <div class="details-section">
            <strong>Payment Method:</strong>
            <p>${order.payment.toUpperCase()}</p>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  // Start countdown update
  updateOrderCountdowns();
}

function toggleOrderDetails(index) {
  const detailsDiv = document.getElementById(`order-details-${index}`);
  if (detailsDiv) {
    detailsDiv.style.display = detailsDiv.style.display === 'none' ? 'block' : 'none';
  }
}

function updateOrderCountdowns() {
  setInterval(() => {
    const cards = document.querySelectorAll('.order-card');
    cards.forEach((card, index) => {
      if (index < orderHistory.length) {
        const order = orderHistory[index];
        const { status, statusColor, progressPercent } = getDeliveryStatus(order.orderTimeMs, order.estimatedDeliveryTimeMs);
        const timeRemaining = getTimeRemaining(order.estimatedDeliveryTimeMs);
        
        const statusBadge = card.querySelector('.delivery-status-badge');
        const timeText = card.querySelector('.delivery-time-text');
        const progressFill = card.querySelector('.progress-fill');
        const stages = card.querySelectorAll('.stage');
        
        if (statusBadge) {
          statusBadge.textContent = status;
          statusBadge.style.background = statusColor;
        }
        if (timeText) timeText.textContent = timeRemaining;
        if (progressFill) progressFill.style.width = progressPercent + '%';
        
        stages.forEach((stage, stageIdx) => {
          if (stageIdx === 0 && progressPercent >= 0) stage.style.color = '#10b981';
          else if (stageIdx === 1 && progressPercent >= 25) stage.style.color = '#10b981';
          else if (stageIdx === 2 && progressPercent >= 50) stage.style.color = '#10b981';
          else if (stageIdx === 3 && progressPercent >= 90) stage.style.color = '#10b981';
        });
      }
    });
  }, 1000);
}

function openOrdersModal() {
  const modal = document.getElementById('orders-modal');
  if (modal) {
    modal.setAttribute('aria-hidden', 'false');
    renderOrdersHistory();
  }
}

function closeOrdersModal() {
  const modal = document.getElementById('orders-modal');
  if (modal) modal.setAttribute('aria-hidden', 'true');
}

// ============= RECENTLY VIEWED =============
function addToRecentlyViewed(productId) {
  if (!recentlyViewedProducts.includes(productId)) {
    recentlyViewedProducts.unshift(productId);
    if (recentlyViewedProducts.length > 8) recentlyViewedProducts.pop();
    localStorage.setItem('blinkit_recently_viewed', JSON.stringify(recentlyViewedProducts));
  }
}

function loadRecentlyViewedFromStorage() {
  const saved = localStorage.getItem('blinkit_recently_viewed');
  if (saved) recentlyViewedProducts = JSON.parse(saved);
}

function renderRecentlyViewed() {
  const section = document.getElementById('recently-viewed-section');
  const container = document.getElementById('recently-viewed-container');
  
  if (!container) return;

  const recentProducts = recentlyViewedProducts
    .map(id => products.find(p => p.id === id))
    .filter(p => p);

  if (recentProducts.length === 0) {
    if (section) section.style.display = 'none';
    return;
  }

  if (section) section.style.display = 'block';

  container.innerHTML = recentProducts.map(product => {
    const finalPrice = product.price - (product.price * product.discount) / 100;
    const inCart = !!cart.find(p => p.id === product.id);

    return `
      <div class="recently-viewed-item" onclick="addToCart(${product.id}); showToast('Added to cart!', 'success')">
        <img src="${product.image}" alt="${product.name}">
        <p>${product.name}</p>
        <p class="price">₹${finalPrice}</p>
      </div>
    `;
  }).join('');
}

// ============= WISHLIST MODAL TOGGLE =============
function openWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  if (modal) {
    modal.setAttribute('aria-hidden', 'false');
    renderWishlist();
  }
}

function closeWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  if (modal) modal.setAttribute('aria-hidden', 'true');
}

// ============= INITIALIZATION =============
loadCartFromStorage();
loadWishlistFromStorage();
loadOrdersFromStorage();
loadRecentlyViewedFromStorage();
renderProducts();
renderCart();
renderWishlist();
renderRecentlyViewed();
updateCartCountDisplay();
