(() => {
  const cfg=window.SMS_CONFIG||{};
  const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.nav'), drop=document.querySelector('.nav-drop'), toggle=document.querySelector('.drop-toggle');
  function closeNav(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}
  menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
  function closeDrop(){drop.classList.remove('open');toggle.setAttribute('aria-expanded','false')}
  toggle?.addEventListener('click',()=>{const open=drop.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));if(!open)toggle.blur()});
  document.addEventListener('click',e=>{if(!drop?.contains(e.target))closeDrop();if(!nav?.contains(e.target)&&!menu?.contains(e.target))closeNav()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDrop();closeNav();document.activeElement?.blur()}});
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{closeDrop();closeNav()}));
  document.querySelectorAll('[data-company]').forEach(el=>{const key=el.dataset.company,value=cfg[key];if(!value)return;el.textContent=value;if(key==='phone'||key==='email'){const a=document.createElement('a');a.href=(key==='phone'?'tel:':'mailto:')+value;a.textContent=value;el.replaceChildren(a)}});
  const year=document.querySelector('#year');if(year)year.textContent=new Date().getFullYear();
  const safeUrl=(value)=>{try{const u=new URL(value);return u.protocol==='https:'?u:null}catch{return null}};
  const loc=document.querySelector('#location-box');
  if(loc&&safeUrl(cfg.mapsEmbedUrl)){const u=safeUrl(cfg.mapsEmbedUrl);if(['www.google.com','maps.google.com'].includes(u.hostname)){loc.className='map-embed';loc.replaceChildren();let f=document.createElement('iframe');f.src=u.href;f.title='SMS office location';f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';loc.append(f)}}
  if(loc&&safeUrl(cfg.mapsLink)){let a=document.createElement('a');a.className='text-link';a.href=cfg.mapsLink;a.target='_blank';a.rel='noopener noreferrer';a.textContent='View on Google Maps';loc.append(a)}
  const socials=document.querySelector('#social-links');if(socials)Object.entries(cfg.social||{}).forEach(([name,url])=>{if(!safeUrl(url))return;const a=document.createElement('a');a.className='btn outline';a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';socials.append(a);socials.hidden=false});
  const form=document.querySelector('#enquiry-form');if(!form)return;
  const services=['marketing','housekeeping','tourism','agro','hospitality'];
  const preset=new URLSearchParams(location.search).get('service');if(services.includes(preset))form.elements.service.value=preset;
  const fields=['name','email','phone','service','message'];
  function errors(v){let e={};if(v.name.length<2)e.name='Please enter your full name.';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))e.email='Please enter a valid email address.';if(!/^\+?[\d ().-]{7,30}$/.test(v.phone)||v.phone.replace(/\D/g,'').length<7||v.phone.replace(/\D/g,'').length>15)e.phone='Please enter a valid phone number.';if(!services.includes(v.service))e.service='Please select a service.';if(v.message.length<10)e.message='Please enter at least 10 characters.';return e}
  function show(e){fields.forEach(k=>{const el=form.elements[k],err=document.getElementById(k+'-error');err.textContent=e[k]||'';el.setAttribute('aria-invalid',String(Boolean(e[k])));el.setAttribute('aria-describedby',k+'-error')})}
  function values(){return Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,String(v).trim()]))}
  for(const k of fields)form.elements[k].addEventListener('input',()=>{if(form.elements[k].getAttribute('aria-invalid')==='true')show(errors(values()))});
  const status=document.querySelector('#form-status'),submit=form.querySelector('button[type=submit]');
  function offerDownload(v){const a=document.createElement('button');a.type='button';a.className='download-enquiry';a.textContent='Download enquiry details';a.addEventListener('click',()=>{const b=new Blob([JSON.stringify(v,null,2)],{type:'application/json'}),url=URL.createObjectURL(b),link=document.createElement('a');link.href=url;link.download='SMS-enquiry.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});status.append(a)}
  form.addEventListener('submit',async e=>{e.preventDefault();status.textContent='';const v=values(),err=errors(v);show(err);if(Object.keys(err).length){form.elements[Object.keys(err)[0]].focus();return}submit.disabled=true;status.textContent='Submitting your enquiry…';try{if(location.protocol==='file:')throw Error('offline');const res=await fetch(cfg.enquiryEndpoint||'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Submission unavailable');status.textContent='Thank you. Your enquiry has been recorded. Reference: '+data.id;form.reset();if(services.includes(preset))form.elements.service.value=preset;show({})}catch(e){status.textContent='Your enquiry was not sent. Please try again later, or download your details to keep a copy.';offerDownload(v)}finally{submit.disabled=false}});
})();
