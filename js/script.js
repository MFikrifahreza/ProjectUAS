/* ===== Data produk (array of objects) ===== */
const products = [
  {
    id: 1,
    name: "Ransel Kanvas Laptop 15\"",
    category: "Ransel",
    price: 285000,
    desc: "Ransel kanvas water-repellent dengan kompartemen laptop hingga 15 inci.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Tote Bag Kanvas Resleting",
    category: "Tote Bag",
    price: 145000,
    desc: "Tote bag cotton twill tebal dengan resleting utama dan saku dalam.",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Sling Bag Ringkas",
    category: "Sling Bag",
    price: 165000,
    desc: "Tas selempang kecil untuk dompet, ponsel, dan barang harian lainnya.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Tas Kerja Kulit Sintetis",
    category: "Tas Kerja",
    price: 375000,
    desc: "Tas kerja kulit sintetis dengan tali selempang yang bisa dilepas.",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Ransel Rolltop",
    category: "Ransel",
    price: 320000,
    desc: "Ransel rolltop dengan kapasitas yang bisa disesuaikan, cocok untuk kuliah dan perjalanan singkat.",
    image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Crossbody Magnetik",
    category: "Sling Bag",
    price: 155000,
    desc: "Tas crossbody dengan kancing magnetik dan tali nilon.",
    image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=600&q=80"
  }
];

const FREE_SHIPPING_MIN = 300000;
const SHIPPING_FEE = 20000;
const MAX_QTY = 99;

let activeCategory = "Semua";

/* ===== Helper ===== */
function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// baca localStorage dengan aman; data rusak dianggap kosong
function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getCart() {
  return readStorage("nusabag_cart");
}

function saveCart(cart) {
  localStorage.setItem("nusabag_cart", JSON.stringify(cart));
  updateCartBadge();
}

// percabangan: gratis ongkir jika subtotal mencapai batas
function getShippingCost(subtotal) {
  if (subtotal === 0 || subtotal >= FREE_SHIPPING_MIN) return 0;
  return SHIPPING_FEE;
}

// perulangan for + continue: item rusak dilewati
function calcSubtotal(cart) {
  let subtotal = 0;
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    if (!item || !(item.qty > 0) || !(item.price >= 0)) continue;
    subtotal += item.price * item.qty;
  }
  return subtotal;
}

function updateCartBadge() {
  const cart = getCart();
  let totalQty = 0;
  for (let i = 0; i < cart.length; i++) {
    totalQty += cart[i].qty;
  }
  $("#cart-badge").text(totalQty);
}

let toastTimer;
function showToast(message) {
  const $toast = $("#toast");
  if (!$toast.length) return;
  $toast.text(message).addClass("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.removeClass("show"), 2500);
}

/* ===== Katalog ===== */
function renderProducts(productList) {
  const $grid = $("#product-grid");
  $grid.empty();

  if (productList.length === 0) {
    $grid.html('<p class="empty-state">Produk yang dicari tidak ditemukan.</p>');
    return;
  }

  productList.forEach((item) => {
    const name = escapeHTML(item.name);
    const $card = $(`
      <article class="product-card">
        <img src="${escapeHTML(item.image)}" alt="${name}" class="product-img" loading="lazy">
        <div class="product-body">
          <span class="product-category">${escapeHTML(item.category)}</span>
          <h3 class="product-title">${name}</h3>
          <p class="product-desc">${escapeHTML(item.desc)}</p>
          <div class="product-footer">
            <span class="product-price">${formatRupiah(item.price)}</span>
            <button class="btn btn-primary btn-sm add-btn" data-id="${item.id}">+ Keranjang</button>
          </div>
        </div>
      </article>
    `);
    $grid.append($card);
  });
}

function filterAndSearch() {
  const keyword = $("#search-input").val().toLowerCase().trim();

  const filtered = products.filter((item) => {
    const matchCategory = activeCategory === "Semua" || item.category === activeCategory;
    const text = `${item.name} ${item.category} ${item.desc}`.toLowerCase();
    return matchCategory && text.includes(keyword);
  });

  // stop(true, true) mencegah animasi menumpuk saat mengetik cepat
  $("#product-grid").stop(true, true).hide();
  renderProducts(filtered);
  $("#product-grid").fadeIn(200);
}

function addToCart(productId) {
  const selected = products.find((p) => p.id === productId);
  if (!selected) return;

  const cart = getCart();
  let found = false;

  // cari item yang sudah ada; berhenti begitu ketemu
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === productId) {
      cart[i].qty = Math.min(cart[i].qty + 1, MAX_QTY);
      found = true;
      break;
    }
  }

  if (!found) cart.push({ ...selected, qty: 1 });

  saveCart(cart);
  showToast(`"${selected.name}" ditambahkan ke keranjang.`);
}

/* ===== Keranjang ===== */
function renderCartPage() {
  const $container = $("#cart-items-container");
  if (!$container.length) return;

  const cart = getCart();
  $("#checkout-btn").prop("disabled", cart.length === 0);
  $container.empty();

  if (cart.length === 0) {
    $container.html(`
      <div class="empty-state">
        <p>Keranjang belanjamu masih kosong.</p><br>
        <a href="index.html" class="btn btn-primary">Mulai Belanja</a>
      </div>
    `);
    updateSummary(0);
    return;
  }

  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    if (!item || !(item.qty > 0) || !(item.price >= 0)) continue; // lewati data rusak

    const name = escapeHTML(item.name);
    const $row = $(`
      <div class="cart-item">
        <img src="${escapeHTML(item.image)}" alt="${name}">
        <div class="cart-item-info">
          <h4>${name}</h4>
          <span>${formatRupiah(item.price)}</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn qty-minus" data-index="${i}" aria-label="Kurangi jumlah ${name}">−</button>
          <span aria-live="polite">${item.qty}</span>
          <button class="qty-btn qty-plus" data-index="${i}" aria-label="Tambah jumlah ${name}">+</button>
        </div>
        <div class="cart-item-subtotal">${formatRupiah(item.price * item.qty)}</div>
        <button class="remove-btn" data-index="${i}" aria-label="Hapus ${name} dari keranjang">Hapus</button>
      </div>
    `);
    $container.append($row);
  }

  updateSummary(calcSubtotal(cart));
}

function updateSummary(subtotal) {
  const shipping = getShippingCost(subtotal);
  $("#summary-subtotal").text(formatRupiah(subtotal));
  $("#summary-shipping").text(subtotal >= FREE_SHIPPING_MIN ? "Gratis" : formatRupiah(shipping));
  $("#summary-total").text(formatRupiah(subtotal + shipping));
}

function changeQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;

  cart[index].qty = Math.min(cart[index].qty + delta, MAX_QTY);
  if (cart[index].qty <= 0) cart.splice(index, 1);

  saveCart(cart);
  renderCartPage();
}

function removeItem(index) {
  const cart = getCart();
  if (!cart[index]) return;

  cart.splice(index, 1);
  saveCart(cart);
  renderCartPage();
  showToast("Produk dihapus dari keranjang.");
}

/* ===== Validasi form checkout ===== */
function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  document.getElementById(errorId).textContent = message;
  input.classList.toggle("input-error", Boolean(message));
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function validateName(v) {
  if (!v) return "Nama wajib diisi.";
  if (v.length < 3) return "Nama minimal 3 karakter.";
  return "";
}

function validateEmail(v) {
  if (!v) return "Email wajib diisi.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Format email tidak valid. Contoh: nama@email.com";
  return "";
}

function validatePhone(v) {
  if (!v) return "Nomor WhatsApp wajib diisi.";
  if (!/^[0-9]+$/.test(v)) return "Nomor hanya boleh berisi angka.";
  if (!/^08[0-9]{8,11}$/.test(v)) return "Nomor harus diawali 08 dan terdiri dari 10-13 digit.";
  return "";
}

function validateShipping(v) {
  return v === "" ? "Silakan pilih metode pengiriman." : "";
}

function validateAddress(v) {
  if (!v) return "Alamat wajib diisi.";
  if (v.length < 10) return "Alamat minimal 10 karakter.";
  return "";
}

function initCheckoutForm() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const fields = [
    ["customer-name", "error-name", validateName],
    ["customer-email", "error-email", validateEmail],
    ["customer-phone", "error-phone", validatePhone],
    ["shipping-method", "error-shipping", validateShipping],
    ["customer-address", "error-address", validateAddress]
  ];

  // hapus pesan error begitu pengguna memperbaiki isian
  fields.forEach(([inputId, errorId]) => {
    const el = document.getElementById(inputId);
    el.addEventListener("input", () => setFieldError(inputId, errorId, ""));
    el.addEventListener("change", () => setFieldError(inputId, errorId, ""));
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const cart = getCart();
    if (cart.length === 0) {
      showToast("Keranjang masih kosong. Pilih tas terlebih dahulu.");
      return;
    }

    let firstInvalid = null;
    const values = {};

    fields.forEach(([inputId, errorId, validate]) => {
      const el = document.getElementById(inputId);
      const value = el.value.trim();
      values[inputId] = value;

      const msg = validate(value);
      setFieldError(inputId, errorId, msg);
      if (msg && !firstInvalid) firstInvalid = el;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const subtotal = calcSubtotal(cart);

    const newOrder = {
      orderId: "INV-" + Date.now().toString().slice(-6),
      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
      customerName: values["customer-name"],
      customerEmail: values["customer-email"],
      customerPhone: values["customer-phone"],
      shippingMethod: values["shipping-method"],
      address: values["customer-address"],
      items: cart,
      totalPaid: subtotal + getShippingCost(subtotal)
    };

    const orders = readStorage("nusabag_orders");
    orders.unshift(newOrder);
    localStorage.setItem("nusabag_orders", JSON.stringify(orders));

    saveCart([]);
    document.getElementById("checkout-btn").disabled = true; // cegah klik ganda
    showToast("Pesanan berhasil dibuat. Invoice: " + newOrder.orderId);
    setTimeout(() => {
      window.location.href = "riwayat.html";
    }, 1500);
  });
}

/* ===== Riwayat pesanan ===== */
function renderHistoryPage() {
  const $list = $("#order-history-list");
  if (!$list.length) return;

  const orders = readStorage("nusabag_orders");
  $list.empty();

  if (orders.length === 0) {
    $list.html(`
      <div class="card-panel empty-state">
        <p>Belum ada riwayat pesanan.</p><br>
        <a href="index.html" class="btn btn-primary">Belanja Sekarang</a>
      </div>
    `);
    return;
  }

  orders.forEach((order) => {
    let itemsHtml = "";
    (order.items || []).forEach((item) => {
      itemsHtml += `<div>• ${escapeHTML(item.name)} (${item.qty}x) — ${formatRupiah(item.price * item.qty)}</div>`;
    });

    const $card = $(`
      <article class="order-card" data-id="${escapeHTML(order.orderId)}">
        <div class="order-header">
          <div>
            <span class="order-id">${escapeHTML(order.orderId)}</span> • <small>${escapeHTML(order.date)}</small>
          </div>
          <div class="order-actions">
            <span class="status-pill">Pesanan Diproses</span>
            <button class="remove-btn order-delete">Hapus</button>
          </div>
        </div>
        <div class="order-meta">
          <div><strong>Penerima:</strong> ${escapeHTML(order.customerName)}</div>
          <div><strong>Kontak:</strong> ${escapeHTML(order.customerPhone)}<br>${escapeHTML(order.customerEmail || "-")}</div>
          <div><strong>Kurir:</strong> ${escapeHTML(order.shippingMethod)}</div>
          <div><strong>Alamat:</strong> ${escapeHTML(order.address)}</div>
        </div>
        <div class="order-items-list">${itemsHtml}</div>
        <div class="order-total-bar">
          <span>Total Pembayaran</span>
          <span>${formatRupiah(order.totalPaid)}</span>
        </div>
      </article>
    `);
    $list.append($card);
  });
}

/* ===== Inisialisasi & event ===== */
$(document).ready(function () {
  updateCartBadge();

  // --- Katalog ---
  if ($("#product-grid").length) {
    renderProducts(products);

    $(".filter-btn").on("click", function () {
      $(".filter-btn").removeClass("active");
      $(this).addClass("active");
      activeCategory = $(this).data("category");
      filterAndSearch();
    });

    $("#search-input").on("input", filterAndSearch);

    // .on() delegasi: kartu dibuat dinamis oleh renderProducts
    $("#product-grid")
      .on("click", ".add-btn", function () {
        addToCart(Number($(this).data("id")));
      })
      .on("mouseenter", ".product-card", function () {
        $(this).addClass("hovered");
      })
      .on("mouseleave", ".product-card", function () {
        $(this).removeClass("hovered");
      });
  }

  // --- Keranjang ---
  renderCartPage();

  $("#cart-items-container")
    .on("click", ".qty-minus", function () {
      changeQty(Number($(this).data("index")), -1);
    })
    .on("click", ".qty-plus", function () {
      changeQty(Number($(this).data("index")), 1);
    })
    .on("click", ".remove-btn", function () {
      const index = Number($(this).data("index"));
      $(this).prop("disabled", true);
      $(this).closest(".cart-item").slideUp(200, function () {
        $(this).remove();
        removeItem(index);
      });
    });

  initCheckoutForm();

  // --- Riwayat ---
  renderHistoryPage();

  $("#order-history-list").on("click", ".order-delete", function () {
    const $card = $(this).closest(".order-card");
    const id = $card.attr("data-id");

    const orders = readStorage("nusabag_orders").filter((o) => o.orderId !== id);
    localStorage.setItem("nusabag_orders", JSON.stringify(orders));

    $card.fadeOut(200, function () {
      $(this).remove();
      if ($("#order-history-list .order-card").length === 0) renderHistoryPage();
    });
    showToast("Pesanan " + id + " dihapus.");
  });

  $("#clear-history-btn").on("click", function () {
    if (!confirm("Hapus semua riwayat pesanan? Tindakan ini tidak bisa dibatalkan.")) return;
    localStorage.removeItem("nusabag_orders");
    renderHistoryPage();
    showToast("Riwayat pesanan dibersihkan.");
  });
});