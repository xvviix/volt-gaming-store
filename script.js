// VOLT - Interactions - Fixed (custom cursor removed)

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Scroll progress + header
const prog = $('#scrollProgress');
window.addEventListener('scroll', ()=>{
  const h = document.documentElement;
  const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  if(prog) prog.style.transform = `scaleX(${scrolled/100})`;
  const header = $('#header');
  if(!header) return;
  if(window.scrollY > 40){
    header.style.background = 'rgba(6,6,9,.92)';
    header.style.borderBottomColor = 'rgba(255,255,255,0.14)';
  } else {
    header.style.background = 'rgba(6,6,9,.72)';
    header.style.borderBottomColor = 'rgba(255,255,255,0.08)';
  }
}, {passive:true});

// Magnetic buttons (subtle, fixed for mobile)
$$('.magnetic').forEach(btn=>{
  let isTouch = window.matchMedia('(pointer:coarse)').matches;
  if(isTouch) return;
  btn.addEventListener('mousemove', e=>{
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${x*0.15}px, ${y*0.3}px)`;
  });
  btn.addEventListener('mouseleave', ()=> btn.style.transform='translate(0,0)');
});

// Tilt hero - disabled on touch
const heroTilt = $('#heroTilt');
if(heroTilt && window.matchMedia('(pointer:fine)').matches){
  heroTilt.addEventListener('mousemove', e=>{
    const r = heroTilt.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - 0.5;
    const y = (e.clientY - r.top)/r.height - 0.5;
    heroTilt.style.transform = `perspective(1000px) rotateY(${x*8}deg) rotateX(${-y*8}deg)`;
  });
  heroTilt.addEventListener('mouseleave',()=> heroTilt.style.transform='perspective(1000px) rotateY(0) rotateX(0)');
}

// Burger + mobile nav - FIX: close on link click + outside click
const burger = $('#burger');
const mobileNav = $('#mobileNav');
if(burger && mobileNav){
  burger.addEventListener('click', (e)=>{
    e.stopPropagation();
    const isOpen = mobileNav.classList.toggle('open');
    burger.classList.toggle('active', isOpen);
    burger.setAttribute('aria-expanded', isOpen);
  });
  // close when clicking a link
  mobileNav.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{
      mobileNav.classList.remove('open');
      burger.classList.remove('active');
      burger.setAttribute('aria-expanded','false');
    });
  });
  // close when clicking outside
  document.addEventListener('click', (e)=>{
    if(!mobileNav.classList.contains('open')) return;
    if(!mobileNav.contains(e.target) && !burger.contains(e.target)){
      mobileNav.classList.remove('open');
      burger.classList.remove('active');
    }
  });
  // close on escape
  document.addEventListener('keydown', (e)=>{
    if(e.key==='Escape'){
      mobileNav.classList.remove('open');
      burger.classList.remove('active');
    }
  });
}

// Cart logic - FIX: persistent + feedback
let cart = parseInt(localStorage.getItem('volt_cart')||'0');
const cartCountEl = $('#cartCount');
function updateCart(){ if(cartCountEl) cartCountEl.textContent = cart; localStorage.setItem('volt_cart', cart); }
updateCart();

function showToast(msg){
  const t = $('#toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=>t.classList.remove('show'), 2400);
}

// add to cart
$$('[data-add]').forEach(b=>{
  b.addEventListener('click', e=>{
    e.preventDefault(); e.stopPropagation();
    cart++; updateCart();
    const card = b.closest('.product-card');
    if(card){
      card.style.transform='scale(.97)';
      setTimeout(()=>card.style.transform='',160);
    }
    showToast('به سبد اضافه شد ✓');
  });
});

// cart button click -> show status
$('#cartBtn')?.addEventListener('click', ()=>{
  if(cart===0) showToast('سبد خرید شما خالی است — یک محصول اضافه کنید.');
  else showToast(`${cart} محصول در سبد شما — تسویه حساب به‌زودی فعال می‌شود.`);
});

// like button toggle
$$('.product-like').forEach(like=>{
  like.addEventListener('click', (e)=>{
    e.preventDefault(); e.stopPropagation();
    const active = like.textContent === '❤' || like.classList.contains('liked');
    if(active){
      like.textContent='♡';
      like.classList.remove('liked');
      like.style.background='rgba(0,0,0,.5)';
      like.style.color='';
    } else {
      like.textContent='❤';
      like.classList.add('liked');
      like.style.background='var(--accent)';
      like.style.color='#000';
      showToast('به علاقه‌مندی‌ها اضافه شد');
    }
  });
});

// Filter tabs - FIX: opacity reset + no stuck hidden after observer
const tabs = $$('.tab');
const cards = $$('.product-card');
tabs.forEach(tab=>{
  tab.addEventListener('click',()=>{
    tabs.forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    const f = tab.dataset.filter;
    cards.forEach(c=>{
      const cat = c.dataset.cat;
      const shouldShow = f==='all' || cat===f;
      if(shouldShow){
        c.style.display='';
        // force visible for observer edge case
        c.style.opacity='1';
        c.style.transform='translateY(0)';
        c.animate([{opacity:0, transform:'translateY(12px)'},{opacity:1, transform:'translateY(0)'}],{duration:380, easing:'cubic-bezier(.16,1,.3,1)'});
      } else {
        c.style.display='none';
      }
    });
  });
});

// Builder configurator
const styleBtns = $$('#styleGroup .chip');
const prioBtns = $$('#priorityGroup .chip');
const budgetRange = $('#budgetRange');
const budgetValue = $('#budgetValue');
const resultList = $('#resultList');
const fpsVal = $('#fpsVal');
let state = {style:'fps', prio:'perf', budget:65};

function renderBuilder(){
  if(!budgetRange) return;
  if(budgetValue) budgetValue.textContent = budgetRange.value;
  state.budget = parseInt(budgetRange.value);
  let gpu, cpu, periph, audio, fps;
  if(state.budget < 50){ gpu='RTX 4060 Ti'; cpu='Ryzen 5 7600'; periph='Razer DeathAdder + Huntsman Mini'; audio='Arctis 5'; fps=144; }
  else if(state.budget < 90){ gpu='RTX 4070 Super'; cpu='Ryzen 7 7800X3D'; periph='Wooting 80HE + Superlight 2'; audio='Nova Pro Wireless'; fps=240; }
  else { gpu='RTX 4080 Super'; cpu='Ryzen 9 7950X3D'; periph='Wooting 80HE + Viper V3 Pro + SCUF Reflex'; audio='Nova Pro + GoXLR Mini'; fps=360; }

  if(state.style==='moba'){ periph = periph.replace('Wooting','Keychron Q1 HE +'); fps = Math.round(fps*0.9); }
  if(state.style==='story'){ audio='Arctis Nova Pro + Sennheiser HD 560S'; fps = Math.round(fps*0.75); }

  if(state.prio==='aesthetic'){ periph+=' + Light Bar + Nanoleaf'; }
  if(state.prio==='comfort'){ periph+=' + Secretlab Titan'; }

  if(resultList){
    resultList.innerHTML = `<li>🖥️ PC: ${gpu} + ${cpu}</li><li>⌨️ ${periph}</li><li>🎧 ${audio}</li>`;
  }
  if(fpsVal) fpsVal.textContent = fps;
}

if(budgetRange){
  budgetRange.addEventListener('input', renderBuilder);
  styleBtns.forEach(b=>b.addEventListener('click',()=>{
    styleBtns.forEach(x=>x.classList.remove('active')); b.classList.add('active'); state.style=b.dataset.style; renderBuilder();
  }));
  prioBtns.forEach(b=>b.addEventListener('click',()=>{
    prioBtns.forEach(x=>x.classList.remove('active')); b.classList.add('active'); state.prio=b.dataset.prio; renderBuilder();
  }));
  renderBuilder();
}

// Newsletter + CTA
$('#newsletterForm')?.addEventListener('submit', e=>{
  e.preventDefault();
  e.target.reset();
  showToast('عضو حلقه ولت شدی — به‌زودی خبر دارت می‌کنیم.');
});

// Builder CTA button
$('#builderResult .btn')?.addEventListener('click', (e)=>{
  e.preventDefault();
  showToast('پیش‌فاکتور به واتساپ شما ارسال شد — تیم ولت به‌زودی تماس می‌گیرد.');
});

// Reveal on scroll observer - FIX: ensure already visible elements not stuck
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.style.opacity='1';
      entry.target.style.transform='translateY(0)';
      observer.unobserve(entry.target);
    }
  });
},{threshold:0.12});

$$('.product-card, .cat-card, .journal-card, .manifesto-text, .editorial-card').forEach(el=>{
  el.style.opacity='0';
  el.style.transform='translateY(18px)';
  el.style.transition='opacity .8s cubic-bezier(.16,1,.3,1), transform .8s cubic-bezier(.16,1,.3,1)';
  observer.observe(el);
});

// Safety: if IntersectionObserver not supported or elements off-screen, show after 1s
setTimeout(()=>{
  $$('.product-card, .cat-card, .journal-card').forEach(el=>{
    if(getComputedStyle(el).opacity==='0'){
      el.style.opacity='1';
      el.style.transform='translateY(0)';
    }
  });
}, 1200);

// Prevent image dragging ghost
$$('img').forEach(img=> img.addEventListener('dragstart', e=> e.preventDefault()));

// Add loading=lazy for performance
$$('img').forEach(img=>{ if(!img.hasAttribute('loading')) img.setAttribute('loading','lazy'); });

document.addEventListener('DOMContentLoaded', ()=>{
  document.body.style.opacity='1';
});
