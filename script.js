// VOLT - Interactions

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Scroll progress
const prog = $('#scrollProgress');
window.addEventListener('scroll', ()=>{
  const h = document.documentElement;
  const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  if(prog) prog.style.transform = `scaleX(${scrolled/100})`;
  const header = $('#header');
  if(window.scrollY > 40) header.style.background = 'rgba(6,6,9,.92)';
  else header.style.background = 'rgba(6,6,9,.72)';
}, {passive:true});

// Custom cursor (desktop)
const cursor = $('#cursor');
let mouseX=0, mouseY=0, curX=0, curY=0;
if(cursor && window.matchMedia('(pointer:fine)').matches){
  document.addEventListener('mousemove', e=>{
    mouseX=e.clientX; mouseY=e.clientY;
    cursor.style.opacity='1';
  });
  function loop(){
    curX += (mouseX - curX)*0.14;
    curY += (mouseY - curY)*0.14;
    cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
    requestAnimationFrame(loop);
  }
  loop();
  $$('[data-cursor]').forEach(el=>{
    el.addEventListener('mouseenter',()=>{
      cursor.classList.add('hover');
      const label = el.getAttribute('data-cursor');
      if(label) cursor.querySelector('.cursor-label').textContent = label;
    });
    el.addEventListener('mouseleave',()=>cursor.classList.remove('hover'));
  });
  document.addEventListener('mouseleave',()=>cursor.style.opacity='0');
}

// Magnetic buttons
$$('.magnetic').forEach(btn=>{
  btn.addEventListener('mousemove', e=>{
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${x*0.18}px, ${y*0.35}px)`;
  });
  btn.addEventListener('mouseleave', ()=> btn.style.transform='translate(0,0)');
});

// Tilt hero
const heroTilt = $('#heroTilt');
if(heroTilt){
  heroTilt.addEventListener('mousemove', e=>{
    const r = heroTilt.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - 0.5;
    const y = (e.clientY - r.top)/r.height - 0.5;
    heroTilt.style.transform = `perspective(1000px) rotateY(${x*8}deg) rotateX(${-y*8}deg)`;
  });
  heroTilt.addEventListener('mouseleave',()=> heroTilt.style.transform='perspective(1000px) rotateY(0) rotateX(0)');
}

// Burger
const burger = $('#burger');
const mobileNav = $('#mobileNav');
if(burger){
  burger.addEventListener('click', ()=>{
    mobileNav.classList.toggle('open');
    burger.classList.toggle('active');
  });
}

// Cart logic
let cart = parseInt(localStorage.getItem('volt_cart')||'0');
const cartCountEl = $('#cartCount');
function updateCart(){ if(cartCountEl) cartCountEl.textContent = cart; localStorage.setItem('volt_cart', cart); }
updateCart();
function showToast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2200);
}
$$('[data-add]').forEach(b=>{
  b.addEventListener('click', e=>{
    e.preventDefault(); e.stopPropagation();
    cart++; updateCart();
    const card = b.closest('.product-card');
    card.style.transform='scale(.98)'; setTimeout(()=>card.style.transform='',150);
    showToast('به سبد اضافه شد ✓');
  });
});

// Filter tabs
const tabs = $$('.tab');
const cards = $$('.product-card');
tabs.forEach(tab=>{
  tab.addEventListener('click',()=>{
    tabs.forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    const f = tab.dataset.filter;
    cards.forEach(c=>{
      const cat = c.dataset.cat;
      if(f==='all' || cat===f){
        c.style.display='';
        c.animate([{opacity:0, transform:'translateY(12px)'},{opacity:1, transform:'translateY(0)'}],{duration:400, easing:'cubic-bezier(.16,1,.3,1)'});
      } else c.style.display='none';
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

// Reveal on scroll observer
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.style.opacity='1';
      entry.target.style.transform='translateY(0)';
    }
  });
},{threshold:0.12});
$$('.product-card, .cat-card, .journal-card, .manifesto-text, .editorial-card').forEach(el=>{
  el.style.opacity='0'; el.style.transform='translateY(18px)'; el.style.transition='all .8s cubic-bezier(.16,1,.3,1)';
  observer.observe(el);
});

// Prevent FOUC for reveal classes
document.addEventListener('DOMContentLoaded', ()=>{
  document.body.style.opacity='1';
});
