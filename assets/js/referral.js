(function(){
  'use strict';
  const KEY='gebsaude.ref.v1';
  const normalize=value=>{
    const code=String(value||'').trim().toUpperCase();
    return /^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(code)?code:'';
  };
  const url=new URL(location.href);
  const incoming=url.searchParams.has('ref');
  let code=incoming?normalize(url.searchParams.get('ref')):'';
  try {
    if(incoming){
      if(code) sessionStorage.setItem(KEY,code);
      else sessionStorage.removeItem(KEY);
    }else code=normalize(sessionStorage.getItem(KEY));
  }catch(e){}
  function attributedOrigin(origin){
    return code?origin+' | afiliado='+code:origin;
  }
  window.GEBReferral=Object.freeze({code,attributedOrigin});
  const allowed=new Set(['/','/index.html','/medicina','/medicina/','/medicina/index.html','/psicoterapia','/psicoterapia/','/psicoterapia/index.html']);
  if(code){
    const header=document.querySelector('.header');
    if(header){
      const bar=document.createElement('div');
      bar.className='referral-strip';
      bar.setAttribute('role','status');
      bar.textContent='Acesso por indicação · Código: '+code;
      header.prepend(bar);
    }
    document.querySelectorAll('a[href]').forEach(a=>{
      const href=a.getAttribute('href');
      if(!href||href.startsWith('#'))return;
      try{
        const dest=new URL(href,location.href);
        if(dest.origin!==location.origin||!allowed.has(dest.pathname))return;
        dest.searchParams.set('ref',code);
        a.href=dest.href;
      }catch(e){}
    });
    document.querySelectorAll('.capture-form').forEach(form=>{
      const field=document.createElement('input');
      field.type='hidden';field.name='afiliado';field.value=code;
      form.appendChild(field);
      const note=document.createElement('p');
      note.className='referral-form-note';
      note.textContent='Indicação vinculada a este cadastro: '+code;
      form.insertBefore(note,form.firstChild);
    });
  }
  const entry=document.getElementById('referral-entry');
  if(entry&&code){
    const dest=new URL('/medicina/',location.origin);
    dest.searchParams.set('ref',code);
    entry.href=dest.href;
    location.replace(dest.href);
  }
})();