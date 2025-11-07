// cart.js - Updated to Create Pending Order & Redirect to Payment
import { db, auth } from './firebase.js';
import { collection, addDoc, serverTimestamp, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

let cart = JSON.parse(localStorage.getItem('cart')) || [];

export function initCart() {
  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const totalsEl = document.getElementById('totals');
  if (!cartItems || !totalsEl) return;

  cartItems.innerHTML = '';
  let rentalFee = 0, buyCost = 0, deposit = 0;

  cart.forEach((item, index) => {
    const totalItemPrice = item.price * item.quantity;
    if (item.type === 'rental') {
      rentalFee += totalItemPrice;
      deposit += item.deposit * item.quantity;
    } else {
      buyCost += totalItemPrice;
    }

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.imageUrl}" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <p>${item.type === 'rental' ? `Rental: ₹${item.price} + Deposit: ₹${item.deposit}` : `Sale: ₹${item.price}`}</p>
        <div class="quantity-controls">
          <button onclick="updateQuantity(${index}, -1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="updateQuantity(${index}, 1)">+</button>
          <button onclick="removeItem(${index})" style="background: #FF69B4; color: white; margin-left: 10px;">Remove</button>
        </div>
        <p>Subtotal: ₹${totalItemPrice}</p>
      </div>
    `;
    cartItems.appendChild(div);
  });

  const grandTotal = rentalFee + buyCost + deposit;
  totalsEl.innerHTML = `
    <div class="total-row"><span>Total Rental Fees:</span><span>₹${rentalFee}</span></div>
    <div class="total-row"><span>Total Buy Cost:</span><span>₹${buyCost}</span></div>
    <div class="total-row"><span>Total Deposit:</span><span>₹${deposit}</span></div>
    <div class="total-row grand-total"><span>Grand Total:</span><span>₹${grandTotal}</span></div>
  `;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    document.getElementById('placeOrderBtn').style.display = 'none';
  } else {
    document.getElementById('placeOrderBtn').style.display = 'block';
  }
}

// Update Quantity
window.updateQuantity = (index, delta) => {
  if (cart[index].quantity + delta > 0) {
    cart[index].quantity += delta;
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  } else {
    removeItem(index);
  }
};

// Remove Item
window.removeItem = (index) => {
  cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
};

// Load User Addresses for Select (Include phone)
export async function loadUserAddressesForCart() {
  const select = document.getElementById('addressSelect');
  if (!select) return;

  const user = auth.currentUser;
  if (!user) {
    select.innerHTML = '<option value="">Login to select address</option>';
    return;
  }

  try {
    select.innerHTML = '<option value="">Select an address</option>';
    const q = query(collection(db, 'addresses'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const option = document.createElement('option');
      option.value = docSnap.id;
      option.textContent = `${data.fullName}, ${data.addressLine1}, ${data.city} (${data.phone})`;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Load addresses error:', error);
  }
}

// Place Order with Address (FIX: Create as 'Pending Payment', redirect without success alert)
export async function placeOrderWithAddress() {
  const user = auth.currentUser;
  if (!user) {
    alert('Please login to place an order.');
    window.location.href = 'login.html';
    return;
  }

  const addressId = document.getElementById('addressSelect').value;
  if (!addressId) {
    alert('Please select a delivery address or add one in Saved Addresses.');
    return;
  }

  const totals = {
    rentalFee: 0, buyCost: 0, deposit: 0, grandTotal: 0
  };

  cart.forEach(item => {
    const totalItemPrice = item.price * item.quantity;
    if (item.type === 'rental') {
      totals.rentalFee += totalItemPrice;
      totals.deposit += item.deposit * item.quantity;
    } else {
      totals.buyCost += totalItemPrice;
    }
  });
  totals.grandTotal = totals.rentalFee + totals.buyCost + totals.deposit;

  try {
    const orderRef = await addDoc(collection(db, 'orders'), {
      userId: user.uid,
      items: cart,
      totals,
      addressId,
      status: 'Pending Payment',  // FIX: Set initial status to Pending Payment
      timestamp: serverTimestamp()
    });
    localStorage.removeItem('cart');
    cart = [];
    renderCart();
    // FIX: Redirect to payment without success alert
    window.location.href = `payment.html?orderId=${orderRef.id}`;
  } catch (error) {
    alert('Error placing order: ' + error.message);
  }
}