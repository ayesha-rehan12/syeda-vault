const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rs = n => "Rs. " + n.toLocaleString("en-PK");
const priceText = p => p.price == null ? "Ask for price" : (p.from ? "From " : "") + rs(p.price);
const isPlaceholder = /^920+$/.test(SHOP.whatsapp);
const waLink = text => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
const track = (name, data) => window.gtag && gtag("event", name, data);
const byId = id => PRODUCTS.find(p => p.id === id);
const PH = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#eee9dc"/><text x="50" y="62" font-size="34" text-anchor="middle" fill="#a8843f">◆</text></svg>');
const imgTag = (p, lazy = true) => `<img src="${p.img || PH}" alt="${esc(p.name)}${p.img ? "" : " (photo coming soon)"}" ${p.fb ? `data-fb="${p.fb}"` : ""} ${lazy ? 'loading="lazy"' : ""}>`;
// A photo that fails to load falls back to its backup picture, then a plain placeholder.
document.addEventListener("error", e => { const t = e.target; if (t.tagName !== "IMG" || t.src === PH) return;
  const fb = t.dataset.fb; delete t.dataset.fb; t.src = fb || PH; }, true);

// Static photos can fail before this script runs, so re-check them.
document.querySelectorAll("img[data-fb]").forEach(i => { if (i.complete && !i.naturalWidth) i.dispatchEvent(new Event("error")); });

/* ---------- Cart ---------- */
const KEY = "syedaVaultCart";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter(i => byId(i.id) && i.qty > 0); } catch { cart = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} };

document.body.insertAdjacentHTML("beforeend", `
<dialog id="cart" aria-labelledby="cart-title">
  <div class="dhead"><h2 id="cart-title">Your <em>cart</em></h2><button class="icon" data-close aria-label="Close cart">✕</button></div>
  <div id="lines"></div>
  <form id="checkout">
    <div class="total"><span id="total-label">Total</span><strong id="total"></strong></div>
    <p class="muted" id="total-note"></p>
    <input name="name" placeholder="Your name" aria-label="Your name" required>
    <input name="area" placeholder="Delivery area" aria-label="Delivery area" required>
    <label class="muted">Needed by (optional)<input name="date" type="date"></label>
    <textarea name="note" rows="2" placeholder="Colours, names, wrist size…" aria-label="Customization note"></textarea>
    <button class="btn wide" value="wa">Checkout on WhatsApp</button>
    <button class="btn ghost wide" value="ig" type="submit">Copy order &amp; open Instagram</button>
    ${isPlaceholder ? '<p class="muted">Demo mode: the WhatsApp number is a placeholder. Instagram ordering works.</p>' : ""}
    <textarea id="copybox" rows="5" readonly hidden aria-label="Your order text"></textarea>
  </form>
</dialog>
<dialog id="quick" aria-label="Product details"></dialog>
<div id="toast" role="status" aria-live="polite"></div>`);

const cartBox = $("#cart"), quick = $("#quick");
let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
function totals() {
  let sum = 0, ask = 0, from = false;
  cart.forEach(i => { const p = byId(i.id); if (p.price == null) ask += i.qty; else { sum += p.price * i.qty; from = from || p.from; } });
  return { sum, ask, from, count: cart.reduce((n, i) => n + i.qty, 0) };
}
function renderCart() {
  const t = totals();
  $$(".count").forEach(c => c.textContent = t.count);
  $("#lines").innerHTML = cart.length ? cart.map(i => { const p = byId(i.id); return `
    <div class="line" data-id="${p.id}">${imgTag(p)}
      <div><h4>${esc(p.name)}</h4><p>${priceText(p)}</p>
        <div class="qty"><button data-q="-1" aria-label="Decrease quantity of ${esc(p.name)}">−</button><span>${i.qty}</span><button data-q="1" aria-label="Increase quantity of ${esc(p.name)}">+</button></div></div>
      <button class="link remove" aria-label="Remove ${esc(p.name)}">Remove</button></div>`; }).join("")
    : '<p class="blank">Your cart is empty. <button class="link" data-close data-go="shop">Browse the collection</button></p>';
  $("#checkout").hidden = !cart.length;
  $("#total-label").textContent = t.from ? "Estimated total, from" : "Total";
  $("#total").textContent = t.sum || !t.ask ? rs(t.sum) : "To be quoted";
  $("#total-note").textContent = (t.ask ? `Plus ${t.ask} item(s) priced on request. ` : "") + "Delivery charge is confirmed on chat.";
}
function add(id, qty = 1) {
  const line = cart.find(i => i.id === id);
  if (line) line.qty = Math.min(99, line.qty + qty); else cart.push({ id, qty: Math.min(99, qty) });
  save(); renderCart(); track("add_to_cart", { item_name: byId(id).name });
}
$("#lines").addEventListener("click", e => {
  const row = e.target.closest(".line"); if (!row) return;
  const i = cart.findIndex(x => x.id === row.dataset.id), step = e.target.dataset.q;
  const hadFocus = step || e.target.classList.contains("remove");
  if (step) cart[i].qty = Math.min(99, cart[i].qty + +step);
  if (e.target.classList.contains("remove") || cart[i].qty < 1) cart.splice(i, 1);
  save(); renderCart();
  if (hadFocus) ($(`.line[data-id="${row.dataset.id}"] [data-q="${step}"]`) || $("#cart [data-close]")).focus();
});
function orderText(f) {
  const t = totals();
  const lines = cart.map(i => { const p = byId(i.id); return `• ${i.qty} x ${p.name}: ${p.price == null ? "price on request" : priceText(p) + " each"}`; });
  return ["Hi Syeda Vault, I want to order:", ...lines, "",
    t.sum ? `${t.from ? "Estimated total from" : "Total"}: ${rs(t.sum)}${t.ask ? " + items to be quoted" : ""}` : "Total: to be quoted",
    `Name: ${f.name.value.trim()}`, `Area: ${f.area.value.trim()}`,
    f.date.value && `Needed by: ${f.date.value}`, f.note.value.trim() && `Note: ${f.note.value.trim()}`,
    "Payment: cash on delivery"].filter(x => x !== "" && x !== false).join("\n");
}
$("#checkout").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, text = orderText(f);
  track("order_click", { item_name: "cart", value: totals().sum });
  if (e.submitter && e.submitter.value === "ig") {
    const box = $("#copybox"); box.value = text; box.hidden = false; box.select();
    navigator.clipboard?.writeText(text).then(() => toast("Order copied. Paste it in our DM."), () => toast("Copy the order text below."));
    window.open(SHOP.instagram, "_blank", "noopener");
  } else window.open(waLink(text), "_blank", "noopener");
});

/* ---------- Product cards and quick view ---------- */
const card = p => `
<article class="card reveal" data-id="${p.id}">
  <button class="pic" data-view aria-label="View details of ${esc(p.name)}">${imgTag(p)}</button>
  <p class="cat">${esc(p.cat)}</p><h3>${esc(p.name)}</h3><p class="desc">${esc(p.desc)}</p>
  <div class="buy"><strong>${priceText(p)}</strong><button class="btn small" data-add aria-label="Add ${esc(p.name)} to cart">Add to cart</button></div>
</article>`;

function openQuick(id) {
  const p = byId(id);
  quick.innerHTML = `<button class="icon close" data-close aria-label="Close details">✕</button>${imgTag(p, false)}
    <div><p class="cat">${esc(p.cat)}</p><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><p class="big">${priceText(p)}</p>
    <label>Quantity <input type="number" id="qv-qty" min="1" max="99" value="1"></label>
    <button class="btn wide" data-qv-add="${p.id}">Add to cart</button>
    <a class="btn ghost wide order" data-item="${esc(p.name)}" href="#">Order this on WhatsApp</a></div>`;
  quick.showModal();
}

/* ---------- Catalogue, search and filters ---------- */
const grid = $("#products");
let category = "All";
function renderShop() {
  if (!grid) return;
  const words = $("#q").value.toLowerCase().trim().split(/\s+/).filter(Boolean), range = $("#price").value, sort = $("#sort").value;
  let list = PRODUCTS.filter(p => {
    const text = `${p.name} ${p.cat} ${p.desc}`.toLowerCase();
    if (category !== "All" && p.cat !== category) return false;
    if (!words.every(w => text.includes(w))) return false;
    if (range === "ask") return p.price == null;
    if (range) { const [lo, hi] = range.split("-").map(Number); return p.price != null && p.price >= lo && p.price <= hi; }
    return true;
  });
  const val = (p, none) => p.price ?? none;
  if (sort === "low") list.sort((a, b) => val(a, Infinity) - val(b, Infinity));
  if (sort === "high") list.sort((a, b) => val(b, -1) - val(a, -1));
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  grid.innerHTML = list.map(card).join("");
  $("#empty").hidden = !!list.length;
  $("#result-count").textContent = `${list.length} ${list.length === 1 ? "item" : "items"}`;
  $$("#chips button").forEach(b => b.setAttribute("aria-pressed", b.textContent === category));
  reveal();
}

/* ---------- Scroll animations ---------- */
const io = "IntersectionObserver" in window && new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { rootMargin: "0px 0px -40px" });
function reveal() { $$(".reveal:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in")); }

/* ---------- Global clicks ---------- */
const nav = $("#nav"), menu = $(".menu");
const setMenu = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
document.addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

document.addEventListener("click", e => {
  const el = s => e.target.closest(s);
  if (el("[data-open-cart]")) cartBox.showModal();
  if (el("[data-close]")) { const go = el("[data-go]"); e.target.closest("dialog").close(); if (go) location.href = "index.html#" + go.dataset.go; }
  if (e.target.tagName === "DIALOG") e.target.close(); // backdrop click
  const inCard = el(".card");
  if (inCard && el("[data-add]")) { add(inCard.dataset.id); toast(`${byId(inCard.dataset.id).name} added to cart`); }
  if (inCard && el("[data-view]")) openQuick(inCard.dataset.id);
  const qv = el("[data-qv-add]");
  if (qv) { add(qv.dataset.qvAdd, Math.max(1, Math.floor(+$("#qv-qty").value) || 1)); quick.close(); cartBox.showModal(); }
  const bundle = el("[data-bundle]");
  if (bundle) { bundle.dataset.bundle.split(",").forEach(id => add(id)); cartBox.showModal(); }
  const order = el(".order");
  if (order) {
    const item = order.dataset.item || "a customized gift";
    order.href = waLink(`Hi Syeda Vault, I want to order: ${item}`); order.target = "_blank"; order.rel = "noopener";
    track("order_click", { item_name: item });
  }
  const cat = el("[data-cat]");
  if (cat) {
    if (grid) { category = cat.dataset.cat; $("#q").value = ""; $("#price").value = ""; renderShop(); }
    else try { sessionStorage.setItem("svCat", cat.dataset.cat); } catch {}
  }
});

/* ---------- Social links ---------- */
$$("[data-social]").forEach(a => {
  const key = a.dataset.social;
  const url = key === "whatsapp" ? waLink("Hi Syeda Vault, I have a question.") : SHOP[key];
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", e => { e.preventDefault(); toast("Coming soon. Find us on Instagram for now."); });
});
$$(".year").forEach(y => y.textContent = new Date().getFullYear());

/* ---------- Page sections ---------- */
if (grid) {
  try { category = sessionStorage.getItem("svCat") || "All"; sessionStorage.removeItem("svCat"); } catch {}
  $("#chips").innerHTML = ["All", ...new Set(PRODUCTS.map(p => p.cat))].map(c => `<button type="button">${esc(c)}</button>`).join("");
  $("#chips").addEventListener("click", e => { if (e.target.tagName === "BUTTON") { category = e.target.textContent; renderShop(); } });
  $("#q").addEventListener("input", renderShop);
  $("#price").addEventListener("change", renderShop);
  $("#sort").addEventListener("change", renderShop);
  $("#reset").addEventListener("click", () => { category = "All"; $("#q").value = $("#price").value = $("#sort").value = ""; renderShop(); });
  $("#ribbon-grid").innerHTML = PRODUCTS.filter(p => p.cat === "Ribbon Bouquets").map(card).join("");
  $("#featured").innerHTML = PRODUCTS.filter(p => p.featured).slice(0, 4).map(card).join("");
  renderShop();

  const demo = REVIEWS.some(r => r.demo);
  $("#review-lead").textContent = demo ? "" : "Notes from our customers.";
  $("#review-list").innerHTML = REVIEWS.map(r => `<blockquote class="reveal">${r.demo ? '<span class="example">Customer Review</span>' : ""}<p>“${esc(r.text)}”</p><cite><b>${esc(r.name)}</b> · ${esc(r.city)}<br>Purchased: ${esc(r.product)}</cite></blockquote>`).join("");
  $("#review-btn").href = waLink("Hi Syeda Vault, here is my review: ");
  $("#review-btn").target = "_blank";
  if (!isPlaceholder) $("#wa-label").textContent = "+" + SHOP.whatsapp;

  $("#contact-form").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    window.open(waLink(`Hi Syeda Vault, I'm ${f.elements.name.value.trim()}.\n${f.elements.message.value.trim()}`), "_blank", "noopener");
    toast(isPlaceholder ? "Demo number: add the real one in config.js" : "Opening WhatsApp…");
  });
}
const form = $("#signup");
if (form) form.addEventListener("submit", e => {
  if (!form.getAttribute("action")) {
    e.preventDefault();
    $("#msg").textContent = "Sign-up is not open yet. Please follow @syeda_vault for updates.";
  } else track("sign_up");
});
renderCart();
reveal();
// Product grids are built by script, so re-apply a #section link once they exist.
if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
