const nav = document.querySelector(".nav-shell");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelectorAll(".nav-links a");

menuButton?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("is-open") ?? false;
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav?.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const contactForm = document.querySelector(".contact-form");
const formSuccess = document.querySelector(".form-success");
const contactPanel = document.querySelector(".contact-panel");
const formError = document.querySelector(".form-error");

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.hidden = true;

  const submitButton = contactForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";

  try {
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch(contactForm.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Contact form failed.");
    }

    contactForm.reset();
    contactPanel?.classList.add("is-submitted");
    if (formSuccess) {
      formSuccess.hidden = false;
    }
  } catch (error) {
    formError.hidden = false;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send an Inquiry";
  }
});
