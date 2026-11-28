// EmailJS Public Key
emailjs.init("6ou6FUbff378jGxUO");

const form = document.getElementById("contact-form");
const sendBtn = document.getElementById("sendBtn");
const emailErrorPopup = document.getElementById("emailErrorPopup");
const emailErrorOk = document.getElementById("emailErrorOk");

function showEmailError() {
    emailErrorPopup.classList.add("show");
    emailErrorOk.focus();
}

function closeEmailError() {
    emailErrorPopup.classList.remove("show");
    document.getElementById("email").focus();
}

emailErrorOk.addEventListener("click", closeEmailError);
emailErrorPopup.addEventListener("click", (event) => {
    if (event.target === emailErrorPopup) closeEmailError();
});

// Submit contact form
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (sendBtn.disabled) return;

    const nameField = document.getElementById("name");
    const messageField = document.getElementById("message");
    if (!nameField.value.trim()) {
        nameField.focus();
        return;
    }
    if (!messageField.value.trim()) {
        messageField.focus();
        return;
    }

    const email = document.getElementById("email").value.trim();
    if (!email) {
        showEmailError();
        document.getElementById("email").focus();
        return;
    }

    // Accept Gmail addresses only. This checks the address format, not mailbox ownership.
    const gmailMatch = email.match(/^([a-zA-Z0-9][a-zA-Z0-9._%+-]{4,28}[a-zA-Z0-9])@gmail\.com$/i);
    const gmailUsername = gmailMatch ? gmailMatch[1] : "";

    // Reject obvious placeholder/random usernames as well as malformed Gmail addresses.
    const hasLongRepeatedRun = /(.)\\1{3,}/i.test(gmailUsername);
    const hasLongConsonantRun = /[bcdfghjklmnpqrstvwxyz]{5,}/i.test(gmailUsername);
    const hasValidDots = !gmailUsername.includes("..") &&
        !gmailUsername.startsWith(".") &&
        !gmailUsername.endsWith(".");

    if (!gmailMatch || !hasValidDots || hasLongRepeatedRun || hasLongConsonantRun) {
        showEmailError();
        return;
    }

    const mobile = document.getElementById("mobile").value.trim();
    if (!/^[0-9]{10}$/.test(mobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    const templateParams = {
        name: document.getElementById("name").value.trim(),
        email,
        mobile,
        message: document.getElementById("message").value.trim()
    };

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    try {
        await emailjs.send(
            "service_dwgvnk8",
            "template_5ce385u",
            templateParams
        );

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

// Return to the main ODRS website after successful submission.
document.getElementById("backToOdrsBtn").addEventListener("click", function () {
    window.location.href = "https://odrs-company-io.vercel.app/";
});
