/* Medical Hospital Group — sayt skripti: animatsiyalar va ariza formasi */
(function () {
  "use strict";
  const cfg = window.CLINIC_CONFIG || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Hero sarlavhasi: so'zma-so'z chiqishi ---------- */
  const h1 = $(".hero h1");
  if (h1) {
    const words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.innerHTML = words
      .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}" class="${i >= 2 && i <= 4 ? "accent" : ""}">${w}</span></span>`)
      .join(" ");
  }

  /* ---------- Navigatsiya ---------- */
  const nav = $("#nav");
  const burger = $("#burger");
  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 24);
    updateSteps();
    parallax();
  };
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  $$(".links a, .nav-cta").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Ko'rinishda paydo bo'lish ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
  );
  $$("[data-reveal]").forEach((el) => io.observe(el));

  /* ---------- Qadamlar chizig'i ---------- */
  const steps = $("#steps");
  const stepItems = steps ? $$("li", steps) : [];
  function updateSteps() {
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height + vh * 0.1)));
    steps.style.setProperty("--p", p.toFixed(3));
    stepItems.forEach((li, i) => li.classList.toggle("on", p > (i + 0.2) / stepItems.length));
  }

  /* ---------- Hero parallaksi ---------- */
  const heroVisual = $("#heroVisual");
  const heroImg = heroVisual && $(".photo-frame img", heroVisual);
  function parallax() {
    if (reduce || !heroImg) return;
    const y = Math.min(window.scrollY, 700);
    heroImg.style.transform = `scale(1.08) translateY(${y * 0.05}px)`;
  }
  if (heroVisual && !reduce && window.matchMedia("(pointer:fine)").matches) {
    heroVisual.addEventListener("pointermove", (e) => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      $$(".float", heroVisual).forEach((el, i) => {
        const k = (i + 1) * 9;
        el.style.translate = `${x * k}px ${y * k}px`;
      });
    });
    heroVisual.addEventListener("pointerleave", () => $$(".float", heroVisual).forEach((el) => (el.style.translate = "")));
  }

  /* ---------- Kartalar: yengil egilish, tugmalar: magnit ---------- */
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    $$(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 12}px, ${((e.clientY - r.top) / r.height - 0.5) * 10 - 2}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- Xizmat tanlash: kartadan formaga ---------- */
  const form = $("#leadForm");
  const serviceSel = form.elements.service;
  $$("[data-pick]").forEach((el) =>
    el.addEventListener("click", (e) => {
      const value = el.dataset.pick;
      const opt = Array.from(serviceSel.options).find((o) => o.textContent.trim() === value);
      if (opt) serviceSel.value = opt.value || opt.textContent;
      if (el.tagName === "BUTTON") {
        e.preventDefault();
        $("#yozilish").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
      }
    })
  );

  /* ---------- Telefon maskasi: +998 90 123 45 67 ---------- */
  const phone = form.elements.phone;
  function formatPhone(raw) {
    let d = raw.replace(/\D/g, "");
    if (d.startsWith("998")) d = d.slice(3);
    d = d.slice(0, 9);
    const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
    return d ? "+998 " + p.join(" ") : "";
  }
  phone.addEventListener("input", () => {
    phone.value = formatPhone(phone.value);
  });
  phone.addEventListener("focus", () => {
    if (!phone.value) phone.value = "+998 ";
  });
  phone.addEventListener("blur", () => {
    if (phone.value.trim() === "+998") phone.value = "";
  });

  /* ---------- Forma yuborish ---------- */
  const errBox = $("#formError");
  const btn = $("#submitBtn");
  const success = $("#success");

  function crmEndpoint() {
    let base = (cfg.crmUrl || "").replace(/\/+$/, "");
    // Mahalliy sinov uchun: ?crm=http://localhost:3077 (faqat localhost'da ishlaydi)
    const local = ["localhost", "127.0.0.1"].includes(location.hostname);
    const q = new URLSearchParams(location.search).get("crm");
    if (local && q) base = q.replace(/\/+$/, "");
    return base + "/api/public/lead";
  }
  function showError(msg, field) {
    errBox.textContent = msg;
    errBox.hidden = false;
    $$(".field", form).forEach((f) => f.classList.remove("bad"));
    if (field) {
      field.closest(".field").classList.add("bad");
      field.focus();
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    const name = form.elements.name.value.trim();
    const digits = phone.value.replace(/\D/g, "");
    if (name.length < 2) return showError("Ismingizni kiriting.", form.elements.name);
    if (digits.length !== 12) return showError("Telefon raqamini to'liq kiriting, masalan: +998 90 123 45 67.", phone);

    btn.disabled = true;
    btn.classList.add("loading");
    try {
      const res = await fetch(crmEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: phone.value,
          service: form.elements.service.value,
          message: form.elements.message.value.trim(),
          website: form.elements.website.value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Yuborib bo'lmadi. Keyinroq urinib ko'ring.");
      form.classList.add("done");
      success.hidden = false;
    } catch (err) {
      const offline = err instanceof TypeError;
      showError(offline ? "Aloqa o'rnatilmadi. Internetni tekshirib, qayta urinib ko'ring." : err.message);
    } finally {
      btn.disabled = false;
      btn.classList.remove("loading");
    }
  });

  $("#again").addEventListener("click", () => {
    form.reset();
    form.classList.remove("done");
    success.hidden = true;
  });

  /* ---------- Aloqa ma'lumotlari (config.js dan) ---------- */
  const contacts = $("#contacts");
  const icon = (id) => `<svg><use href="#${id}"/></svg>`;
  const rows = [];
  if (cfg.phone) rows.push(`<a class="row" href="tel:${cfg.phone.replace(/[^+\d]/g, "")}">${icon("i-phone")}<span>${cfg.phone}</span></a>`);
  if (cfg.address) rows.push(`<div class="row">${icon("i-pin")}<span>${cfg.address}</span></div>`);
  if (cfg.hours) rows.push(`<div class="row">${icon("i-clock")}<span>${cfg.hours}</span></div>`);
  if (cfg.telegram) rows.push(`<a class="row" href="${cfg.telegram}" target="_blank" rel="noopener">${icon("i-arrow")}<span>Telegram</span></a>`);
  if (cfg.instagram) rows.push(`<a class="row" href="${cfg.instagram}" target="_blank" rel="noopener">${icon("i-arrow")}<span>Instagram</span></a>`);
  if (rows.length) contacts.insertAdjacentHTML("beforeend", rows.join(""));

  $("#year").textContent = new Date().getFullYear();

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
