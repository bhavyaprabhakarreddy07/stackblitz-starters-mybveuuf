// cart_page_logic.js
import { getCart, removeFromCart } from './cart_state.js';

const cartItemsList = document.getElementById('cartItemsList');
const checkoutBtn = document.getElementById('checkoutBtn');
const SHIPPING_FEE = 200; // Define a flat shipping/cleaning fee

/**
 * Creates the HTML for a single cart item.
 * @param {Object} item - The cart item object from local storage.
 * @returns {string} HTML string.
 */
function createCartItemHtml(item) {
    // Format dates for display
    const startDate = new Date(item.startDate).toLocaleDateString();
    const endDate = new Date(item.endDate).toLocaleDateString();

    return `
        <div class="cart-item" data-id="${item.cartItemId}">
            <div class="cart-item-img">
                <img src="${item.imageUrl}" alt="${item.name}" />
            </div>
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <div class="item-info">
                    <span>Size: ${item.size}</span>
                    <span>Rental Period: ${startDate} - ${endDate}</span>
                    <span>Duration: ${item.periods} x 3-day blocks</span>
                </div>
                <button class="btn delete-item-btn" data-id="${item.cartItemId}">Remove</button>
            </div>
            <div class="cart-item-price">
                <p>Rental Fee: <span class="fee-text">₹${item.totalFee}</span></p>
                <p>Deposit: ₹${item.deposit}</p>
                <p>Item Subtotal: **₹${item.totalFee + item.deposit}**</p>
            </div>
        </div>
    `;
}

/**
 * Calculates and updates the cart summary section.
 * @param {Array<Object>} cart - The current cart items.
 */
function updateCartSummary(cart) {
    let totalRentalFee = 0;
    let totalDeposit = 0;
    
    // Calculate totals
    cart.forEach(item => {
        totalRentalFee += item.totalFee;
        totalDeposit += item.deposit;
    });

    const subtotal = totalRentalFee + totalDeposit;
    const totalPayableNow = subtotal + SHIPPING_FEE;

    // Update DOM elements
    document.getElementById('itemCount').textContent = cart.length;
    document.getElementById('summarySubtotal').textContent = `₹${subtotal}`;
    document.getElementById('summaryRentalFee').textContent = `₹${totalRentalFee}`;
    document.getElementById('summaryDeposit').textContent = `₹${totalDeposit}`;
    document.getElementById('summaryTotalPayable').textContent = `₹${totalPayableNow}`;

    // Enable/Disable checkout button
    checkoutBtn.disabled = cart.length === 0;
}


/**
 * Renders the entire cart page interface.
 */
function renderCart() {
    const cart = getCart();

    if (cart.length === 0) {
        cartItemsList.innerHTML = `
            <div style="text-align: center; padding: 40px; border: 1px dashed #ddd; border-radius: 8px;">
                <p>Your rental cart is empty. Let's find something beautiful!</p>
                <a href="products.html" class="btn primary-btn" style="margin-top: 20px;">Browse Collection</a>
            </div>
        `;
    } else {
        const cartHtml = cart.map(createCartItemHtml).join('');
        cartItemsList.innerHTML = cartHtml;

        // Attach event listeners for the remove buttons
        document.querySelectorAll('.delete-item-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const cartItemId = e.target.dataset.id;
                removeFromCart(cartItemId);
                renderCart(); // Re-render the cart after removal
            });
        });
    }

    updateCartSummary(cart);
}

/**
 * Attach Checkout Handler
 */
checkoutBtn.addEventListener('click', () => {
    // This is where you would start the multi-step checkout process.
    // Since this requires user authentication, we should check it here.
    alert("Proceeding to Checkout! You will be redirected to the address and payment page.");
    // window.location.href = 'checkout.html'; // Future step
});

// Initialize the cart display
document.addEventListener('DOMContentLoaded', renderCart);