// auth_state.js - Authentication Logic (Updated with Debugging)

import { auth } from './firebase.js';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile, // Added for displayName on signup if needed
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';

const ADMIN_EMAIL = 'bhavyaprabhakarreddy07@gmail.com';

// Profile Dropdown Elements
let profileDropdown = null;
let profileNameDisplay = null;

// Initialize auth state listener
export function initAuth() {
  onAuthStateChanged(auth, (user) => {
    console.log(
      'Auth state changed. Current user:',
      user ? { email: user.email, uid: user.uid } : 'null'
    ); // DEBUG
    handleAuthChange(user);
  });
  // Force an immediate update after listener setup (in case elements are ready)
  setTimeout(() => {
    // Small delay to ensure state settles
    if (profileDropdown && profileNameDisplay) {
      handleAuthChange(auth.currentUser);
    }
  }, 500);
}

// Handle auth state changes
function handleAuthChange(user) {
  console.log('handleAuthChange called. User email:', user?.email); // DEBUG

  if (window.location.pathname.includes('login.html') && user) {
    console.log('Redirecting from login to index'); // DEBUG
    window.location.href = 'index.html';
    return; // Exit early to avoid further checks
  }

  const adminEmail = 'bhavyaprabhakarreddy07@gmail.com';
  const isAdmin = user && user.email === adminEmail;
  const onAdminPage = window.location.pathname.includes('admin.html');

  console.log('Admin check:', {
    isAdmin,
    onAdminPage,
    userEmail: user?.email,
    adminEmail,
  }); // DEBUG

  // Redirect admins to dashboard if not already there
  if (isAdmin && !onAdminPage) {
    console.log('Redirecting admin to dashboard'); // DEBUG
    window.location.href = 'admin.html';
    return;
  }

  // Block non-admins from admin page
  if (!isAdmin && onAdminPage) {
    console.error('Access denied: Not admin. Email:', user?.email); // DEBUG
    alert('Access denied. Admin only.');
    window.location.href = 'index.html';
    return;
  }

  // Update profile dropdown if elements exist
  if (profileDropdown && profileNameDisplay) {
    updateProfileDropdown(user);
  }
}

// Update Profile Dropdown
export function updateProfileDropdown(user = auth.currentUser) {
  console.log('Updating dropdown for user:', user?.email); // DEBUG
  if (user) {
    const firstName = user.displayName
      ? user.displayName.split(' ')[0]
      : 'User';
    profileNameDisplay.textContent = firstName;
    profileDropdown.innerHTML = `
      <p>Welcome, ${user.displayName || 'User'}</p>
      <a href="orders.html">My Orders</a>
      <a href="addresses.html">Saved Addresses</a>
      <a href="returns.html">Return / Refund</a>
      <a href="#" id="logoutBtn">Logout</a>
    `;
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', logout);
    }
  } else {
    profileNameDisplay.textContent = 'Profile';
    profileDropdown.innerHTML = `<a href="login.html">Login</a>`; // Direct href, no ID needed for listener
  }
}

// Login Function
export async function login(email, password) {
  console.log('Login attempt with email:', email); // DEBUG
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    console.log('Login success:', result.user.email); // DEBUG
    return { success: true, user: result.user };
  } catch (error) {
    console.error('Login error:', error.message); // DEBUG
    return { success: false, error: error.message };
  }
}

// Signup Function
export async function signup(email, password) {
  console.log('Signup attempt with email:', email); // DEBUG
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    console.log('Signup success:', result.user.email); // DEBUG
    return { success: true, user: result.user };
  } catch (error) {
    console.error('Signup error:', error.message); // DEBUG
    return { success: false, error: error.message };
  }
}

// Forgot Password
export async function forgotPassword(email) {
  console.log('Forgot password for:', email); // DEBUG
  try {
    await sendPasswordResetEmail(auth, email);
    console.log('Reset email sent'); // DEBUG
    return { success: true };
  } catch (error) {
    console.error('Reset error:', error.message); // DEBUG
    return { success: false, error: error.message };
  }
}

// Logout Function
export async function logout() {
  console.log('Logout initiated'); // DEBUG
  try {
    await signOut(auth);
    localStorage.removeItem('cart'); // Clear cart on logout
    console.log('Logout success'); // DEBUG
  } catch (error) {
    console.error('Logout failed:', error);
  }
}

// Set elements and force update
export function setProfileElements(dropdownEl, nameEl) {
  profileDropdown = dropdownEl;
  profileNameDisplay = nameEl;
  console.log('Profile elements set'); // DEBUG
  // Force update immediately
  updateProfileDropdown(auth.currentUser);
}
