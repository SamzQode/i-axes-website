const MEDIA_SLOTS = [
  { key: "logo-light", label: "Header logo", category: "brand", fallback: "assets/logo-light.png" },
  { key: "logo-dark", label: "Dark logo", category: "brand", fallback: "assets/logo-dark.png" },
  { key: "hero-logo", label: "Hero logo", category: "hero", fallback: "assets/logo-dark.png" },
  {
    key: "hero-keycap",
    label: "Hero keycap image",
    category: "hero",
    fallback: "assets/press-hello.png",
  },
  {
    key: "contact-logo",
    label: "Contact section logo",
    category: "general",
    fallback: "assets/logo-dark.png",
  },
  {
    key: "portfolio-hadreen",
    label: "Portfolio: Hadreen",
    category: "portfolio",
    fallback: "assets/hadreen-application.png",
  },
  {
    key: "portfolio-mortad",
    label: "Portfolio: Mortad",
    category: "portfolio",
    fallback: "assets/bits3 mortad.png",
  },
  {
    key: "portfolio-sarha",
    label: "Portfolio: Sarha",
    category: "portfolio",
    fallback: "assets/bits3 sarha.png",
  },
  {
    key: "portfolio-alphagold",
    label: "Portfolio: AlphaGold",
    category: "portfolio",
    fallback: "assets/bits3 Alpha Gold.png",
  },
  {
    key: "portfolio-clinical",
    label: "Portfolio: Clinical",
    category: "portfolio",
    fallback: "assets/bits3 Clinical.png",
  },
  {
    key: "portfolio-prime-trucks",
    label: "Portfolio: Prime Trucks",
    category: "portfolio",
    fallback: "assets/bits3 Prime Trucks ERP.png",
  },
  {
    key: "portfolio-jankia",
    label: "Portfolio: Jankia",
    category: "portfolio",
    fallback: "assets/bits3 Jankia Website.png",
  },
  {
    key: "portfolio-housemaid",
    label: "Portfolio: Housemaid ERP",
    category: "portfolio",
    fallback: "assets/bits3 Housemaid ERP.png",
  },
];

function getSlotByKey(key) {
  return MEDIA_SLOTS.find((slot) => slot.key === key) || null;
}

module.exports = { MEDIA_SLOTS, getSlotByKey };
