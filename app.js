const products = window.MULELE_PRODUCTS || [];
const cart = {};
let activePhotos = [], activePhotoIndex = 0;
const money = n => new Intl.NumberFormat('pt-AO').format(n) + ' Kz';
const $ = id => document.getElementById(id);
$('year').textContent = new Date().getFullYear();

function renderProducts(){
  const q = $('search').value.toLowerCase(), brand = $('brand-filter').value;
  const list = products.filter(p => (!brand || p.brand.toLowerCase()===brand.toLowerCase()) &&
    (p.model.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.specs.toLowerCase().includes(q)));
  $('product-total').textContent = `${list.length} equipamento(s)`;
  $('products').innerHTML = list.length ? list.map(p => `
    <article class="product-card">
      <div class="product-photo" data-gallery="${p.id}">
        ${p.photos && p.photos.length ? `<img src="${p.photos[0]}" alt="${p.brand} ${p.model}">` : `<div class="photo-placeholder"><span>▱</span>Adicionar fotografias em assets/</div>`}
        <span class="stock-tag">${p.stock>0 ? `${p.stock} disponível(is)` : 'Esgotado'}</span>
      </div>
      <div class="product-info"><div class="product-brand">${p.brand.toUpperCase()}</div><h3>${p.model}</h3>
        <p class="specs">${p.specs}</p><div class="product-bottom"><span class="price">${money(p.price)}</span>
        <button class="add-btn" data-add="${p.id}" ${p.stock<1?'disabled':''}>${p.stock>0?'Adicionar +':'Indisponível'}</button></div>
      </div>
    </article>`).join('') : '<div class="empty-catalog">Não foram encontrados laptops com esses critérios.</div>';
}
function renderCart(){
  const entries = Object.entries(cart).filter(([id,qty])=>qty>0);
  $('cart-count').textContent = entries.reduce((s,[id,q])=>s+q,0);
  $('cart-items').innerHTML = entries.length ? entries.map(([id,qty])=>{
    const p=products.find(x=>x.id===id);
    return `<div class="cart-row"><div><strong>${p.model}</strong>${money(p.price)} × ${qty}</div><div class="qty-controls"><button data-dec="${id}" aria-label="Diminuir">−</button><b>${qty}</b><button data-inc="${id}" aria-label="Aumentar" ${qty>=p.stock?'disabled':''}>+</button><button class="remove" data-remove="${id}" aria-label="Remover">×</button></div></div>`;
  }).join('') : '<p class="empty">Ainda não adicionou laptops à reserva.</p>';
  const total=entries.reduce((s,[id,q])=>s+products.find(p=>p.id===id).price*q,0);
  $('cart-total').textContent=money(total);
}
function openGallery(id){
  const p=products.find(x=>x.id===id); if(!p || !p.photos || !p.photos.length){$('form-message').textContent='As fotografias deste laptop ainda não foram adicionadas ao catálogo.';return;}
  activePhotos=p.photos;activePhotoIndex=0;showPhoto(p);
}
function showPhoto(p){$('lightbox-image').src=activePhotos[activePhotoIndex];$('lightbox-caption').textContent=`${p.brand} ${p.model} · Fotografia ${activePhotoIndex+1} de ${activePhotos.length}`;$('lightbox').classList.add('open');$('lightbox').setAttribute('aria-hidden','false');}
$('products').addEventListener('click',e=>{
  const add=e.target.closest('[data-add]'); if(add){const p=products.find(x=>x.id===add.dataset.add);if((cart[p.id]||0)<p.stock)cart[p.id]=(cart[p.id]||0)+1;renderCart();return;}
  const photo=e.target.closest('[data-gallery]');if(photo)openGallery(photo.dataset.gallery);
});
$('cart-items').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const id=b.dataset.inc||b.dataset.dec||b.dataset.remove;
  if(b.dataset.inc){const p=products.find(x=>x.id===id);if(cart[id]<p.stock)cart[id]++;}
  if(b.dataset.dec)cart[id]=Math.max(0,cart[id]-1);
  if(b.dataset.remove)delete cart[id];renderCart();
});
$('search').addEventListener('input',renderProducts);$('brand-filter').addEventListener('change',renderProducts);
$('lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox'||e.target.closest('.lightbox-close')){$('lightbox').classList.remove('open');$('lightbox').setAttribute('aria-hidden','true');}});
$('lightbox-prev').addEventListener('click',()=>{activePhotoIndex=(activePhotoIndex-1+activePhotos.length)%activePhotos.length;$('lightbox-image').src=activePhotos[activePhotoIndex];});
$('lightbox-next').addEventListener('click',()=>{activePhotoIndex=(activePhotoIndex+1)%activePhotos.length;$('lightbox-image').src=activePhotos[activePhotoIndex];});
$('reservation-form').addEventListener('submit',e=>{
  e.preventDefault();
  const entries=Object.entries(cart).filter(([id,q])=>q>0);
  const phone=$('customer-phone').value.trim();
  if(!entries.length){$('form-message').textContent='Adicione pelo menos um laptop à sua reserva.';return;}
  if(!phone){$('customer-phone').focus();$('form-message').textContent='O número de telemóvel é obrigatório.';return;}
  if(!$('terms').checked){$('form-message').textContent='Confirme que aceita as condições da reserva.';return;}
  const number=(window.MULELE_CONFIG.whatsappNumber||'').replace(/\D/g,'');
  if(!number || number==='COLOQUEAQUIONUMERODALOJA'){
    $('form-message').textContent='O catálogo está pronto, mas falta configurar o WhatsApp da loja em config.js para receber reservas.';
    return;
  }
  const name=$('customer-name').value.trim()||'Não indicado';
  const total=entries.reduce((s,[id,q])=>s+products.find(p=>p.id===id).price*q,0);
  const lines=entries.map(([id,q])=>{const p=products.find(x=>x.id===id);return `• ${p.brand} ${p.model} — ${q} unidade(s) × ${money(p.price)}`;}).join('\n');
  const msg=`PEDIDO DE RESERVA — MULELE-PC\nNome: ${name}\nTelemóvel: ${phone}\n\n${lines}\n\nTotal estimado: ${money(total)}\n\nCompreendo que o pagamento deve ser feito até 4 horas do dia útil em vigor e que o pagamento e levantamento são presenciais na MULELE-PC ou na Gráfica OTCHISSOLA (cruzamento a seguir à Lavandaria X, antes do Hotel Lubango).`;
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(msg)}`,'_blank','noopener');
  $('form-message').textContent='O WhatsApp foi aberto com os detalhes. Envie a mensagem para concluir o pedido.';
});
renderProducts();renderCart();
