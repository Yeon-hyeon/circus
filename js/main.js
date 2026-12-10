/* 화면을 만들고 움직임을 주는 코드입니다. 글/이미지는 data.js 에서 고치세요. */
const $ = (s) => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; // 기기의 '동작 줄이기' 설정
document.documentElement.classList.add("js");

// 이미지 칸 만들기: 이미지가 없거나 못 불러오면 '준비 중' 표시
function media(src, label, extraClass = "") {
  const cls = extraClass ? ` class="${extraClass}"` : "";
  const img = src ? `<img src="${src}" alt="${label}"${cls} onerror="this.remove()">` : "";
  return `<div class="media"><div class="ph"><span class="ph-icon">✦</span><b>${label}</b><small>이미지 준비 중</small></div>${img}</div>`;
}

// data-text="hero.title" 같은 칸에 글 채우기
document.querySelectorAll("[data-text]").forEach((el) => {
  el.textContent = el.dataset.text.split(".").reduce((o, k) => o[k], SITE);
});
document.title = SITE.siteName;
$("#year").textContent = new Date().getFullYear();

const { hero, creator, world } = SITE;
$("#heroLeft").innerHTML = media(hero.left.image, hero.left.name, hero.left.cropClass || "") + `<strong>${hero.left.name}</strong>`;
$("#heroRight").innerHTML = media(hero.right.image, hero.right.name, hero.right.cropClass || "") + `<strong>${hero.right.name}</strong>`;
$("#logo").innerHTML = hero.logoImage ? `<img src="${hero.logoImage}" alt="${hero.logoText}">` : `<span>${hero.logoText}</span>`;

$("#charList").innerHTML = SITE.characters.map((c, i) => `
  <div class="reveal" style="--delay:${(i % 4) * 0.1}s"><button class="char tilt" data-i="${i}" style="--c:${c.color};--c2:${c.color2};--dark:${c.dark}">
    ${media(c.image, c.en, c.cropClass || "")}<span class="char-name"><small>${c.role}</small>${c.en}</span>
  </button></div>`).join("");

$("#galleryList").innerHTML = SITE.gallery.map((g, i) => `
  <div class="reveal" style="--delay:${(i % 3) * 0.1}s"><button data-i="${i}">${media(g.image, g.caption, g.cropClass || "")}</button></div>`).join("");

// 마지막 영역에 떠다니는 카드
$("#floaters").innerHTML = SITE.characters.slice(0, 4).map((c) => `<div style="--c:${c.color};--c2:${c.color2};--dark:${c.dark}">${media(c.image, c.en, c.cropClass || "")}</div>`).join("");

// 팝업 창
const modal = $("#modal");
function openModal(html, c = {}) {
  $("#modalBody").innerHTML = html;
  const v = { c: c.color || "#e2b95b", c2: c.color2 || "#7d1c34", dark: c.dark || "#1f1b27", ink: c.ink || "#f3ecdf" };
  Object.entries(v).forEach(([k, val]) => modal.style.setProperty("--" + k, val));
  modal.showModal();
  document.body.style.overflow = "hidden";
}
modal.addEventListener("close", () => (document.body.style.overflow = ""));
modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest(".close")) modal.close(); });

$("#charList").addEventListener("click", (e) => {
  const btn = e.target.closest("button"); if (!btn) return;
  const c = SITE.characters[btn.dataset.i];
  const rows = Object.entries(c.profile).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  openModal(`<div class="detail">${media(c.image, c.en, c.cropClass || "")}<div><h3>${c.en}</h3><dl><dt>이름</dt><dd>${c.name}</dd>${rows}</dl><p>${c.story}</p></div></div>`, c);
});
$("#galleryList").addEventListener("click", (e) => {
  const btn = e.target.closest("button"); if (!btn) return;
  const g = SITE.gallery[btn.dataset.i];
  openModal(`<figure>${media(g.image, g.caption, g.cropClass || "")}<figcaption>${g.caption}</figcaption></figure>`);
});

// 스크롤하면 나타나기
const io = new IntersectionObserver((list) => list.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
}), { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

addEventListener("scroll", () => {
  $(".nav").classList.toggle("solid", scrollY > 40);
}, { passive: true });

if (!calm) {
  // 마우스를 따라 첫 화면이 살짝 움직임
  $(".hero").addEventListener("pointermove", (e) => {
    $(".hero").style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    $(".hero").style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });
  // 카드 기울기
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
  // 빛가루
  const cv = $("#sparks"), g = cv.getContext("2d");
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  const dots = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 0.5, s: Math.random() * 0.0007 + 0.0002, p: Math.random() * 6 }));
  (function draw(t = 0) {
    g.clearRect(0, 0, cv.width, cv.height);
    dots.forEach((d) => {
      d.y = d.y < 0 ? 1 : d.y - d.s;
      g.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t / 900 + d.p));
      g.fillStyle = "#f1cf7a"; g.beginPath();
      g.arc(d.x * cv.width + Math.sin(t / 1500 + d.p) * 12, d.y * cv.height, d.r, 0, 7); g.fill();
    });
    requestAnimationFrame(draw);
  })();
}