// checkout_logic.js
import { db, auth } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import { getCart, clearCart } from './cart_state.js';

const checkoutForm = document.getElementById('checkoutForm');
const authStatus = document.getElementById('authStatus');
const placeOrderBtn = document.getElementById('placeOrderBtn');
const finalPayAmount = document.getElementById('finalPayAmount');
const summaryItemsList = document.getElementById('summaryItemsList');
const SHIPPING_FEE = 200;

let currentCart = [];
let currentUser = null;

// --- 1. AUTHENTICATION CHECK ---
onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (!user) {
        authStatus.innerHTML = '<span style="color:red; font-weight:bold;">Please <a href="login.html?redirect=checkout.html">log in</a> to complete your order.</span>';
        placeOrderBtn.disabled = true;
    } else {
        authStatus.innerHTML = `<span style="color:green;">Logged in as: ${user.email}</span>`;
        placeOrderBtn.disabled = false;
        // Load any saved user info (e.g., address) here if you had a user data collection
    }
    loadOrderSummary();
});

// --- 2. LOAD & RENDER CART SUMMARY ---
function loadOrderSummary() {
    currentCart = getCart();

    if (currentCart.length === 0) {
        alert("Your cart is empty. Redirecting to products page.");
        window.location.href = "products.html";
        return;
    }

    let totalRentalFee = 0;
    let totalDeposit = 0;
    let itemsHtml = '';

    currentCart.forEach(item => {
        totalRentalFee += item.totalFee;
        totalDeposit += item.deposit;
        itemsHtml += `<li>${item.name} (${item.size}) <span style="font-weight:bold;">₹${item.totalFee + item.deposit}</span></li>`;
    });

    const subtotal = totalRentalFee + totalDeposit;
    const totalPayableNow = subtotal + SHIPPING_FEE;

    // Update the Summary side panel
    summaryItemsList.innerHTML = itemsHtml;
    document.getElementById('summaryRentalFee').textContent = `₹${totalRentalFee}`;
    document.getElementById('summaryDeposit').textContent = `₹${totalDeposit}`;
    document.getElementById('summaryTotalPayable').textContent = `₹${totalPayableNow}`;
    finalPayAmount.textContent = `₹${totalPayableNow}`;
}

// --- 3. PLACE ORDER HANDLER ---
checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!currentUser) {
        alert("You must be logged in to place an order.");
        return;
    }

    // Capture user details
    const orderData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        customerName: checkoutForm.checkoutName.value,
        customerPhone: checkoutForm.checkoutPhone.value,
        
        // Delivery Address
        shippingAddress: {
            line1: checkoutForm.checkoutAddressLine1.value,
            city: checkoutForm.checkoutCity.value,
            state: checkoutForm.checkoutState.value,
            pincode: checkoutForm.checkoutPincode.value,
        },
        
        // Order Items & Pricing
        items: currentCart,
        summary: {
            totalRentalFee: parseInt(document.getElementById('summaryRentalFee').textContent.replace('₹', '')),
            totalDeposit: parseInt(document.getElementById('summaryDeposit').textContent.replace('₹', '')),
            shippingFee: SHIPPING_FEE,
            totalPaid: parseInt(document.getElementById('summaryTotalPayable').textContent.replace('₹', '')),
        },
        
        // Payment & Status
        paymentMethod: document.querySelector('input[name="paymentMethod"]:checked').value,
        paymentStatus: 'Paid', // Assuming UPI/Netbanking is instant payment
        orderStatus: 'Pending',
        placedAt: serverTimestamp(),
    };

    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = 'Processing...';

    try {
        // Save order to Firestore
        const docRef = await addDoc(collection(db, "orders"), orderData);
        
        // Clear the local cart after successful order placement
        clearCart();

        // Redirect to a confirmation or orders page
        window.location.replace(`order_confirmation.html?orderId=${docRef.id}`);

    } catch (error) {
        console.error("Error placing order:", error);
        alert("There was an error placing your order. Please try again.");
        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = `Place Order & Pay ${finalPayAmount.textContent}`;
    }
});

// Load summary on script start
document.addEventListener('DOMContentLoaded', () => {
    // If the cart is empty, this will redirect inside loadOrderSummary()
    // Otherwise, the auth listener will trigger loadOrderSummary()
    if (!currentUser) {
        loadOrderSummary();
    }
});