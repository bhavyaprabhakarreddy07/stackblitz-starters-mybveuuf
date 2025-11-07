// product_detail_logic.js
import { db } from './firebase.js';
import { getDoc, doc } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import { addToCart } from './cart_state.js'; // Assume this module exists

const productDetailContainer = document.getElementById('productDetailContainer');
const loadingMessage = document.getElementById('loadingMessage');
let currentProduct = null;

/**
 * Utility function to convert date input string to Date object
 */
const dateToObj = (dateString) => dateString ? new Date(dateString + 'T00:00:00') : null;

/**
 * Calculates the number of rental days based on start and end dates.
 * Standard rental period is 3 days (Rent Date, Use Date, Return Date).
 * The fee is based on the number of 3-day blocks (or part thereof).
 * @param {Date} startDate - The date the item is rented (Day 1).
 * @param {Date} endDate - The date the item is returned (Last Day).
 * @returns {number} The total number of rental periods (3-day blocks).
 */
function calculateRentalPeriods(startDate, endDate) {
    if (!startDate || !endDate || startDate > endDate) return 0;
    
    // Calculate difference in days
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days

    // Calculate the number of 3-day blocks
    // Example: 1-3 days = 1 period. 4-6 days = 2 periods.
    return Math.ceil(diffDays / 3);
}


/**
 * Renders the product details and booking interface.
 */
function renderProduct(product) {
    currentProduct = product;
    document.getElementById('pageTitle').textContent = product.name + " | Everbloom";
    loadingMessage.style.display = 'none';

    productDetailContainer.innerHTML = `
        <div class="product-image-section">
            <img src="${product.imageUrl}" alt="${product.name}" />
        </div>

        <div class="product-details-section">
            <h1 id="productName">${product.name}</h1>
            <p id="productCategory">${product.category} Collection</p>

            <div id="rentalPricing">
                <h3>Pricing Details</h3>
                <p><strong>Rental Fee:</strong> ₹${product.rentalPrice} / 3 days</p>
                <p><strong>Security Deposit:</strong> ₹${product.deposit} (Refundable)</p>
                <p><strong>Stock Available:</strong> ${product.stock} units</p>
            </div>

            <p id="productDescription">${product.description}</p>

            <form id="bookingForm">
                <h3>Select Rental Dates</h3>
                <p>Our standard rental period is **3 days**.</p>
                
                <div class="date-selector">
                    <div>
                        <label for="rentalStartDate">Start Date (Receive Item)</label>
                        <input type="date" id="rentalStartDate" required min="${new Date().toISOString().split('T')[0]}" />
                    </div>
                    <div>
                        <label for="rentalEndDate">Return Date (Ship Back)</label>
                        <input type="date" id="rentalEndDate" required />
                    </div>
                </div>

                <label for="sizeSelect">Select Size</label>
                <select id="sizeSelect" required>
                    <option value="">-- Select Size --</option>
                    <option value="2-3">2-3 Years</option>
                    <option value="4-5">4-5 Years</option>
                    <option value="6-7">6-7 Years</option>
                    </select>

                <div class="cost-summary">
                    <p>Rental Periods (3-day blocks): <span id="periodCount">0</span></p>
                    <p>Total Rental Fee: <span id="totalRentalFee">₹0</span></p>
                    <p>Security Deposit: <span id="summaryDeposit">₹${product.deposit}</span></p>
                    <p class="total">Total Payable Now: <span id="totalPayable">₹${product.deposit}</span></p>
                    <p class="error-message" id="dateError"></p>
                </div>

                <button type="submit" class="btn primary-btn" id="addToCartBtn">Add to Cart</button>
            </form>
        </div>
    `;

    // Attach event listeners for date calculation and form submission
    setupBookingListeners(product);
}

/**
 * Attaches listeners to the date inputs to update the cost summary.
 */
function setupBookingListeners(product) {
    const form = document.getElementById('bookingForm');
    const startDateInput = document.getElementById('rentalStartDate');
    const endDateInput = document.getElementById('rentalEndDate');
    const dateError = document.getElementById('dateError');
    const periodCount = document.getElementById('periodCount');
    const totalRentalFee = document.getElementById('totalRentalFee');
    const totalPayable = document.getElementById('totalPayable');
    const addToCartBtn = document.getElementById('addToCartBtn');

    // Function to update summary on date change
    const updateSummary = () => {
        const start = dateToObj(startDateInput.value);
        const end = dateToObj(endDateInput.value);
        dateError.textContent = '';
        addToCartBtn.disabled = true;

        if (start && end) {
            if (start > end) {
                dateError.textContent = "Return date must be after or equal to the start date.";
                periodCount.textContent = '0';
                totalRentalFee.textContent = '₹0';
                totalPayable.textContent = `₹${product.deposit}`;
                return;
            }
            
            const periods = calculateRentalPeriods(start, end);
            const fee = periods * product.rentalPrice;
            const total = fee + product.deposit;

            periodCount.textContent = periods;
            totalRentalFee.textContent = `₹${fee}`;
            totalPayable.textContent = `₹${total}`;
            addToCartBtn.disabled = false; // Enable button only on valid dates
        }
    };

    startDateInput.addEventListener('change', updateSummary);
    endDateInput.addEventListener('change', updateSummary);
    updateSummary(); // Initial calculation

    // Handle form submission (Add to Cart)
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const cartItem = {
            productId: currentProduct.id,
            name: currentProduct.name,
            imageUrl: currentProduct.imageUrl,
            startDate: startDateInput.value,
            endDate: endDateInput.value,
            size: document.getElementById('sizeSelect').value,
            rentalPrice: currentProduct.rentalPrice,
            deposit: currentProduct.deposit,
            periods: parseInt(periodCount.textContent),
            totalFee: parseInt(totalRentalFee.textContent.replace('₹', '')),
        };

        // Use the imported Cart function (must be defined in cart_state.js)
        addToCart(cartItem);
        alert(`${cartItem.name} added to cart!`);
        // Optional: Redirect to cart page
        // window.location.href = "cart.html"; 
    });
}

/**
 * Main function to load product data based on URL ID.
 */
async function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        productDetailContainer.innerHTML = '<p class="error-message">Error: No Product ID provided in URL.</p>';
        loadingMessage.style.display = 'none';
        return;
    }

    try {
        const productRef = doc(db, "products", productId);
        const docSnap = await getDoc(productRef);

        if (docSnap.exists()) {
            renderProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
            productDetailContainer.innerHTML = '<p class="error-message">Error: Product not found.</p>';
            loadingMessage.style.display = 'none';
        }
    } catch (error) {
        console.error("Error fetching product details:", error);
        productDetailContainer.innerHTML = '<p class="error-message">Failed to load details due to a database error.</p>';
        loadingMessage.style.display = 'none';
    }
}

// Start the loading process
loadProductDetail();