const navLinksContainer = document.querySelector(".nav-links");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelectorAll(".nav-links a");
const siteHeader = document.querySelector(".site-header");

menuButton?.addEventListener("click", () => {
  const isOpen = navLinksContainer?.classList.toggle("open") ?? false;
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinksContainer?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

function initHeaderScroll() {
  if (!siteHeader) return;

  const updateHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

initHeaderScroll();

const contactForm = document.getElementById("contact-form");
const contactMessage = document.getElementById("contact-message");

function getFormMessages() {
  const locale = document.documentElement.lang || "en";
  const content = window.__LOCALE_CONTENT__?.[locale] || {};
  return {
    sending: content["ui.form.sending"] || (locale === "ar" ? "جارٍ الإرسال..." : "Sending..."),
    success: content["ui.form.success"] || (locale === "ar" ? "شكراً لتواصلك معنا." : "Thank you for contacting us."),
    error:
      content["ui.form.error"] ||
      (locale === "ar" ? "تعذّر إرسال رسالتك في الوقت الحالي." : "We could not send your message right now."),
    required:
      content["ui.form.required"] ||
      (locale === "ar" ? "يرجى تعبئة الحقول المطلوبة." : "Please fill the required fields."),
  };
}

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contactMessage) return;

  const messages = getFormMessages();

  contactMessage.textContent = "";
  contactMessage.className = "form-message";

  const submitButton = contactForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  const defaultLabel = submitButton.textContent.trim();
  const sendingLabel = submitButton.dataset.sendingLabel || messages.sending;
  submitButton.textContent = sendingLabel;

  try {
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || messages.required);
    }

    contactForm.reset();
    contactMessage.textContent = data.message || messages.success;
    contactMessage.classList.add("success");
  } catch (error) {
    contactMessage.textContent = error instanceof Error ? error.message : messages.error;
    contactMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = defaultLabel;
  }
});
