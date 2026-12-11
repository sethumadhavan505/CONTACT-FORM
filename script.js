import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

/* Replace these values with your Firebase Web App configuration. */
const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_FIREBASE_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_FIREBASE_PROJECT_ID",
    appId: "YOUR_FIREBASE_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

emailjs.init("6ou6FUbff378jGxUO");

const form = document.getElementById("contact-form");
const sendBtn = document.getElementById("sendBtn");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const loginStatus = document.getElementById("loginStatus");
const emailField = document.getElementById("email");
const verifiedEmailField = document.getElementById("verifiedEmailField");
const nameField = document.getElementById("name");
const errorPopup = document.getElementById("emailErrorPopup");
const errorOk = document.getElementById("emailErrorOk");

let verifiedGoogleEmail = "";

function showSignInError() {
    errorPopup.classList.add("show");
    errorOk.focus();
}
function closeSignInError() {
    errorPopup.classList.remove("show");
    googleSignInBtn.focus();
}
errorOk.addEventListener("click", closeSignInError);
errorPopup.addEventListener("click", (event) => {
    if (event.target === errorPopup) closeSignInError();
});

function showVerifiedEmail(user) {
    verifiedGoogleEmail = user.email;
    emailField.value = user.email;
    verifiedEmailField.hidden = false;
    if (!nameField.value.trim() && user.displayName) nameField.value = user.displayName;
    googleSignInBtn.innerHTML = "<span>✓</span><span>Google account connected</span>";
    googleSignInBtn.classList.add("google-connected");
    loginStatus.textContent = "Google email verified successfully.";
    loginStatus.classList.add("verified");
}

function resetGoogleSignIn() {
    verifiedGoogleEmail = "";
    emailField.value = "";
    verifiedEmailField.hidden = true;
    googleSignInBtn.classList.remove("google-connected");
    loginStatus.textContent = "Verify your email securely with Google.";
    loginStatus.classList.remove("verified");
}

// Restore an existing Firebase session, if one is already signed in.
onAuthStateChanged(auth, (user) => {
    if (user && user.email && user.email.toLowerCase().endsWith("@gmail.com")) {
        showVerifiedEmail(user);
    } else {
        resetGoogleSignIn();
    }
});

googleSignInBtn.addEventListener("click", async () => {
    googleSignInBtn.disabled = true;
    loginStatus.textContent = "Connecting to Google...";
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;

        if (!user.email || !user.email.toLowerCase().endsWith("@gmail.com")) {
            await signOut(auth);
            resetGoogleSignIn();
            showSignInError();
            return;
        }

        showVerifiedEmail(user);
    } catch (error) {
        console.error("Google sign-in failed:", error);
        resetGoogleSignIn();
        showSignInError();
    } finally {
        googleSignInBtn.disabled = false;
    }
});

// Contact form can only be submitted after successful Google sign-in.
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sendBtn.disabled) return;

    if (!verifiedGoogleEmail || !auth.currentUser || auth.currentUser.email !== verifiedGoogleEmail) {
        showSignInError();
        return;
    }
    if (!nameField.value.trim()) {
        nameField.focus();
        return;
    }
    const mobile = document.getElementById("mobile").value.trim();
    if (!/^[0-9]{10}$/.test(mobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }
    const message = document.getElementById("message").value.trim();
    if (!message) {
        document.getElementById("message").focus();
        return;
    }

    const templateParams = {
        name: nameField.value.trim(),
        email: verifiedGoogleEmail,
        mobile,
        message
    };

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";
    try {
        await emailjs.send("service_dwgvnk8", "template_5ce385u", templateParams);
        form.reset();
        resetGoogleSignIn();
        sendBtn.textContent = "Sent ✓";
        document.getElementById("successPopup").classList.add("show");
    } catch (error) {
        console.error("EmailJS Error:", error);
        sendBtn.disabled = false;
        sendBtn.textContent = "Send";
        alert("Failed to send message. Please try again.");
    }
});

document.getElementById("backToOdrsBtn").addEventListener("click", () => {
    window.location.href = "https://odrs-company-io.vercel.app/";
});
