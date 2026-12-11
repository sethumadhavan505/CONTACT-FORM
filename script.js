import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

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

let auth = null;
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
errorPopup.addEventListener("click", event => {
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

async function initializeGoogleSignIn() {
    googleSignInBtn.disabled = true;
    loginStatus.textContent = "Preparing secure Google sign-in...";
    try {
        // The Vercel function reads the public Firebase web config from Environment Variables.
        const response = await fetch("/api/firebase-config", { headers: { Accept: "application/json" }, cache: "no-store" });
        if (!response.ok) throw new Error("Firebase config endpoint returned " + response.status);
        const firebaseConfig = await response.json();
        if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId || !firebaseConfig.appId) {
            throw new Error("Firebase configuration is incomplete.");
        }

        const app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        // Keep the Google sign-in session on this browser across visits and restarts.
        await setPersistence(auth, browserLocalPersistence);
        const googleProvider = new GoogleAuthProvider();
        googleProvider.setCustomParameters({ prompt: "select_account" });

        onAuthStateChanged(auth, user => {
            // Google sign-in supplies Google's verified-email status to Firebase.
            if (user && user.email && user.emailVerified && user.email.toLowerCase().endsWith("@gmail.com")) {
                showVerifiedEmail(user);
            } else {
                resetGoogleSignIn();
            }
        });

        googleSignInBtn.addEventListener("click", async () => {
            if (!auth) return showSignInError();
            googleSignInBtn.disabled = true;
            loginStatus.textContent = "Connecting to Google...";
            try {
                const result = await signInWithPopup(auth, googleProvider);
                const user = result.user;
                // Accept the account only when Google confirms that the Gmail address is verified.
                if (!user.email || !user.emailVerified || !user.email.toLowerCase().endsWith("@gmail.com")) {
                    await signOut(auth);
                    resetGoogleSignIn();
                    showSignInError();
                    return;
                }
                showVerifiedEmail(user);
            } catch (error) {
                console.error("Google sign-in failed:", error.code, error.message);
                resetGoogleSignIn();
                showSignInError();
            } finally {
                googleSignInBtn.disabled = false;
            }
        });

        googleSignInBtn.disabled = false;
        loginStatus.textContent = "Verify your email securely with Google.";
    } catch (error) {
        console.error("Firebase initialization failed:", error);
        loginStatus.textContent = "Google sign-in is temporarily unavailable.";
        showSignInError();
        // Leave disabled if Firebase config cannot be loaded.
    }
}
initializeGoogleSignIn();

form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sendBtn.disabled) return;
    if (!verifiedGoogleEmail || !auth || !auth.currentUser || !auth.currentUser.emailVerified ||
        auth.currentUser.email !== verifiedGoogleEmail || !auth.currentUser.email.toLowerCase().endsWith("@gmail.com")) {
        showSignInError();
        return;
    }
    if (!nameField.value.trim()) return nameField.focus();

    const mobile = document.getElementById("mobile").value.trim();
    if (!/^[0-9]{10}$/.test(mobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }
    const message = document.getElementById("message").value.trim();
    if (!message) return document.getElementById("message").focus();

    const templateParams = { name: nameField.value.trim(), email: verifiedGoogleEmail, mobile, message };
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
