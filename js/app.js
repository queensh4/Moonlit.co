// app.js — basic product data, slider, cart, meloncat animation, checkout game, testimonials using localStorage

const PRODUCTS = [
  {
    id: 'm1',
    title: 'Meloncat Plush',
    price: 'Rp 120.000',
    img: 'images/meloncat1.svg',
    bestseller: true
  },
  {
    id: 'm2',
    title: 'Moon Velvet Scarf',
    price: 'Rp 85.000',
    img: 'images/scarf.svg',
    bestseller: true
  },
  {
    id: 'm3',
    title: 'Vintage Tote Bag',
    price: 'Rp 99.000',
    img: 'images/tote.svg',
    bestseller: true
  },
  {
    id: 'm4',
    title: 'Rose Gold Pin',
    price: 'Rp 45.000',
    img: 'images/pin.svg',
    bestseller: false
  },
  {
    id: 'm5',
    title: 'Dusty Mauve Candle',
    price: 'Rp 65.000',
    img: 'images/candle.svg',
    bestseller: true
  },
];

document.addEventListener('DOMContentLoaded', ()=> {
  document.getElementById('year').textContent = new Date().getFullYear();
  initProducts();
  initSlider();
  initCart();
  initTestimonials();
  initCheckoutGame();
});

function initProducts(){
  const grid = document.getElementById('product-grid');
  const template = document.getElementById('product-template');
  PRODUCTS.forEach(p=>{
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.product-card');
    card.querySelector('.product-image').src = p.img;
    card.querySelector('.product-image').alt = p.title;
    card.querySelector('.product-title').textContent = p.title;
    card.querySelector('.product-price').textContent = p.price;
    const addBtn = clone.querySelector('.add-to-cart');
    addBtn.addEventListener('click', (e)=> addToCart(p, e));
    const viewBtn = clone.querySelector('.view');
    viewBtn.addEventListener('click', ()=> showProductModal(p));
    grid.appendChild(clone);
  });
}

function initSlider(){
  const slider = document.getElementById('product-slider');
  const best = PRODUCTS.filter(p=>p.bestseller).slice(0,5);
  best.forEach(p=>{
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.innerHTML = `
      <img src="${p.img}" alt="${p.title}" />
      <strong>${p.title}</strong>
      <div>${p.price}</div>
      <button class="btn add-small">Tambah</button>
    `;
    slide.querySelector('.add-small').addEventListener('click', (e)=> addToCart(p, e));
    slider.appendChild(slide);
  });

  let idx = 0;
  const slides = slider.querySelectorAll('.slide');
  function update(){
    slides.forEach((s,i)=> s.style.transform = \`translateX(\${(i-idx)*260}px)\`);
  }
  document.getElementById('prev').addEventListener('click', ()=>{ idx = Math.max(0, idx-1); update(); });
  document.getElementById('next').addEventListener('click', ()=>{ idx = Math.min(slides.length-1, idx+1); update(); });
  update();
}

function initCart(){
  const cart = loadCart();
  updateCartCount(cart.length);
  document.getElementById('cart-btn').addEventListener('click', ()=> alert('Keranjang: ' + cart.map(i=>i.title).join(', ') || 'Kosong'));
  document.getElementById('start-checkout').addEventListener('click', startCheckout);
}

function addToCart(product, event){
  // meloncat animation: clone image and fly to cart
  const img = (event.target.closest('.product-card') || document).querySelector('img') || document.getElementById('hero-product');
  if(img){
    const clone = img.cloneNode(true);
    const rect = img.getBoundingClientRect();
    clone.style.position='fixed';
    clone.style.left=rect.left+'px';
    clone.style.top=rect.top+'px';
    clone.style.width=rect.width+'px';
    clone.style.height=rect.height+'px';
    clone.style.transition='transform 700ms ease, opacity 700ms ease';
    clone.style.zIndex=9999;
    document.body.appendChild(clone);
    const cartBtn = document.getElementById('cart-btn');
    const cartRect = cartBtn.getBoundingClientRect();
    requestAnimationFrame(()=>{
      clone.style.transform = \`translate(\${cartRect.left-rect.left}px,\${cartRect.top-rect.top}px) scale(0.2)\`;
      clone.style.opacity='0.6';
    });
    setTimeout(()=> clone.remove(), 800);
  }

  const cart = loadCart();
  cart.push({id:product.id, title:product.title, price:product.price});
  localStorage.setItem('moon_cart', JSON.stringify(cart));
  updateCartCount(cart.length);
  refreshCheckoutSummary();
}

function updateCartCount(n){ document.getElementById('cart-count').textContent = n; }

function loadCart(){ try{ return JSON.parse(localStorage.getItem('moon_cart')||'[]') }catch(e){ return [] } }

function showProductModal(p){
  alert(p.title + "\nHarga: " + p.price + "\n(klik Tambah untuk memasukkan ke keranjang)");
}

/* Checkout game (progress bar interactive) */
let gameInterval = null;
function initCheckoutGame(){
  document.getElementById('tap-btn').addEventListener('click', ()=> {
    // add energy based on current pointer position
    const pointer = document.getElementById('meter-pointer');
    const fill = document.getElementById('meter-fill');
    const pointerLeft = parseFloat(getComputedStyle(pointer).left);
    const parentWidth = pointer.parentElement.getBoundingClientRect().width;
    const pct = (pointerLeft / parentWidth) * 100;
    // reward more when pointer near middle (sweet spot)
    const sweet = Math.abs(pct - 50);
    const gain = Math.max(2, 20 - sweet/2);
    const current = parseFloat(fill.style.width || 0);
    fill.style.width = Math.min(100, current + gain) + '%';
    if(parseFloat(fill.style.width) >= 100){
      finishCheckout(true);
    }
  });

  document.getElementById('tap-btn').disabled = true;
}

function refreshCheckoutSummary(){
  const cart = loadCart();
  const summary = document.getElementById('checkout-summary');
  const startBtn = document.getElementById('start-checkout');
  if(cart.length === 0){
    summary.innerHTML = '<p>Keranjang kosong.</p><button id="start-checkout" class="btn" disabled>Mulai Checkout</button>';
  } else {
    summary.innerHTML = '<p>Item di keranjang: <strong>' + cart.length + '</strong></p><ul>' + cart.map(i=>'<li>'+i.title+' - '+i.price+'</li>').join('') + '</ul><button id="start-checkout" class="btn">Mulai Checkout</button>';
    document.getElementById('start-checkout').addEventListener('click', startCheckout);
  }
  document.getElementById('cart-count').textContent = cart.length;
}

function startCheckout(){
  // show game area
  document.getElementById('checkout-game').style.display = 'flex';
  document.getElementById('checkout-game').setAttribute('aria-hidden','false');
  document.getElementById('tap-btn').disabled = false;
  document.getElementById('meter-fill').style.width = '0%';
  // pointer animation already running via CSS; just ensure result area cleared
  document.getElementById('checkout-result').textContent = '';
}

function finishCheckout(success){
  document.getElementById('tap-btn').disabled = true;
  if(success){
    document.getElementById('checkout-result').textContent = 'Checkout berhasil! Terima kasih telah berbelanja ✨';
    // clear cart
    localStorage.removeItem('moon_cart');
    updateCartCount(0);
    refreshCheckoutSummary();
  } else {
    document.getElementById('checkout-result').textContent = 'Checkout gagal, coba lagi.';
  }
}

/* Testimonials - stored in localStorage */
function initTestimonials(){
  const list = document.getElementById('testi-list');
  const stored = JSON.parse(localStorage.getItem('moon_testimonials')||'[]');
  renderTestimonials(stored);
  document.getElementById('testi-form').addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = document.getElementById('testi-name').value || 'Anon';
    const text = document.getElementById('testi-text').value.trim();
    if(!text) return;
    const obj = {name, text, date: new Date().toISOString()};
    stored.unshift(obj);
    localStorage.setItem('moon_testimonials', JSON.stringify(stored));
    renderTestimonials(stored);
    document.getElementById('testi-form').reset();
    alert('Terima kasih atas testimoni kamu!');
  });
}

function renderTestimonials(list){
  const container = document.getElementById('testi-list');
  container.innerHTML = '';
  if(!list.length) container.innerHTML = '<p>Belum ada testimoni. Jadilah yang pertama!</p>';
  list.slice(0,10).forEach(t=>{
    const el = document.createElement('div');
    el.className = 'testi';
    el.innerHTML = '<strong>'+escapeHtml(t.name)+'</strong><p>'+escapeHtml(t.text)+'</p><small>'+new Date(t.date).toLocaleString()+'</small>';
    container.appendChild(el);
  });
}

/* small helpers */
function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

/* initial render */
refreshCheckoutSummary();
