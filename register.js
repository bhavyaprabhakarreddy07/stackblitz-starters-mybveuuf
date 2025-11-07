// register.js
import { auth, db } from './firebase.js';
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

const registerForm = document.getElementById('registerForm');
const registerName = document.getElementById('registerName');
const registerEmail = document.getElementById('registerEmail');
const registerPassword = document.getElementById('registerPassword');
const errorMessage = document.getElementById('errorMessage');
const registerButton = document.getElementById('registerButton');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMessage.textContent = '';
        registerButton.disabled = true;
        registerButton.textContent = 'Creating Account...';

        const name = registerName.value;
        const email = registerEmail.value;
        const password = registerPassword.value;

        if (password.length < 6) {
            errorMessage.textContent = 'Password must be at least 6 characters.';
            registerButton.disabled = false;
            registerButton.textContent = 'Register';
            return;
        }

        try {
            // STEP 1: Create the user in Firebase Authentication
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // STEP 2: Create a document in 'users' (ID MUST be user.uid)
            await setDoc(doc(db, "users", user.uid), {
                name: name,
                email: email,
                admin: false, // Default new users to not admin
                createdAt: new Date()
            });
            
            alert('Registration Successful! Welcome to Everbloom.');
            window.location.href = 'index.html';

        } catch (error) {
            console.error("Registration Error:", error.code, error.message);
            if (error.code === 'auth/email-already-in-use') {
                errorMessage.textContent = 'This email address is already registered.';
            } else {
                errorMessage.textContent = 'Registration failed: ' + error.message;
            }
        } finally {
            registerButton.disabled = false;
            registerButton.textContent = 'Register';
        }
    });
}