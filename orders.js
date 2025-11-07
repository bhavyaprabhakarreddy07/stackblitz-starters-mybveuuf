// orders.js - Fetch and Display User Orders
import { db, auth } from './firebase.js';
import { collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

export async function loadUserOrders() {
  const ordersList = document.getElementById('ordersList');
  if (!ordersList) return;

  const user = auth.currentUser;
  if (!user) {
    ordersList.innerHTML = '<p>Please login to view orders.</p>';
    return;
  }

  try {
    ordersList.innerHTML = '<p>Loading...</p>';
    const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      ordersList.innerHTML = '<p>No orders yet.</p>';
      return;
    }

    ordersList.innerHTML = '';
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const div = document.createElement('div');
      div.className = 'order-item';
      div.innerHTML = `
        <div>Order ID: ${docSnap.id}</div>
        <div>Total: ₹${data.totals?.grandTotal || 0}</div>
        <div>Status: ${data.status || 'Pending'}</div>
        <div>Items: ${data.items.map(item => `<p>${item.name} (${item.type}) x${item.quantity}</p>`).join('')}</div>
      `;
      ordersList.appendChild(div);
    });
  } catch (error) {
    console.error('Load orders error:', error);
    ordersList.innerHTML = '<p>Error loading orders.</p>';
  }
}