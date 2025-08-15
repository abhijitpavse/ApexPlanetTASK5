/* ==========
   CAPSTONE APP – Abhijit
   - Dynamic catalog (search, filter, sort, paginate)
   - Persistent cart (localStorage)
   - Lazy images & deferred scripts
   - Accessible & responsive
   - Client-side form validation
========== */

// ---------- Utilities ----------
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const currency = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

// ---------- State ----------
const state = {
  page: 1,
  pageSize: 12, // items per page
  search: '',
  category: 'all',
  maxPrice: 50000,
  sort: 'featured',
  inStockOnly: false,
  products: [],
  cart: loadCart()
};

// ---------- Demo Catalog (25+ items) ----------
const PRODUCTS = [
  {id:1,  name:'AirPods Pro',          category:'audio',       price:4999,  rating:4.4, stock:24, img:'https://tse3.mm.bing.net/th/id/OIP.axRE9ybBhdcyB8h9dMDlzgHaII?pid=Api&P=0&h=180', tag:'New'},
  {id:2,  name:'BassBoom Headphones',   category:'audio',       price:2999,  rating:4.2, stock:0,  img:'https://tse1.mm.bing.net/th/id/OIP.GhhstmV_xOcae0K0nEgDjwHaHa?pid=Api&P=0&h=180', tag:'OOS'},
  {id:3,  name:'FitX Smart Watch',      category:'wearables',   price:6999,  rating:4.6, stock:12, img:'https://tse3.mm.bing.net/th/id/OIP.h4LQgmQSY-cCjlN0hBfnxAHaHa?pid=Api&P=0&h=180', tag:'Hot'},
  {id:4,  name:'Pulse Fitness Band',    category:'wearables',   price:2499,  rating:4.1, stock:42, img:'https://tse1.mm.bing.net/th/id/OIP.CkcnD4PPSTCz1cVex9BjBAHaE8?pid=Api&P=0&h=180'},
  {id:5,  name:'Stream Mini Speaker',   category:'audio',       price:1799,  rating:4.3, stock:58, img:'https://tse1.mm.bing.net/th/id/OIP.FXgo3-R78BQZAg6Ry3swpwHaIy?pid=Api&P=0&h=180'},
  {id:6,  name:'Neo VR Headset',        category:'gaming',      price:11999, rating:4.5, stock:7,  img:'https://tse2.mm.bing.net/th/id/OIP.TMWDXkBXzRMU0SCXd_OTiQHaGd?pid=Api&P=0&h=180'},
  {id:7,  name:'Pro RGB Keyboard',      category:'gaming',      price:3499,  rating:4.0, stock:31, img:'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1200&auto=format&fit=crop'},
  {id:8,  name:'SilentClick Mouse',     category:'accessories', price:999,   rating:4.2, stock:120,img:'https://images.unsplash.com/photo-1587825140400-9cf97f2b7b9a?q=80&w=1200&auto=format&fit=crop'},
  {id:9,  name:'Titan Laptop Stand',    category:'accessories', price:1499,  rating:4.4, stock:57, img:'https://tse1.mm.bing.net/th/id/OIP.MrTELQJCsgOk5yMJ-WJJyQHaKu?pid=Api&P=0&h=180'},
  {id:10, name:'MagCharge 20k Power',   category:'accessories', price:1999,  rating:4.3, stock:83, img:'https://tse4.mm.bing.net/th/id/OIP.ENJLIWfRvDoHNwJsTaWbHAHaHa?pid=Api&P=0&h=180'},
  {id:11, name:'Orbit Smart Bulb',      category:'smart-home',  price:1299,  rating:4.2, stock:65, img:'https://tse3.mm.bing.net/th/id/OIP.HnhNOySSB2lHNqe-aCFa_wHaHa?pid=Api&P=0&h=180'},
  {id:12, name:'GuardCam 2K',           category:'smart-home',  price:5499,  rating:4.5, stock:19, img:'https://tse4.mm.bing.net/th/id/OIP.sD6-zLbdYr58jSPcrP-nMgHaHa?pid=Api&P=0&h=180'},
  {id:13, name:'Echo Soundbar',         category:'audio',       price:8999,  rating:4.6, stock:9,  img:'https://tse1.mm.bing.net/th/id/OIP.Ie9ITTv72xujwk72BFfIwwHaE8?pid=Api&P=0&h=180'},
  {id:14, name:'Pro Webcam 1080p',      category:'accessories', price:2499,  rating:4.1, stock:41, img:'https://tse2.mm.bing.net/th/id/OIP.O4lLEclxJjKRCVwICF_AzQHaGX?pid=Api&P=0&h=180'},
  {id:15, name:'AirPurify Mini',        category:'smart-home',  price:4999,  rating:4.3, stock:22, img:'https://tse4.mm.bing.net/th/id/OIP.QrOzDj9dIgjrR32t47c4vAHaHa?pid=Api&P=0&h=180'},
  {id:16, name:'Stream Deck Micro',     category:'gaming',      price:4599,  rating:4.4, stock:16, img:'https://tse1.mm.bing.net/th/id/OIP.sWCmH4_rBS2G5galysBmTQHaFk?pid=Api&P=0&h=180'},
  {id:17, name:'Nano Drone',            category:'gaming',      price:9999,  rating:4.0, stock:5,  img:'https://tse2.mm.bing.net/th/id/OIP.pjFE4Ukrt6J1A6fzOWEaggHaHa?pid=Api&P=0&h=180'},
  {id:18, name:'4K Action Cam',         category:'accessories', price:10999, rating:4.5, stock:11, img:'https://tse4.mm.bing.net/th/id/OIP.IuGrxEcsTDyu1CDf4gzdEAHaHa?pid=Api&P=0&h=180'},
  {id:19, name:'Smart Thermostat',      category:'smart-home',  price:7999,  rating:4.4, stock:18, img:'https://tse4.mm.bing.net/th/id/OIP.pq-Fq_k0fW9sUVG-MbNPlQHaE8?pid=Api&P=0&h=180'},
  {id:20, name:'UltraSlim Laptop 14"',  category:'laptops',     price:48999, rating:4.7, stock:8,  img:'https://tse3.mm.bing.net/th/id/OIP.GngPEQYrC-PUcug5kTQtewHaHa?pid=Api&P=0&h=180'},
  {id:21, name:'Creator Laptop 15"',    category:'laptops',     price:69999, rating:4.8, stock:4,  img:'https://tse1.mm.bing.net/th/id/OIP.z91Dy3qvcXMtwp6IeLA4NgAAAA?pid=Api&P=0&h=180'},
  {id:22, name:'Desk LED Bar',          category:'accessories', price:1299,  rating:4.3, stock:77, img:'https://tse1.mm.bing.net/th/id/OIP.z91Dy3qvcXMtwp6IeLA4NgAAAA?pid=Api&P=0&h=180'},
  {id:23, name:'Noise Cancelling Buds', category:'audio',       price:6499,  rating:4.5, stock:14, img:'https://tse1.mm.bing.net/th/id/OIP.WTJfE2H2WpY9tUfk1ONa3gHaHa?pid=Api&P=0&h=180'},
  {id:24, name:'Wireless Charger Duo',  category:'accessories', price:2199,  rating:4.1, stock:53, img:'https://tse2.mm.bing.net/th/id/OIP.rHox0sOf17DCdwsH-k5cNAAAAA?pid=Api&P=0&h=180'},
  {id:25, name:'Smart Lock',            category:'smart-home',  price:8999,  rating:4.2, stock:10, img:'https://images.unsplash.com/photo-1558002038-1055907df827?q=80&w=1200&auto=format&fit=crop'},
  {id:26, name:'Gaming Chair Lite',     category:'gaming',      price:11999, rating:4.1, stock:13, img:'https://tse2.mm.bing.net/th/id/OIP.K9Uyx7hoBUHSRRxYEAaNXQHaHa?pid=Api&P=0&h=180'},
  {id:27, name:'Smart Plug 2-Pack',     category:'smart-home',  price:1799,  rating:4.4, stock:91, img:'https://tse4.mm.bing.net/th/id/OIP.Tslh3s8rkYmjeK01z2p3pwHaHa?pid=Api&P=0&h=180'},
  {id:28, name:'Noise Meter',           category:'accessories', price:1899,  rating:3.9, stock:22, img:'https://tse1.mm.bing.net/th/id/OIP.0r8auDyyjWP4YRN2I4lJLgHaHa?pid=Api&P=0&h=180'}
];

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
  // year
  $('#year').textContent = new Date().getFullYear();

  // nav toggle
  const toggle = $('.nav-toggle');
  const nav = $('#primary-nav');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // controls
  $('#searchInput').addEventListener('input', (e) => { state.search = e.target.value.trim().toLowerCase(); state.page = 1; render(); });
  $('#categorySelect').addEventListener('change', (e) => { state.category = e.target.value; state.page = 1; render(); });
  $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; state.page = 1; render(); });
  $('#priceRange').addEventListener('input', (e) => { state.maxPrice = Number(e.target.value); $('#priceValue').textContent = currency(state.maxPrice); state.page = 1; render(); });
  $('#inStockOnly').addEventListener('change', (e) => { state.inStockOnly = e.target.checked; state.page = 1; render(); });

  // pagination
  $('#prevPage').addEventListener('click', () => { state.page = Math.max(1, state.page - 1); render(); });
  $('#nextPage').addEventListener('click', () => { state.page = Math.min(getTotalPages(), state.page + 1); render(); });

  // cart drawer
  $('#openCartBtn').addEventListener('click', openCart);
  $('#closeCartBtn').addEventListener('click', closeCart);
  $('#clearCartBtn').addEventListener('click', clearCart);

  // products
  state.products = PRODUCTS.slice();
  $('#priceValue').textContent = currency(state.maxPrice);

  // first render
  render();
  renderCart();
});

// ---------- Catalog rendering ----------
function getFilteredSorted() {
  const term = state.search;
  let items = state.products.filter(p => {
    const matchesTerm = !term || p.name.toLowerCase().includes(term);
    const matchesCat = state.category === 'all' || p.category === state.category;
    const matchesPrice = p.price <= state.maxPrice;
    const matchesStock = !state.inStockOnly || p.stock > 0;
    return matchesTerm && matchesCat && matchesPrice && matchesStock;
  });

  switch (state.sort) {
    case 'price-asc': items.sort((a,b)=>a.price-b.price); break;
    case 'price-desc': items.sort((a,b)=>b.price-a.price); break;
    case 'rating-desc': items.sort((a,b)=>b.rating-a.rating); break;
    case 'name-asc': items.sort((a,b)=>a.name.localeCompare(b.name)); break;
    default: /* featured: stable order */ break;
  }
  return items;
}

function getTotalPages(){ return Math.max(1, Math.ceil(getFilteredSorted().length / state.pageSize)); }

function render(){
  const grid = $('#grid');
  grid.setAttribute('aria-busy', 'true');
  grid.innerHTML = '';

  const items = getFilteredSorted();
  const totalPages = getTotalPages();
  state.page = clamp(state.page, 1, totalPages);

  const start = (state.page - 1) * state.pageSize;
  const pageItems = items.slice(start, start + state.pageSize);

  pageItems.forEach(p => grid.appendChild(renderCard(p)));

  // pagination ui
  $('#pageInfo').textContent = `Page ${state.page} of ${totalPages}`;
  $('#prevPage').disabled = state.page <= 1;
  $('#nextPage').disabled = state.page >= totalPages;

  grid.setAttribute('aria-busy', 'false');
}

function renderCard(p){
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-media">
      <span class="badge-corner">${p.tag ? p.tag : p.stock>0 ? 'In Stock' : 'Out of Stock'}</span>
      <img src="${p.img}&auto=compress&cs=tinysrgb&w=900" alt="${p.name}" loading="lazy" decoding="async">
    </div>
    <div class="card-body">
      <h3>${p.name}</h3>
      <div class="meta">
        <span class="price">${currency(p.price)}</span>
        <span class="rating" aria-label="Rating ${p.rating} out of 5">⭐ ${p.rating}</span>
      </div>
      <div class="card-actions">
        <div class="qty" aria-label="Quantity selector">
          <button type="button" aria-label="Decrease quantity">−</button>
          <input type="number" value="1" min="1" inputmode="numeric" aria-label="Quantity">
          <button type="button" aria-label="Increase quantity">+</button>
        </div>
        <button class="btn add" type="button"${p.stock>0?'':' disabled'}>Add to Cart</button>
      </div>
      <p class="muted">Category: ${p.category} • ${p.stock>0?`${p.stock} left`:'Out of stock'}</p>
    </div>
  `;

  const [minus, qtyInput, plus] = $$('.qty *', card);
  minus.addEventListener('click', ()=> qtyInput.value = Math.max(1, Number(qtyInput.value)-1));
  plus.addEventListener('click', ()=> qtyInput.value = Number(qtyInput.value)+1);
  $('.add', card).addEventListener('click', ()=> addToCart(p, Number(qtyInput.value) || 1));

  return card;
}

// ---------- Cart ----------
function loadCart(){
  try{ return JSON.parse(localStorage.getItem('capstone_cart')) || []; }
  catch{ return []; }
}
function saveCart(){ localStorage.setItem('capstone_cart', JSON.stringify(state.cart)); }

function addToCart(product, qty=1){
  const found = state.cart.find(i => i.id === product.id);
  if(found) found.qty += qty;
  else state.cart.push({id:product.id, name:product.name, price:product.price, img:product.img, qty});
  renderCart();
}

function removeFromCart(id){
  state.cart = state.cart.filter(i=>i.id!==id);
  renderCart();
}

function clearCart(){
  state.cart = [];
  renderCart();
}

function cartTotal(){
  return state.cart.reduce((sum, i)=> sum + i.qty * i.price, 0);
}

function renderCart(){
  saveCart();
  $('#cartCount').textContent = String(state.cart.reduce((n,i)=>n+i.qty,0));
  $('#cartItemsCount').textContent = String(state.cart.reduce((n,i)=>n+i.qty,0));
  $('#cartTotal').textContent = currency(cartTotal());

  const list = $('#cartList');
  list.innerHTML = '';
  if(state.cart.length === 0){
    list.innerHTML = `<p class="muted">Your cart is empty. Add some products!</p>`;
    return;
  }
  state.cart.forEach(item=>{
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <img src="${item.img}&w=400" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <div class="muted">${item.qty} × ${currency(item.price)}</div>
      </div>
      <button class="icon-btn" aria-label="Remove ${item.name}">🗑️</button>
    `;
    $('.icon-btn', row).addEventListener('click', ()=> removeFromCart(item.id));
    list.appendChild(row);
  });
}

// Drawer helpers
function openCart(){ const d = $('#cartDrawer'); d.hidden = false; requestAnimationFrame(()=> d.classList.add('open')); }
function closeCart(){ const d = $('#cartDrawer'); d.classList.remove('open'); setTimeout(()=> d.hidden = true, 180); }

// ---------- Form Validation ----------
$('#checkoutForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const form = e.currentTarget;
  const fields = ['fullName','email','phone','address'];
  let valid = true;

  fields.forEach(id=>{
    const el = $('#'+id);
    const err = el.nextElementSibling;
    err.textContent = '';
    if(!el.checkValidity()){
      valid = false;
      if(el.validity.valueMissing) err.textContent = 'This field is required.';
      else if(el.validity.typeMismatch && el.type==='email') err.textContent = 'Please enter a valid email.';
      else if(el.validity.patternMismatch && el.name==='phone') err.textContent = 'Use a valid phone number.';
      else if(el.validity.tooShort) err.textContent = `Please enter at least ${el.minLength} characters.`;
    }
  });

  const status = $('#formStatus');
  if(!valid){
    status.textContent = 'Please fix the errors above and try again.';
    return;
  }

  // Simulate order success
  status.textContent = 'Submitting…';
  setTimeout(()=>{
    status.textContent = 'Order placed! (Demo) — thank you.';
    clearCart();
    form.reset();
    $('#priceValue').textContent = currency(state.maxPrice);
  }, 800);
});

// ---------- Progressive enhancements ----------
// Intersection Observer to gently reveal sections (optional)
const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries)=>{
  entries.forEach(ent=>{
    if(ent.isIntersecting){
      ent.target.style.transition = 'opacity .5s ease, transform .5s ease';
      ent.target.style.opacity = '1';
      ent.target.style.transform = 'none';
      observer.unobserve(ent.target);
    }
  });
}, {threshold:.1}) : null;

$$('.section').forEach(sec=>{
  sec.style.opacity = '.001';
  sec.style.transform = 'translateY(12px)';
  observer?.observe(sec);
});
