import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

/*
 * IMPORTANT:
 * Replace the placeholder values below with your Firebase Web App configuration.
 * Firebase Console > Project settings > Your apps > SDK setup and configuration.
 */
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
const nameField = document.getElementById("name");
const emailErrorPopup = document.getElementById("emailErrorPopup");
const emailErrorOk = document.getElementById("emailErrorOk");

let verifiedGoogleEmail = "";

function showEmailError() {
    emailErrorPopup.classList.add("show");
    emailErrorOk.focus();
}

function closeEmailError() {
    emailErrorPopup.classList.remove("show");
    emailField.focus();
}

emailErrorOk.addEventListener("click", closeEmailError);
emailErrorPopup.addEventListener("click", (event) => {
    if (event.target === emailErrorPopup) closeEmailError();
});

// Keep the page synchronized with Firebase's persisted sign-in session.
onAuthStateChanged(auth, (user) => {
    if (user && user.email && user.email.toLowerCase().endsWith("@gmail.com")) {
        verifiedGoogleEmail = user.email;
        emailField.value = user.email;
        emailField.readOnly = true;
        if (!nameField.value.trim() && user.displayName) nameField.value = user.displayName;
        googleSignInBtn.innerHTML = "<span>✓</span><span>Google account connected</span>";
        loginStatus.textContent = "Verified Google account: " + user.email;
        loginStatus.classList.add("verified");
        googleSignInBtn.classList.add("google-connected");
    } else {
        verifiedGoogleEmail = "";
        emailField.readOnly = false;
        googleSignInBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 48 48" width="21" height="21"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.64 5.93c4.46-4.13 7.12-10.2 7.12-17.58z"/><path fill="#FBBC05" d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.47 0 11.91-2.13 15.87-5.87l-7.64-5.93c-2.12 1.42-4.83 2.27-8.23 2.27-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Continue with Google</span>';
        loginStatus.textContent = "Sign in to use your verified Gmail address.";
        loginStatus.classList.remove("verified");
        googleSignInBtn.classList.remove("google-connected");
    }
});

googleSignInBtn.addEventListener("click", async () => {
    googleSignInBtn.disabled = true;
    loginStatus.textContent = "Opening Google sign-in...";
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        if (!user.email || !user.email.toLowerCase().endsWith("@gmail.com")) {
            await signOut(auth);
            verifiedGoogleEmail = "";
            emailField.readOnly = false;
            loginStatus.textContent = "Please use a Gmail account.";
            loginStatus.classList.remove("verified");
            return;
        }
        verifiedGoogleEmail = user.email;
        emailField.value = user.email;
        emailField.readOnly = true;
        if (!nameField.value.trim() && user.displayName) nameField.value = user.displayName;
        loginStatus.textContent = "Google account verified successfully.";
        loginStatus.classList.add("verified");
    } catch (error) {
        console.error("Google sign-in error:", error);
        const messages = {
            "auth/popup-closed-by-user": "Google sign-in was cancelled.",
            "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
            "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication.",
            "auth/operation-not-allowed": "Google sign-in is not enabled in Firebase Authentication."
        };
        loginStatus.textContent = messages[error.code] || "Could not sign in with Google. Please try again.";
        loginStatus.classList.remove("verified");
    } finally {
        googleSignInBtn.disabled = false;
    }
});

function isValidManualGmail(email) {
    const gmailMatch = email.match(/^([a-zA-Z0-9][a-zA-Z0-9._%+-]{4,28}[a-zA-Z0-9])@gmail\.com$/i);
    const username = gmailMatch ? gmailMatch[1] : "";
    return Boolean(
        gmailMatch &&
        !/(.)\1{3,}/i.test(username) &&
        !/[bcdfghjklmnpqrstvwxyz]{5,}/i.test(username) &&
        !username.includes("..") &&
        !username.startsWith(".") &&
        !username.endsWith(".")
    );
}

// Submit contact form through the existing EmailJS service/template.
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sendBtn.disabled) return;

    if (!nameField.value.trim()) {
        nameField.focus();
        return;
    }
    if (!document.getElementById("message").value.trim()) {
        document.getElementById("message").focus();
        return;
    }

    const email = emailField.value.trim();
    if (!email || (!verifiedGoogleEmail && !isValidManualGmail(email))) {
        showEmailError();
        return;
    }
    if (verifiedGoogleEmail && email.toLowerCase() !== verifiedGoogleEmail.toLowerCase()) {
        showEmailError();
        return;
    }

    const mobile = document.getElementById("mobile").value.trim();
    if (!/^[0-9]{10}$/.test(mobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    const templateParams = {
        name: nameField.value.trim(),
        email,
        mobile,
        message: document.getElementById("message").value.trim()
    };

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    try {
        await emailjs.send("service_dwgvnk8", "template_5ce385u", templateParams);
        form.reset();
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
