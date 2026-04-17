// ============================================================
//  cart.js — عمليات السلة المشتركة بين كل الصفحات
//  هذا الملف يُضاف في كل صفحة محتاجة سلة
// ============================================================

// مفتاح التخزين في المتصفح (localStorage)
const CART_KEY = "sweet-moments-cart";

// ------ قراءة وحفظ ------

/** قرا السلة من الذاكرة */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

/** احفظ السلة في الذاكرة وحدّث الشارة */
function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateCartBadge(); // كل ما حفظنا نحدّث الشارة
}

// ------ عمليات السلة ------

/** أضف منتج للسلة (أو زوّد الكمية لو موجود) */
function addToCart(product, qty = 1) {
  const items = getCart();
  const index = items.findIndex(item => item.id === product.id);

  if (index >= 0) {
    // المنتج موجود → زوّد الكمية
    items[index].quantity += qty;
  } else {
    // منتج جديد → ضيفه
    items.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: qty });
  }

  saveCart(items);
}

/** شيل منتج من السلة بالـ id */
function removeFromCart(id) {
  const items = getCart().filter(item => item.id !== id);
  saveCart(items);
}

/** غيّر كمية منتج — لو الكمية وصلت صفر يتشال */
function updateQuantity(id, newQty) {
  if (newQty <= 0) {
    removeFromCart(id);
    return;
  }
  const items = getCart();
  const index = items.findIndex(item => item.id === id);
  if (index >= 0) {
    items[index].quantity = newQty;
    saveCart(items);
  }
}

/** فضّي السلة كلها */
function clearCart() {
  saveCart([]);
}

// ------ العمليات الحسابية ------

/** احسب إجمالي السعر (سعر × كمية لكل منتج) */
function cartTotal() {
  return getCart().reduce((total, item) => total + item.price * item.quantity, 0);
}

/** احسب إجمالي عدد القطع */
function cartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}

// ------ تحديث الواجهة ------

/** حدّث الأرقام الحمرا فوق أيقونة السلة */
function updateCartBadge() {
  const count = cartCount();
  document.querySelectorAll(".cart-badge-val").forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
  });
}

/** اعرض رسالة Toast صغيرة */
function showToast(msg, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(1rem)";
    toast.style.transition = "all 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// شغّل تحديث الشارة فور تحميل أي صفحة
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  // Mobile menu toggle — نفس المنطق لكل الصفحات
  const menuBtn  = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const menuIcon = document.getElementById("mobile-menu-icon");

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.contains("open");
      mobileNav.classList.toggle("open");
      menuIcon.innerHTML = isOpen
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
    });
    // غلّق المنيو لما تضغط أي لينك
    mobileNav.querySelectorAll(".mobile-nav-link").forEach(link => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`;
      });
    });
  }
});
