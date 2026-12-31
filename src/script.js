const navToggle = document.querySelector("#nav-toggle");
const navMenu = document.querySelector("#nav-menu");
const contactForm = document.querySelector("#contact-form");
const formMessage = document.querySelector("#form-message");

if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
        const isHidden = navMenu.classList.toggle("hidden");
        navToggle.setAttribute("aria-expanded", String(!isHidden));
    });
}

if (contactForm && formMessage) {
     contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            return; }

        formMessage.textContent =
            "Validasi berhasil. Form ini belum terhubung ke layanan pengiriman pesan.";
        formMessage.className = "text-sm text-pink-400";

        contactForm.reset();
    });
}