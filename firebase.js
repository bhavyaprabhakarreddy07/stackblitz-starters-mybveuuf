// Firebase config - Everbloom Rentals
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-storage.js';

const firebaseConfig = {
  apiKey: 'AIzaSyA0UHmmrXI1IHQ06AST3Cn_djQwh4k76N0',
  authDomain: 'everbloom-rentals.firebaseapp.com',
  projectId: 'everbloom-rentals',
  storageBucket: 'everbloom-rentals.firebasestorage.app',
  messagingSenderId: '708089139225',
  appId: '1:708089139225:web:a8b2330033d80b66379a88',
  measurementId: 'G-Y6M6EKZSTN',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
