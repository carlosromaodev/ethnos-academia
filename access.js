const registration = {};
function accessNotice(text, parent=app.querySelector('.frame') || app) {
  let output=parent.querySelector('.access-notice');
  if(!output){output=makeNode('p','access-notice');output.setAttribute('role','status');parent.append(output);}
  output.textContent=text;output.scrollIntoView({block:'nearest'});
}
function setupAccess(key) {
  if(key==='painel'){
    for(const link of app.querySelectorAll('.section-8 a[href="#mural"]'))if(link.textContent.trim()==='Responder')link.href='#conversa-guia';
    const ids={AM:'alex',NS:'nuno',TC:'teresa',PN:'paulo',PE:'paulo'};
    for(const node of app.querySelectorAll('span,a')){
      if(node.children.length||!Object.hasOwn(ids,node.textContent.trim())||node.closest('.home-rail'))continue;
      node.replaceWith(memberLink(ids[node.textContent.trim()],true));
    }
  }
  if(key==='entrar'){
    const form=app.querySelector('#access');
    form.hidden=true;
    if(registration.phone)app.querySelector('[name=phone]').value=registration.phone;
  }
  if(key==='registo'){
    const field=app.querySelector('[name=fullName]');field.value=registration.name||'';
    app.querySelector('[name=newPhone]').value=registration.phone||'';
  }
  if(key==='conta-criada'){
    const count=app.querySelector('[data-count-interests]');if(count)count.textContent=(registration.interests?.length||2)+' áreas de interesse guardadas';
    const name=app.querySelector('[data-student-name]');if(name)name.textContent=(registration.name?.split(' ')[0] || 'Alex')+'.';
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  const action=button.dataset.action;
  if(action==='close-menu'){navigation.close();return;}
  if(action==='known-account'||action==='use-password'){
    const phone=app.querySelector('[name=phone]');if(action==='known-account')phone.value='940000000';
    app.querySelector('#access').hidden=false;
    (phone.value?app.querySelector('[name=password]'):phone).focus();
  }else if(action==='sms-help'||action==='recovery-help'){
    accessNotice('O acesso de demonstração usa telemóvel e palavra-passe. O envio de códigos por SMS e email está desactivado.',button.parentElement);
  }else if(action==='delivery'||action==='single'||action==='interest'){
    if(action!=='interest')for(const other of button.parentElement.querySelectorAll('[data-action="'+action+'"]'))other.setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
  }else if(action==='register-next'){
    const name=app.querySelector('[name=fullName]'),phone=app.querySelector('[name=newPhone]');
    if(!name.reportValidity()||!phone.reportValidity())return;
    if(!/^\d{9}$/.test(phone.value.replace(/\s/g,''))){accessNotice('Introduza os nove dígitos do telemóvel.',button.parentElement);phone.focus();return;}
    registration.name=name.value.trim();registration.phone=phone.value.trim();location.hash='verificacao';
  }else if(action==='verify-code'){
    const code=Array.from(app.querySelectorAll('.digit'),n=>n.value).join('');
    if(code!=='481209'){accessNotice('Introduza o código de demonstração 481209.',button.parentElement);return;}
    location.hash='perfil';
  }else if(action==='finish-register'){
    const selected=Array.from(app.querySelectorAll('[data-action=interest][aria-pressed=true]'),n=>n.textContent.trim());
    if(!selected.length){accessNotice('Seleccione pelo menos uma área de interesse.',button.parentElement);return;}
    sessionStorage.setItem('ethnos.interesses',JSON.stringify(selected));registration.interests=selected;location.hash='conta-criada';
  }else if(action==='lite'){
    const enabled=document.body.classList.toggle('lite');localStorage.setItem('ethnos.lite',String(enabled));button.setAttribute('aria-pressed',String(enabled));
  }
});
document.body.classList.toggle('lite',localStorage.getItem('ethnos.lite')==='true');
let sharedElement;
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  for(const el of document.querySelectorAll('[data-motion-source]')){el.style.viewTransitionName='';delete el.dataset.motionSource;}
  sharedElement=null;
  if(!link || matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const course=link.querySelector('.jacket-image'),portrait=link.querySelector('.avatar');
  const image=course||portrait;
  if(!image)return;
  sharedElement=course?'course-art':'member-photo';
  image.style.viewTransitionName=sharedElement;
  image.dataset.motionSource='';
},true);
function connectMotion(){
  if(!sharedElement)return;
  const target=app.querySelector(sharedElement==='member-photo'?'.profile-photo':'.jacket-image');
  if(target){target.style.viewTransitionName=sharedElement;target.dataset.motionSource='';}
  sharedElement=null;
}

