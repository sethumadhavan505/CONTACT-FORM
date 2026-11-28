// EmailJS Public Key
emailjs.init("6ou6FUbff378jGxUO");

const form = document.getElementById("contact-form");
const sendBtn = document.getElementById("sendBtn");

// Submit contact form
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (sendBtn.disabled) return;

    const email = document.getElementById("email").value.trim();
    if (!email) {
        alert("Please enter your email address.");
        document.getElementById("email").focus();
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address.");
        document.getElementById("email").focus();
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
