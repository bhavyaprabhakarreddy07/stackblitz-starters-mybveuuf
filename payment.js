// payment.js - Full Razorpay Integration (Success on Payment Handler)
import { db, auth } from './firebase.js';
import {
  doc,
  getDoc,
  updateDoc,
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

export async function loadOrderSummary() {
  const summary = document.getElementById('orderSummary');
  if (!summary) return;

  const user = auth.currentUser;
  if (!user) {
    summary.innerHTML =
      '<p style="color: red;">Please login to view order.</p>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('orderId');
  if (!orderId) {
    summary.innerHTML =
      '<p style="color: red;">No order ID found. Go back to cart.</p>';
    return;
  }

  try {
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    if (!orderDoc.exists() || orderDoc.data().userId !== user.uid) {
      summary.innerHTML =
        '<p style="color: red;">Order not found or not yours.</p>';
      return;
    }

    const data = orderDoc.data();
    summary.innerHTML = `
      <p><strong>Order ID:</strong> ${orderDoc.id}</p>
      <p><strong>Total:</strong> ₹${data.totals.grandTotal}</p>
      <p><strong>Status:</strong> ${data.status}</p>
      <h3>Items:</h3>
      ${data.items
        .map(
          (item) =>
            `<p>${item.name} x${item.quantity} - ₹${
              item.price * item.quantity
            }</p>`
        )
        .join('')}
    `;

    // Store for payment
    window.orderAmount = data.totals.grandTotal * 100; // In paise
    window.orderId = orderDoc.id;
  } catch (error) {
    console.error('Load error:', error);
    summary.innerHTML =
      '<p style="color: red;">Error loading order: ' + error.message + '</p>';
  }
}

export function initPayment() {
  if (!window.orderAmount) {
    alert('Order details not loaded. Reload page.');
    return;
  }

  const rzp = new Razorpay({
    key: 'rzp_test_RcsayuiJQrgxh3', // Replace with real key
    amount: window.orderAmount,
    currency: 'INR',
    name: 'Everbloom Rentals',
    description: 'Order Payment',
    handler: async function (response) {
      try {
        await updateDoc(doc(db, 'orders', window.orderId), { status: 'Paid' });
        alert('Payment successful! Order placed.');
        window.location.href = `confirmation.html?orderId=${window.orderId}`;
      } catch (error) {
        alert('Payment succeeded but order update failed: ' + error.message);
      }
    },
    prefill: {
      name: auth.currentUser.displayName,
      email: auth.currentUser.email,
    },
    theme: { color: '#FF69B4' },
  });
  rzp.open();
}

// Load SDK
const script = document.createElement('script');
script.src = 'https://checkout.razorpay.com/v1/checkout.js';
document.body.appendChild(script);
