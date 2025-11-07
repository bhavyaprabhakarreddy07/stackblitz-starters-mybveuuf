// admin.js - Admin CRUD Logic

import { db, storage } from './firebase.js';
import { collection, addDoc, deleteDoc, doc, getDocs, updateDoc, query } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-storage.js';

export function initAdmin() {
  // Add Product Form
  document.getElementById('addProductForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById('productName').value,
      description: document.getElementById('description').value,
      price: parseFloat(document.getElementById('price').value),
      deposit: parseFloat(document.getElementById('deposit').value),
      imageUrl: document.getElementById('imageUrl')?.value || '', // Optional fallback if no file
      category: document.getElementById('category').value,
      condition: document.getElementById('condition').value,
      type: document.getElementById('type').value
    };

    // Auto-set type based on category
    if (data.category === 'accessory') data.type = 'sale';

    // Handle file upload if provided
    const imageFile = document.getElementById('imageFile').files[0];
    if (imageFile) {
      try {
        const refPath = storageRef(storage, `products/${Date.now()}_${imageFile.name}`);
        await uploadBytes(refPath, imageFile);
        data.imageUrl = await getDownloadURL(refPath);
      } catch (error) {
        console.error('Upload failed:', error);
        alert('Image upload failed. Using URL if provided.');
      }
    } else if (!data.imageUrl) {
      alert('Please provide an image file or URL.');
      return;
    }

    try {
      await addDoc(collection(db, 'products'), data);
      alert('Product added!');
      e.target.reset();
      loadProductsList();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  });

  loadProductsList();
  loadOrdersList();
}

// Load Products for Management
async function loadProductsList() {
  const list = document.getElementById('productsList');
  if (!list) return;

  const snapshot = await getDocs(collection(db, 'products'));
  list.innerHTML = '';
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const div = document.createElement('div');
    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border: 1px solid #ddd; margin: 5px 0;">
        <span>${data.name} - ${data.category} (${data.type}) - ₹${data.price}</span>
        <div>
          <button onclick="updateProduct('${docSnap.id}')">Update</button>
          <button onclick="deleteProduct('${docSnap.id}')" style="background: #FF69B4; color: white;">Remove</button>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

// Delete Product
window.deleteProduct = async (id) => {
  if (confirm('Delete this product?')) {
    await deleteDoc(doc(db, 'products', id));
    loadProductsList();
  }
};

// Update Product (simple prompt for now, can enhance)
window.updateProduct = async (id) => {
  const newName = prompt('New name:');
  if (newName) {
    await updateDoc(doc(db, 'products', id), { name: newName });
    loadProductsList();
  }
};

// Load Orders
async function loadOrdersList() {
  const list = document.getElementById('ordersList');
  if (!list) return;

  const snapshot = await getDocs(collection(db, 'orders'));
  list.innerHTML = '';
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const div = document.createElement('div');
    div.className = 'order-item';
    div.innerHTML = `
      <div>Order ${docSnap.id.slice(0,6)} - User: ${data.userId} - Total: ₹${data.totals.grandTotal}</div>
      <div>Status: 
        <select class="status-select" onchange="updateOrderStatus('${docSnap.id}', this.value)">
          <option ${data.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option ${data.status === 'Dispatched' ? 'selected' : ''}>Dispatched</option>
          <option ${data.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          <option ${data.status === 'Returned' ? 'selected' : ''}>Returned</option>
        </select>
      </div>
    `;
    list.appendChild(div);
  });
}

// Update Order Status
window.updateOrderStatus = async (id, status) => {
  await updateDoc(doc(db, 'orders', id), { status });
  alert('Status updated!');
};