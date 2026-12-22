const CONTACT = { whatsapp: "", display: "" };
const dialog=document.querySelector('#reserve-dialog');
const form=document.querySelector('#reserve-form');
const service=document.querySelector('#service');
const menu=document.querySelector('.mobile-menu');
const links=document.querySelector('.nav-links');
const feedback=document.querySelector('#form-feedback');
const products=[
 {category:"hierbas", name:"Hierbas frescas y aromáticas"},
 {category:"hierbas", name:"Hierbas tradicionales del Oriente"},
 {category:"rituales", name:"Ramos y escobas para limpias"},
 {category:"rituales", name:"Preparaciones para baños dulces y amargos"},
 {category:"esencias", name:"Esencias para rituales y baños"}
];
function reserve(value){
  const existing=Array.from(service.options).find(o=>o.value===value);
  if(!existing){const option=new Option(value,value);service.add(option);}
  service.value=value;feedback.textContent='';
  if(!dialog.open)dialog.showModal();
}
document.querySelectorAll('[data-reserve]').forEach(b=>b.addEventListener('click',()=>reserve(b.dataset.reserve)));
document.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
function render(category){
 const list=document.querySelector('#product-list');list.replaceChildren();
 products.filter(p=>category==='todo'||p.category===category).forEach(p=>{
  const row=document.createElement('div');row.className='product-item';
  const text=document.createElement('b');text.textContent=p.name;
  const button=document.createElement('button');button.textContent='Consultar';button.type='button';button.addEventListener('click',()=>reserve('Consulta de '+p.name.toLowerCase()));
  row.append(text,button);list.append(row);
 });
}
render('todo');
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))});render(b.dataset.category)}));
menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menú')}));
const date=document.querySelector('#date');
date.min=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
document.querySelector('#year').textContent=new Date().getFullYear();
if(CONTACT.whatsapp){document.querySelector('#phone-display').textContent=CONTACT.display;document.querySelector('#footer-phone').textContent=CONTACT.display;}
else {document.querySelector('#send-reservation').textContent='Preparar mensaje de consulta';}
function updateHours(){
 const now=new Date();
 const day=new Intl.DateTimeFormat('en-US',{timeZone:'America/Guayaquil',weekday:'short'}).format(now);
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Guayaquil',hour:'2-digit',hourCycle:'h23'}).format(now));
 const minute=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Guayaquil',minute:'2-digit'}).format(now));
 const t=hour*60+minute, sunday=day==='Sun';
 const open=t>=(sunday?510:420)&&t<(sunday?840:960);
 document.querySelector('#today-status').textContent=open?'En horario habitual de atención':'Fuera del horario habitual';
}
updateHours();setInterval(updateHours,60000);
form.addEventListener('submit',async(event)=>{
 event.preventDefault();
 const name=document.querySelector('#name').value.trim(), requestedDate=date.value, time=document.querySelector('#time').value, note=document.querySelector('#note').value.trim();
 const msg=['Hola Maricela, mi nombre es '+name+'.','Me gustaría consultar sobre: '+service.value+'.',requestedDate?'Fecha preferida: '+requestedDate:'',time?'Hora preferida: '+time:'',note,'¿Me podría confirmar disponibilidad y precio? Gracias.'].filter(Boolean).join('\n');
 if(CONTACT.whatsapp){window.open('https://wa.me/'+CONTACT.whatsapp+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');feedback.textContent='Se abrió WhatsApp con tu mensaje. Envíalo para consultar disponibilidad.';}
 else{
   try{await navigator.clipboard.writeText(msg);feedback.textContent='Mensaje copiado. El número de WhatsApp está pendiente de confirmación.';}
   catch{feedback.textContent='WhatsApp por confirmar. Tu mensaje: '+msg;}
 }
});
