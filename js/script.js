const CONFIG = {
  whatsappNumero: "5583987192524",
  whatsappDisplay: "(83) 98719-2524",
  instagram: "https://instagram.com/zelodesapego",
  mensagens: {
    comprar:   "Oi! Vim pelo site do Zêlo Desapego 💖 Quero ver o que tem disponível pra comprar.",
    desapegar: "Oi! Vim pelo site do Zêlo Desapego. Tenho um produto pra desapegar e queria enviar pra vocês.",
    grupo: "Oi! Vim pelo site da Zêlo Desapego e gostaria de pedir acesso ao grupo do WhatsApp.",
    procuro:   "Oi! Vim pelo site do Zêlo Desapego. Estou procurando um produto específico, pode me ajudar a garimpar?"
  }
};

function linkWhats(tipo, produto) {
  let texto;
  if (produto) {
    texto = `Oi! Vim pelo site do Zêlo Desapego 💖 Tenho interesse em: ${produto}. Ainda está disponível?`;
  } else {
    texto = CONFIG.mensagens[tipo] || CONFIG.mensagens.comprar;
  }
  return `https://wa.me/${CONFIG.whatsappNumero}?text=${encodeURIComponent(texto)}`;
}

document.querySelectorAll("[data-wa]").forEach(el => {
  el.setAttribute("href", linkWhats(el.dataset.wa, el.dataset.produto));
  el.setAttribute("target", "_blank");
  el.setAttribute("rel", "noopener");
});

document.querySelectorAll("[data-wa-display]").forEach(el => {
  el.textContent = CONFIG.whatsappDisplay;
});

const toggle = document.getElementById("menuToggle");
const menu = document.getElementById("menu");
const overlay = document.getElementById("menuOverlay");

function abrirMenu(abrir) {
  menu.classList.toggle("is-open", abrir);
  toggle.classList.toggle("is-open", abrir);
  toggle.setAttribute("aria-expanded", String(abrir));
  toggle.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  overlay.hidden = !abrir;
  document.body.style.overflow = abrir ? "hidden" : "";
}

toggle.addEventListener("click", () => abrirMenu(!menu.classList.contains("is-open")));
overlay.addEventListener("click", () => abrirMenu(false));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => abrirMenu(false)));

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    abrirMenu(false);
    toggle.focus();
  }
});
window.matchMedia("(max-width: 760px)").addEventListener("change", event => {
  if (!event.matches && menu.classList.contains("is-open")) abrirMenu(false);
});

const cards = document.querySelectorAll(".card[data-category]");
const categoryControls = document.querySelectorAll("[data-category]:not(.card)");
categoryControls.forEach(control => control.addEventListener("click", () => {
  const selected = control.dataset.category;
  let count = 0;
  cards.forEach(card => {
    card.hidden = selected !== "all" && card.dataset.category !== selected;
    if (!card.hidden) count += 1;
  });
  document.querySelectorAll("button[data-category]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.category === selected));
  });
  document.getElementById("filterStatus").textContent =
    count === 1 ? "1 achado na vitrine." : `${count} achados na vitrine.`;
}));

const campaign = document.getElementById("campaign");
const campaignSlides = [...document.querySelectorAll(".campaign__slide")];
const campaignStatus = document.getElementById("campaignStatus");
let currentSlide = 0;

function showCampaign(index) {
  currentSlide = (index + campaignSlides.length) % campaignSlides.length;
  campaignSlides.forEach((slide, position) => { slide.hidden = position !== currentSlide; });
  campaignStatus.textContent = campaignSlides[currentSlide].getAttribute("aria-label");
}

campaign.querySelectorAll("[data-slide-direction]").forEach(button => {
  button.addEventListener("click", () => showCampaign(currentSlide + Number(button.dataset.slideDirection)));
});
campaign.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const wasOnSlide = document.activeElement === campaignSlides[currentSlide];
  showCampaign(currentSlide + (event.key === "ArrowRight" ? 1 : -1));
  if (wasOnSlide) campaignSlides[currentSlide].focus({ preventScroll: true });
});

let touchStart;
campaign.addEventListener("touchstart", event => {
  const { clientX, clientY } = event.touches[0];
  touchStart = { clientX, clientY };
}, { passive: true });
campaign.addEventListener("touchend", event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    if (event.cancelable) event.preventDefault();
    showCampaign(currentSlide + (dx < 0 ? 1 : -1));
  }
  touchStart = null;
}, { passive: false });
campaign.addEventListener("touchcancel", () => { touchStart = null; });

const journeys = document.querySelectorAll("[data-journey]");
journeys.forEach(button => button.addEventListener("click", () => {
  journeys.forEach(control => {
    const active = control === button;
    control.setAttribute("aria-pressed", String(active));
    document.getElementById(control.getAttribute("aria-controls")).hidden = !active;
  });
}));

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const cartMascot = document.getElementById("cartMascot");
let cartPlayed = false;
try { cartPlayed = sessionStorage.getItem("zelo-cart-seen") === "1"; } catch {}
if (!cartPlayed && !reducedMotion.matches) {
  cartMascot.addEventListener("load", () => {
    if (window.scrollY > 100 || reducedMotion.matches) return;
    cartMascot.parentElement.classList.add("is-rolling");
    try { sessionStorage.setItem("zelo-cart-seen", "1"); } catch {}
  }, { once: true });
  cartMascot.src = cartMascot.dataset.src;
}

const reel = document.getElementById("reel");
const videoModal = document.getElementById("videoModal");
const videoModalPlayer = document.getElementById("videoModalPlayer");
const videoModalClose = document.getElementById("videoModalClose");

function abrirVideo(src) {
  videoModalPlayer.src = src;
  videoModal.hidden = false;
  document.body.style.overflow = "hidden";
  videoModalPlayer.play().catch(() => {});
}

function fecharVideo() {
  videoModalPlayer.pause();
  videoModalPlayer.removeAttribute("src");
  videoModalPlayer.load();
  videoModal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll(".reel__card[data-video]").forEach(card => {
  card.addEventListener("click", () => abrirVideo(card.dataset.video));
});

if (videoModal) {
  videoModalClose.addEventListener("click", fecharVideo);
  videoModal.addEventListener("click", e => { if (e.target === videoModal) fecharVideo(); });
}

if (reel) {
  const passo = () => reel.querySelector(".reel__card").offsetWidth + 18;
  document.getElementById("reelNext").addEventListener("click", () => reel.scrollBy({ left: passo(), behavior: "smooth" }));
  document.getElementById("reelPrev").addEventListener("click", () => reel.scrollBy({ left: -passo(), behavior: "smooth" }));
}

document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  abrirMenu(false);
  if (videoModal && !videoModal.hidden) fecharVideo();
});

const palavras = document.querySelectorAll(".switch__word");
if (palavras.length) {
  let p = 0;
  setInterval(() => {
    if (reducedMotion.matches) return;
    palavras[p].classList.remove("is-on");
    p = (p + 1) % palavras.length;
    palavras[p].classList.add("is-on");
  }, 2600);
}

const ano = document.getElementById("ano");
if (ano) ano.textContent = new Date().getFullYear();
