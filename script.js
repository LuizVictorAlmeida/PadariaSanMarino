// Telefone/WhatsApp configurável no fechamento (referência local: 11 5082-2157)
const SAN_MARINO_WA = "551150822157";

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initSmartDaypart();
  initOrderForm();
});

function initMenu() {
  const btn = document.getElementById("menuToggle");
  const nav = document.getElementById("mobileNav");
  if (!btn || !nav) return;
  const setOpen = (o) => {
    btn.setAttribute("aria-expanded", String(o));
    nav.setAttribute("aria-hidden", String(!o));
    nav.classList.toggle("is-open", o);
  };
  btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
}

function initSmartDaypart() {
  const btns = document.querySelectorAll(".moment-btn");
  const panels = document.querySelectorAll(".moment-panel");

  const activate = (id) => {
    btns.forEach((b) => {
      const active = b.dataset.moment === id;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    panels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === id));
  };

  btns.forEach((b) => b.addEventListener("click", () => activate(b.dataset.moment)));

  // Auto-select current São Paulo daypart & live open status (06h00 - 21h30)
  try {
    const parts = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value || 9);
    const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
    const mins = h * 60 + m;

    const isOpen = mins >= 360 && mins <= 1290; // 06:00 to 21:30
    const dot = document.querySelector(".live-dot");
    const label = document.getElementById("liveLabel");
    if (dot && label) {
      dot.classList.toggle("is-closed", !isOpen);
      label.textContent = isOpen
        ? "Aberto agora (até 21h30) · Rua Santa Cruz, 994"
        : "Abre amanhã às 06h00 · Rua Santa Cruz, 994";
    }

    if (h >= 11 && h < 16) activate("almoco");
    else if (h >= 16) activate("noite");
    else activate("manha");
  } catch {
    activate("manha");
  }
}

function initOrderForm() {
  const form = document.getElementById("smForm");
  const dateInput = document.getElementById("smDate");
  const err = document.getElementById("smErr");
  if (!form) return;

  const today = new Date().toISOString().split("T")[0];
  if (dateInput) {
    dateInput.min = today;
    dateInput.value = today;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    err.textContent = "";

    const name = document.getElementById("smName").value.trim();
    const service = document.getElementById("smService").value;
    const rawDate = dateInput.value;
    const details = document.getElementById("smDetails").value.trim();

    if (!name) {
      err.textContent = "Informe seu nome para enviar a solicitação.";
      document.getElementById("smName").focus();
      return;
    }

    const formatted = rawDate ? rawDate.split("-").reverse().join("/") : "A combinar";
    const lines = [
      "Olá Padaria San Marino (Rua Santa Cruz, 994)! Vim pelo site e gostaria de informações sobre:",
      "",
      `*Nome:* ${name}`,
      `*Pedido:* ${service}`,
      `*Data:* ${formatted}`
    ];
    if (details) lines.push(`*Detalhes:* ${details}`);

    window.open(
      `https://wa.me/${SAN_MARINO_WA}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  });
}
