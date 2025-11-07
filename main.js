// main.js - Updated for Debugging Loads & Cart
import { db } from './firebase.js';
import { collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Add to Cart
export function addToCart(product, type) {
  console.log('Adding to cart:', product); // DEBUG
  const existingItem = cart.find(item => item.id === product.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1, type });
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  console.log('Cart updated:', cart); // DEBUG
  alert('Added to cart!');
}

// Load Rental Products
export async function loadProducts(filter = null) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return console.error('No productsGrid element');

  try {
    console.log('Fetching products with filter:', filter || 'all'); // DEBUG
    let q = query(collection(db, 'products'), where('type', '==', 'rental'));
    if (filter) q = query(q, where('category', '==', filter));
    const snapshot = await getDocs(q);
    console.log('Fetched', snapshot.size, 'products'); // DEBUG

    grid.innerHTML = '';
    if (snapshot.empty) {
      grid.innerHTML = '<p>No products. Add in admin.</p>';
      return;
    }

    snapshot.forEach(doc => {
      const data = { ...doc.data(), id: doc.id };
      const div = document.createElement('div');
      div.className = 'product-card';
      div.innerHTML = `
        <img src="${data.imageUrl || 'placeholder.jpg'}" alt="${data.name}">
        <div class="product-info">
          <h3>${data.name || 'Untitled'}</h3>
          <p>${data.description || 'No desc'}</p>
          <div class="condition">${data.condition || 'New'}</div>
          <div class="price">Rental: ₹${data.price || 0}</div>
          <div class="deposit">Deposit: ₹${data.deposit || 0}</div>
          <button class="rent-btn btn" data-product='${JSON.stringify(data)}'>Rent Now</button>
        </div>
      `;
      grid.appendChild(div);
    });
  } catch (error) {
    console.error('Load error:', error);
    grid.innerHTML = `<p>Error: ${error.message}. Check config/rules/data.</p>`;
  } finally {
    attachRentButtons(); // Attach buttons
  }
}

// Load Accessories
export async function loadAccessories() {
  const grid = document.getElementById('accessoriesGrid');
  if (!grid) return console.error('No accessoriesGrid');

  try {
    console.log('Fetching accessories'); // DEBUG
    const q = query(collection(db, 'products'), where('type', '==', 'sale'));
    const snapshot = await getDocs(q);
    console.log('Fetched', snapshot.size, 'accessories'); // DEBUG

    grid.innerHTML = '';
    if (snapshot.empty) {
      grid.innerHTML = '<p>No accessories.</p>';
      return;
    }

    snapshot.forEach(doc => {
      const data = { ...doc.data(), id: doc.id };
      const div = document.createElement('div');
      div.className = 'product-card';
      div.innerHTML = `
        <img src="${data.imageUrl || 'placeholder.jpg'}" alt="${data.name}">
        <div class="product-info">
          <h3>${data.name || 'Untitled'}</h3>
          <p>${data.description || 'No desc'}</p>
          <div class="price">₹${data.price || 0}</div>
          <p style="color: #FF69B4; font-weight: bold;">Non-returnable</p>
          <button class="buy-btn btn" data-product='${JSON.stringify(data)}'>Buy Now</button>
        </div>
      `;
      grid.appendChild(div);
    });
  } catch (error) {
    console.error('Load error:', error);
    grid.innerHTML = `<p>Error: ${error.message}</p>`;
  } finally {
    attachBuyButtons(); // Attach buttons
  }
}

// Attach Rent Buttons
function attachRentButtons() {
  document.querySelectorAll('.rent-btn').forEach(btn => {
    btn.onclick = () => addToCart(JSON.parse(btn.dataset.product), 'rental');
  });
}

// Attach Buy Buttons
function attachBuyButtons() {
  document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.onclick = () => addToCart(JSON.parse(btn.dataset.product), 'sale');
  });
}

// Init Filters
export function initFilters() {
  const params = new URLSearchParams(window.location.search);
  const filter = params.get('filter');
  loadProducts(filter); // Loads with filter or all
}

// No window.addToCart needed