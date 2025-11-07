// addresses.js - Manage User Addresses (Added Phone)
import { db, auth } from './firebase.js';
import { collection, addDoc, getDocs, query, where, deleteDoc, doc, updateDoc } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

export function initAddresses() {
  const form = document.getElementById('addAddressForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = auth.currentUser;
      if (!user) {
        alert('Please login.');
        return;
      }

      const address = {
        fullName: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value, // NEW: Phone
        addressLine1: document.getElementById('addressLine1').value,
        addressLine2: document.getElementById('addressLine2').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        zipCode: document.getElementById('zipCode').value,
        country: document.getElementById('country').value,
        userId: user.uid
      };

      try {
        await addDoc(collection(db, 'addresses'), address);
        alert('Address added!');
        form.reset();
        loadUserAddresses();
      } catch (error) {
        console.error('Add error:', error);
        alert('Error adding address: ' + error.message);
      }
    });
  }

  loadUserAddresses();
}

async function loadUserAddresses() {
  const list = document.getElementById('addressesList');
  if (!list) return;

  const user = auth.currentUser;
  if (!user) {
    list.innerHTML = '<p>Please login to view addresses.</p>';
    return;
  }

  try {
    list.innerHTML = '<p>Loading...</p>';
    const q = query(collection(db, 'addresses'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      list.innerHTML = '<p>No addresses saved. Add one above!</p>';
      return;
    }

    list.innerHTML = '';
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const div = document.createElement('div');
      div.style = 'border: 1px solid #ddd; padding: 15px; margin-bottom: 15px; border-radius: 8px;';
      div.innerHTML = `
        <p><strong>${data.fullName}</strong></p>
        <p>Phone: ${data.phone}</p> <!-- NEW: Display phone -->
        <p>${data.addressLine1}${data.addressLine2 ? ', ' + data.addressLine2 : ''}</p>
        <p>${data.city}, ${data.state} ${data.zipCode}</p>
        <p>${data.country}</p>
        <button onclick="editAddress('${docSnap.id}')" style="margin-right: 10px;">Edit</button>
        <button onclick="deleteAddress('${docSnap.id}')" style="background: #FF69B4; color: white;">Delete</button>
      `;
      list.appendChild(div);
    });
  } catch (error) {
    console.error('Load error:', error);
    list.innerHTML = '<p>Error loading addresses: ' + error.message + '.</p>';
  }
}

window.editAddress = async (id) => {
  const newLine1 = prompt('New Address Line 1:');
  if (newLine1) {
    await updateDoc(doc(db, 'addresses', id), { addressLine1: newLine1 });
    loadUserAddresses();
  }
};

window.deleteAddress = async (id) => {
  if (confirm('Delete?')) {
    await deleteDoc(doc(db, 'addresses', id));
    loadUserAddresses();
  }
};