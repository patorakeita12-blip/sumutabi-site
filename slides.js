// 体験のスライドショー。<div data-slides> の中に <a> を足すと、自動で枚数が増える
for(const box of document.querySelectorAll('[data-slides]')){
  const items=[...box.querySelectorAll(':scope>a')];
  if(items.length<2)continue;
  let now=0,held=false,stopped=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dots=document.createElement('div');dots.className='dots';
  const btns=items.map((a,i)=>{
    const b=document.createElement('button');b.type='button';
    b.setAttribute('aria-label',a.textContent.trim()+'を表示');
    b.onclick=()=>{stopped=true;show(i)};
    dots.append(b);return b;
  });
  box.append(dots);
  function show(n){
    now=n;
    items.forEach((a,i)=>a.classList.toggle('on',i===n));
    btns.forEach((b,i)=>b.setAttribute('aria-current',i===n));
  }
  box.addEventListener('mouseenter',()=>held=true);
  box.addEventListener('mouseleave',()=>held=false);
  box.addEventListener('focusin',()=>held=true);
  box.addEventListener('focusout',()=>held=false);
  show(0);
  setInterval(()=>{if(!stopped&&!held&&!document.hidden)show((now+1)%items.length)},4000);
}
