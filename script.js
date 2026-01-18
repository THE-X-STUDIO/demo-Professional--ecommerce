// Product Data Generator
const generateProducts = () => {
    const categories = ["Marble Pattern", "Best Seller", "Pastel Series", "Clear Protection", "Matte Finish"];
    const products = [];
    for (let i = 1; i <= 30; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const price = 10 + Math.random() * 20;
        const hasOriginal = Math.random() > 0.5;
        const originalPrice = hasOriginal ? price + 5 + Math.random() * 10 : null;
        products.push({
            id: i,
            name: `${category.toLowerCase().split(' ')[0]} edition case ${i}`,
            price: parseFloat(price.toFixed(2)),
            originalPrice: originalPrice ? parseFloat(originalPrice.toFixed(2)) : null,
            category: category,
            image: `https://picsum.photos/seed/${i + 100}/600/600`,
            images: [
                `https://picsum.photos/seed/${i + 100}/600/600`,
                `https://picsum.photos/seed/${i + 200}/600/600`,
                `https://picsum.photos/seed/${i + 300}/600/600`,
                `https://picsum.photos/seed/${i + 400}/600/600`
            ],
            description: `Experience the perfect blend of style and protection with our ${category} series. Engineered with impact-resistant materials and a slim profile, this case offers 360-degree protection without the bulk. Perfect for daily use.`
        });
    }
    return products;
};

const products = generateProducts();
const categories = ["All Products", "Best Seller", "Marble Pattern", "Pastel Series", "Clear Protection", "Matte Finish"];

// UI State
let cart = [];
let activeCategory = "All Products";
let selectedProduct = null;
let currentModalQty = 1;

// DOM Elements
const productGrid = document.querySelector('.product-grid');
const categoryPills = document.querySelector('.pills-container');
const cartDrawer = document.querySelector('.cart-overlay');
const cartContent = document.querySelector('.cart-content');
const cartCountBadge = document.querySelector('.cart-count');
const cartFooter = document.querySelector('.cart-footer'); // Updated selector
const modalOverlay = document.querySelector('.modal-overlay');
const modalPanel = document.querySelector('.modal-panel');
const timerEl = document.getElementById('timer');

// Initialize
function init() {
    renderCategories();
    renderProducts();
    startFlashSale();
    setupEventListeners();
    initScrollAnimations();
    checkUrlHash();
}

// Renderers
function renderCategories() {
    categoryPills.innerHTML = categories.map(cat => `
        <button class="category-pill ${cat === activeCategory ? 'active' : ''}" onclick="setCategory('${cat}')">
            ${cat}
        </button>
    `).join('');
}

function renderProducts() {
    const filtered = activeCategory === "All Products"
        ? products
        : products.filter(p => p.category === activeCategory);

    productGrid.innerHTML = filtered.map(p => {
        const discount = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : null;
        const isLowStock = p.id % 7 === 0;
        return `
            <div class="product-card" onclick="openProduct(${p.id})">
                <div class="product-img-wrap">
                    <img src="${p.image}" alt="${p.name}" class="product-img" loading="lazy">
                    ${discount ? `<div class="product-discount">-${discount}%</div>` : ''}
                    ${isLowStock ? `<div class="low-stock-alert">Only 3 left!</div>` : ''}
                </div>
                <div class="product-info">
                    <h3 class="product-name">${p.name}</h3>
                    <div class="product-price-row">
                        <span class="product-price">$${p.price.toFixed(2)}</span>
                        <div class="quick-add">+</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Global functions for access from HTML
window.setCategory = (cat) => {
    activeCategory = cat;
    renderCategories();
    renderProducts();
    document.querySelector('.product-section').scrollIntoView({ behavior: 'smooth' });
};

window.openProduct = (id) => {
    selectedProduct = products.find(p => p.id === id);
    currentModalQty = 1;

    modalPanel.innerHTML = `
        <button class="close-panel" onclick="closeModal()">×</button>
        
        <!-- Left Column: Gallery -->
        <div class="modal-gallery">
            <img src="${selectedProduct.images[0]}" class="gallery-main-img" id="mainImage">
            <div class="gallery-thumbs">
                ${selectedProduct.images.map((img, idx) => `
                    <img src="${img}" class="gallery-thumb ${idx === 0 ? 'active' : ''}" onclick="changeMainImage('${img}', this)">
                `).join('')}
            </div>
        </div>

        <!-- Right Column: Info -->
        <div class="modal-info">
            <div class="breadcrumb">Home / Shop / Product Details</div>
            
            <h1 class="modal-title">${selectedProduct.name}</h1>
            
            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                <div class="product-badge">In Stock</div>
                <div class="modal-rating">
                    <span>★★★★☆</span>
                    <span style="color:#666;">4.8 (245 Reviews)</span>
                </div>
            </div>

            <div class="modal-price-row">
                <span class="modal-price">$${selectedProduct.price.toFixed(2)}</span>
                ${selectedProduct.originalPrice ? `<span class="modal-old-price">$${selectedProduct.originalPrice.toFixed(2)}</span>` : ''}
            </div>

            <p style="color:#555; line-height:1.6;">${selectedProduct.description} This serum is formulated with premium organic ingredients to ensure maximum hydration and glow.</p>

            <!-- Size Selector -->
            <div>
                <div class="option-label">Size/Volume</div>
                <div class="size-selector">
                    <div class="size-pill active" onclick="selectSize(this)">30ml</div>
                    <div class="size-pill" onclick="selectSize(this)">60ml</div>
                    <div class="size-pill" onclick="selectSize(this)">100ml</div>
                </div>
            </div>

            <!-- Actions -->
            <div class="action-row">
                <div class="quantity-stepper">
                    <button onclick="updateModalQty(-1)">-</button>
                    <span id="modalQtyDisplay">1</span>
                    <button onclick="updateModalQty(1)">+</button>
                </div>
                <button class="btn-add-cart" onclick="addToCartFromModal()">Add To Cart</button>
                <button class="btn-buy-now" onclick="addToCartFromModal(); openCart()">Buy Now</button>
            </div>

            <!-- Meta -->
            <div style="margin-top:20px; font-size:0.8rem; color:#888;">
                <p>SKU: GRF85648HGJ</p>
                <p>Categories: Skin Care, Serums, Vitamin C</p>
            </div>

            <!-- Tabs -->
            <div class="tabs-header">
                <div class="tab-btn active" onclick="switchTab('desc', this)">Description</div>
                <div class="tab-btn" onclick="switchTab('reviews', this)">Reviews</div>
            </div>

            <div class="tab-content active" id="tab-desc">
                <p style="color:#666; line-height:1.7;">
                    Our signature formula combines nature's most potent ingredients. 
                    Clinically proven to reduce fine lines and improve skin texture in just 2 weeks. 
                    Suitable for all skin types and dermatologically tested.
                </p>
            </div>

            <div class="tab-content" id="tab-reviews">
                <div class="review-stats">
                    <div class="big-rating">4.8</div>
                    <div style="flex:1;">
                        <div style="background:#eee; height:6px; border-radius:3px; margin-bottom:6px;"><div style="width:80%; height:100%; background:#fbbf24; border-radius:3px;"></div></div>
                        <div style="background:#eee; height:6px; border-radius:3px; margin-bottom:6px;"><div style="width:15%; height:100%; background:#fbbf24; border-radius:3px;"></div></div>
                        <div style="background:#eee; height:6px; border-radius:3px;"><div style="width:5%; height:100%; background:#fbbf24; border-radius:3px;"></div></div>
                    </div>
                </div>
                <div class="review-list">
                    <div class="review-item">
                        <div class="review-avatar"></div>
                        <div>
                            <div style="font-weight:600;">Kristin Watson</div>
                            <div style="font-size:0.8rem; color:#gold;">★★★★★</div>
                            <p style="font-size:0.9rem; margin-top:4px;">Absolutely love this product! Changed my routine completely.</p>
                        </div>
                    </div>
                    <div class="review-item">
                        <div class="review-avatar"></div>
                        <div>
                            <div style="font-weight:600;">Jenny Wilson</div>
                            <div style="font-size:0.8rem; color:#gold;">★★★★☆</div>
                            <p style="font-size:0.9rem; margin-top:4px;">Great texture and smell. Shipping was fast too.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    modalOverlay.classList.add('open');
};

// Modal Helpers
window.changeMainImage = (src, thumb) => {
    document.getElementById('mainImage').src = src;
    document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
};

window.selectSize = (el) => {
    document.querySelectorAll('.size-pill').forEach(p => p.classList.remove('active'));
    el.classList.add('active');
};

window.updateModalQty = (delta) => {
    currentModalQty += delta;
    if (currentModalQty < 1) currentModalQty = 1;
    document.getElementById('modalQtyDisplay').innerText = currentModalQty;
};

window.switchTab = (tabName, btn) => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(`tab-${tabName}`).classList.add('active');
};

window.closeModal = () => modalOverlay.classList.remove('open');

window.addToCartFromModal = () => {
    if (!selectedProduct) return;
    for (let i = 0; i < currentModalQty; i++) {
        addToCart(selectedProduct, false);
    }
    openCart();
    closeModal();
};

window.addToCart = (product, openDrawer = true) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
    if (openDrawer) openCart();
};

window.openCart = () => cartDrawer.classList.add('open');
window.closeCart = () => cartDrawer.classList.remove('open');

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountBadge.innerText = count;
    cartCountBadge.style.display = count > 0 ? 'flex' : 'none';

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    const goal = 50;
    const progress = Math.min(100, (subtotal / goal) * 100);
    const remaining = Math.max(0, goal - subtotal);

    document.querySelector('.progress-bar-fill').style.width = `${progress}%`;
    document.querySelector('.shipping-text').innerHTML = subtotal >= goal
        ? '🎉 <strong>FREE SHIPPING UNLOCKED!</strong>'
        : `Only <strong>$${remaining.toFixed(2)}</strong> away from Free Shipping`;

    if (cart.length === 0) {
        cartContent.innerHTML = '<div style="text-align:center; padding:50px; color:#888;">Your bag is empty.</div>';
        // Hide details in footer if empty
        cartFooter.innerHTML = '';
    } else {
        cartContent.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" class="cart-item-img">
                <div class="cart-item-info">
                    <div>
                        <h3 class="cart-item-name">${item.name}</h3>
                        <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                    </div>
                    <div class="quantity-controls">
                        <button onclick="changeQty(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQty(${item.id}, 1)">+</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Render Professional Footer
        cartFooter.innerHTML = `
            <div class="cart-summary-row">
                <span>Subtotal</span>
                <span>$${subtotal.toFixed(2)}</span>
            </div>
            <div class="cart-summary-row">
                <span>Shipping</span>
                <span>${subtotal >= goal ? 'Free' : '$10.00'}</span>
            </div>
            <div class="cart-summary-row">
                <span>Est. Taxes</span>
                <span>$${tax.toFixed(2)}</span>
            </div>
            <div class="cart-summary-row total">
                <span>Total</span>
                <span>$${(total + (subtotal >= goal ? 0 : 10)).toFixed(2)}</span>
            </div>
            <button class="checkout-btn">Checkout</button>
            <p class="cart-note">Secure Checkout • 30-Day Returns</p>
        `;
    }
}

window.changeQty = (id, delta) => {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== id);
    }
    updateCartUI();
};

function startFlashSale() {
    let seconds = 45 * 60;
    setInterval(() => {
        seconds--;
        if (seconds < 0) seconds = 45 * 60;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (timerEl) timerEl.innerText = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }, 1000);
}

function setupEventListeners() {
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.navbar');
        if (window.scrollY > 20) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
    });
}

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
}

function checkUrlHash() {
    if (window.location.hash) {
        const el = document.querySelector(window.location.hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
}

document.addEventListener('DOMContentLoaded', init);
