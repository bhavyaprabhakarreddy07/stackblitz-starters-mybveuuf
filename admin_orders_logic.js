// admin_orders_logic.js
import { db } from './firebase.js';
import { collection, query, getDocs, orderBy, doc, updateDoc } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

const ordersList = document.getElementById('ordersList');
const loadingMessage = document.getElementById('loadingMessage');

const ORDER_STATUSES = [
    'Pending',
    'Processing',
    'Shipped',
    'Delivered',
    'Completed',
    'Cancelled'
];

function formatTimestamp(timestamp) {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate();
    return date.toLocaleString('en-IN', { 
        year: 'numeric', month: 'short', day: 'numeric', 
        hour: '2-digit', minute: '2-digit' 
    });
}

function createOrderCard(orderId, data) {
    const itemsHtml = data.items.map(item => `
        <li>...</li>
    `).join('');

    const statusOptions = ORDER_STATUSES.map(status => `
        <option value="${status}" ${data.orderStatus === status ? 'selected' : ''}>${status}</option>
    `).join('');

    const placedDate = formatTimestamp(data.placedAt);

    return `
        <div class="order-card" data-order-id="${orderId}">
            <h3>Order #${orderId.substring(0, 8)}... | Total: ₹${data.summary.totalPaid}</h3>
            <div class="order-details">...</div>
            <div class="status-control">
                <span class="current-status status-${data.orderStatus}">Current Status: <strong>${data.orderStatus}</strong></span>
                <div>
                    <label for="status-${orderId}">Update Status:</label>
                    <select id="status-${orderId}" class="status-select">${statusOptions}</select>
                    <button class="btn primary-btn small-btn save-btn" data-order-id="${orderId}" style="margin-left: 10px;">Save</button>
                </div>
            </div>
        </div>
    `;
}

async function loadAllOrders() {
    // ... (Function body from previous response) ...
    // Query ALL orders, ordered by placement date (newest first)
    const ordersRef = collection(db, "orders");
    const q = query(ordersRef, orderBy("placedAt", "desc"));

    try {
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) { ordersList.innerHTML = '<p>No rental orders have been placed yet.</p>'; return; }
        
        let ordersHtml = '';
        querySnapshot.forEach((doc) => { ordersHtml += createOrderCard(doc.id, doc.data()); });
        ordersList.innerHTML = ordersHtml;
        addStatusUpdateListeners();

    } catch (error) {
        ordersList.innerHTML = '<p style="color:red;">Failed to load orders. Access denied (Are you logged in as Admin?).</p>';
    }
}

function addStatusUpdateListeners() {
    // ... (Function body for saving status updates) ...
    document.querySelectorAll('.save-btn').forEach(button => {
        button.addEventListener('click', async (e) => {
            const orderId = e.target.getAttribute('data-order-id');
            const selectElement = document.getElementById(`status-${orderId}`);
            const newStatus = selectElement.value;
            
            try {
                // ... (Saving logic) ...
                const orderRef = doc(db, 'orders', orderId);
                await updateDoc(orderRef, { orderStatus: newStatus });
                
                // ... (UI Update logic) ...
            } catch (error) { /* Error handling */ }
        });
    });
}
window.onload = loadAllOrders;