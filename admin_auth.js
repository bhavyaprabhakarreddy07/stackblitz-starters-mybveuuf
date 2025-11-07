// admin_auth.js
import { auth, db } from './firebase.js';
import {
  doc,
  getDoc,
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';

onAuthStateChanged(auth, async (user) => {
  if (user) {
    // User is logged in, now check if they are an Admin
    try {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists() && userDoc.data().admin === true) {
        // User is admin. The page will now continue to load the admin content.
        console.log('Admin access granted.');
      } else {
        // User is logged in but NOT an admin. Redirect.
        alert('Access Denied. You must be an administrator to view this page.');
        auth.signOut(); // Sign them out and redirect
        window.location.href = 'index.html';
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      window.location.href = 'index.html'; // Redirect on error
    }
  } else {
    // User is not logged in. Redirect to login page.
    alert('You must be logged in to access admin pages.');
    window.location.href = 'login.html';
  }
});
