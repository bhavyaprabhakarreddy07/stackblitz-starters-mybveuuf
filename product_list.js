// product_list.js
import { db } from './firebase.js';
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

const productGrid = document.getElementById('productGrid');
const loadingMessage = document.getElementById('loadingMessage');

/**
 * Creates the HTML string for a single product card.
 * @param {object} product - Product data object from Firestore.
 * @returns {string} HTML string for the product card.
 */
function createProductCard(product) {
    return `
        <div class="product-card">
            <img src="${product.imageUrl || 'placeholder.jpg'}" alt="${product.name}" class="product-image" />
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-category">${product.category}</p>
                <p class="product-price">Rental: **₹${product.rentalPrice}** / 3 days</p>
                <p class="product-deposit">Deposit: ₹${product.deposit}</p>
                <a href="product_detail.html?id=${product.id}" class="btn add-to-cart-btn">View Details</a>
            </div>
        </div>
    `;
}

/**
 * Determines the filter (if any) from the URL query parameters.
 * @returns {string | null} The filter value (e.g., 'ethnic', 'party') or null.
 */
function getUrlFilter() {
    const urlParams = new URLSearchParams(window.location.search);
    const filter = urlParams.get('filter');
    return filter ? filter.toLowerCase() : null;
}

/**
 * Fetches products from Firestore based on the URL filter and renders them.
 */
async function loadProducts() {
    // 1. Show Loading State
    if (loadingMessage) {
        loadingMessage.textContent = "Loading products...";
    }
    productGrid.innerHTML = ''; // Clear previous content

    try {
        const filter = getUrlFilter();
        const productsCollection = collection(db, "products");
        let productsQuery = productsCollection;

        // 2. Apply Query Filter if present
        if (filter) {
            // We assume the Firestore collection has a 'category' field
            productsQuery = query(productsCollection, where("category", "==", filter));
            // Optional: Update page header based on filter
            const pageHeader = document.querySelector('.page-header h2');
            if (pageHeader) {
                pageHeader.textContent = filter.charAt(0).toUpperCase() + filter.slice(1) + " Collection";
            }
        }

        // 3. Fetch Data
        const snapshot = await getDocs(productsQuery);
        const products = [];

        snapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });

        // 4. Render Products
        if (products.length === 0) {
            productGrid.innerHTML = '<p class="no-results-message">No products found in this category.</p>';
        } else {
            const productHtml = products.map(createProductCard).join('');
            productGrid.innerHTML = productHtml;
        }

    } catch (error) {
        console.error("Error loading products:", error);
        productGrid.innerHTML = '<p class="error-message">Failed to load products. Please check the console for details.</p>';
    } finally {
        // 5. Hide Loading State
        if (loadingMessage) {
            loadingMessage.style.display = 'none';
        }
    }
}

// Initialize the product loading when the script runs
loadProducts();