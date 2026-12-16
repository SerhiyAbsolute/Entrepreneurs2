const cartKey = 'hidden-fit-demo-cart-v1';
const imageByProduct = {
  'Mini Mystery Box': 'y2k-look.jpg',
  'Standard Mystery Box': 'vintage-sport.jpg',
  'Premium Mystery Box': 'gorpcore-jacket.svg'
};

const cartDrawer = document.querySelector('#cartDrawer');
const drawerScrim = document.querySelector('#drawerScrim');
const cartItems = document.querySelector('#cartItems');
const bagCount = document.querySelector('#bagCount');
const drawerCount = document.querySelector('#drawerCount');
const cartSubtotal = document.querySelector('#cartSubtotal');
const toast = document.querySelector('#toast');
let cart = readCart();
let selectedVibe = 'Vintage Sport';
let toastTimer;

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* The bag still works for this visit. */ }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2300);
}

function formatPrice(value) {
  return `${Number(value).toLocaleString('cs-CZ')} Kč`;
}

function renderCart() {
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  bagCount.textContent = quantity;
  drawerCount.textContent = `(${quantity})`;
  cartSubtotal.textContent = formatPrice(subtotal);

  if (!cart.length) {
    cartItems.innerHTML = '<div class="empty-bag"><span>✳</span><h3>Nothing in here.<br>Yet.</h3><p>Your next favourite fit is only a box away.</p><button class="button button-dark" id="continueShopping" type="button">Explore the boxes <span>↗</span></button></div>';
    document.querySelector('#continueShopping')?.addEventListener('click', closeCart);
    document.querySelector('#demoCheckout').disabled = true;
    return;
  }

  document.querySelector('#demoCheckout').disabled = false;
  cartItems.replaceChildren(...cart.map((item, index) => {
    const row = document.createElement('article');
    row.className = 'cart-row';
    const image = document.createElement('img');
    image.className = 'cart-thumb';
    image.src = imageByProduct[item.name];
    image.alt = '';
    const info = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'cart-row-title';
    title.textContent = item.name;
    const meta = document.createElement('p');
    meta.className = 'cart-row-meta';
    meta.textContent = `${item.size} · ${item.vibe} · Qty ${item.quantity}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-item';
    remove.textContent = 'Remove';
    remove.addEventListener('click', () => removeFromCart(index));
    info.append(title, meta, remove);
    const price = document.createElement('strong');
    price.className = 'cart-row-price';
    price.textContent = formatPrice(item.price * item.quantity);
    row.append(image, info, price);
    return row;
  }));
}

function addToCart(name, price, size) {
  const existing = cart.find(item => item.name === name && item.size === size && item.vibe === selectedVibe);
  if (existing) existing.quantity += 1;
  else cart.push({ name, price: Number(price), size, vibe: selectedVibe, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${name} added to your bag ✳`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add('is-open');
  drawerScrim.classList.add('is-open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('drawer-open');
  document.querySelector('#closeCart').focus();
}

function closeCart() {
  cartDrawer.classList.remove('is-open');
  drawerScrim.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('drawer-open');
  document.querySelector('#openCart').focus();
}

document.querySelectorAll('.add-button').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    addToCart(button.dataset.product, button.dataset.price, card.querySelector('.size-select').value);
  });
});

const vibeDescriptions = {
  'Y2K': { slug: 'y2k', line: 'Playful color and throwback energy.' },
  'Vintage Sport': { slug: 'sport', line: 'Retro team energy, every day.' },
  'Gorpcore': { slug: 'gorpcore', line: 'Outdoor function meets city style.' }
};

function selectVibe(vibe) {
  selectedVibe = vibe;
  document.body.dataset.vibe = vibeDescriptions[vibe].slug;
  document.querySelectorAll('[data-vibe]').forEach(button => {
    const active = button.dataset.vibe === vibe;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelector('#vibeStatus').innerHTML = `YOUR VIBE: <b>${vibe.toUpperCase()}</b>`;
  document.querySelector('#heroVibeName').textContent = vibe.toUpperCase();
  document.querySelector('#heroVibeLine').textContent = vibeDescriptions[vibe].line;
  showToast(`${vibe} selected — nice choice.`);
}

document.querySelectorAll('[data-vibe]').forEach(button => {
  button.addEventListener('click', () => selectVibe(button.dataset.vibe));
});

document.querySelectorAll('.heart-button').forEach(button => {
  button.addEventListener('click', () => {
    const saved = button.classList.toggle('is-saved');
    button.setAttribute('aria-pressed', String(saved));
    showToast(saved ? 'Saved for later ♥' : 'Removed from saved boxes');
  });
});

document.querySelector('#openCart').addEventListener('click', openCart);
document.querySelector('#closeCart').addEventListener('click', closeCart);
drawerScrim.addEventListener('click', closeCart);
document.querySelector('#demoCheckout').addEventListener('click', () => {
  showToast('This is a school project demo — no real order is placed.');
});

const menuToggle = document.querySelector('#menuToggle');
const mainNav = document.querySelector('#mainNav');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.classList.toggle('is-open');
  mainNav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menuToggle.classList.remove('is-open');
  mainNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
}));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && cartDrawer.classList.contains('is-open')) closeCart();
});

document.documentElement.classList.add('has-js');
const revealTargets = document.querySelectorAll('.section-heading, .product-card, .vibe-card, .step-card, .story-image, .story-copy, .business-top, .business-stats, .campaign-copy, .campaign-poster, .faq-list, .closing-cta');
revealTargets.forEach((element, index) => {
  element.classList.add('reveal-on-scroll');
  element.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`);
});
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  revealTargets.forEach(element => revealObserver.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add('is-visible'));
}

renderCart();
