"use strict";
(() => {
  const el=id=>document.getElementById(id);
  const guide=el("menta-guide"), caption=el("menta-caption"), toggle=el("menta-toggle");
  const message=el("menta-message"), heading=el("menta-section"), status=el("menta-voice-status");
  const label=el("menta-toggle-label"), waves=el("menta-sound-waves"), indicators=el("menta-listening");
  if(!guide||!caption||!toggle)return;
  const supported="speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  // Short, context-aware messages. Each section is narrated once per visit.
  const sections=[
    {key:"welcome",selector:".hero",title:"Bienvenida",text:"¡Hola! Soy Menta, tu guía botánica. Bienvenido a Maricela, un lugar para conocer la tradición de las hierbas, las limpias y los baños espirituales."},
    {key:"services",selector:"#servicios",title:"Nuestras limpias",text:"¡Mira! Aquí tienes los servicios de Maricela: limpias energéticas, mal de ojo y espanto, baños espirituales y esencias. Elige el que te interese y toca Consultar y reservar."},
    {key:"herbs",selector:"#hierbas",title:"Hierbas y rituales",text:"En este espacio encontrarás hierbas frescas, aromas, ramos para limpias y preparaciones tradicionales. Puedes consultar qué productos tiene Maricela disponibles."},
    {key:"catalog",selector:"#catalogo",title:"Descubre las hierbas y raíces",text:"¡Llegamos a las hierbas y raíces! Explora la manzanilla, la menta, el romero y otras plantas. Abre cada ficha para conocer sus usos tradicionales y sus precauciones."},
    {key:"about",selector:"#maricela",title:"Conoce a Maricela",text:"Esta es Maricela, quien te recibe en el Mercado Central de Quito. Puedes conversar con ella sobre sus hierbas y tradiciones antes de elegir tu visita."},
    {key:"visit",selector:"#visita",title:"Reserva tu visita",text:"¡Aquí puedes planear tu visita! Revisa los horarios y la ubicación del puesto número uno. Si quieres reservar una limpia, usa el formulario para preparar tu consulta de WhatsApp."},
    {key:"faq",selector:".faq",title:"Preguntas frecuentes",text:"¿Tienes alguna duda? Aquí puedes consultar preguntas frecuentes antes de visitarnos. Y recuerda que puedes comunicarte con Maricela para confirmar los detalles."}
  ].map(s=>({...s,node:document.querySelector(s.selector)})).filter(s=>s.node);
  let active=null, voiceEnabled=false, speaking=false, scrollTimer=0, pending=null, generation=0, captionDismissed=false;
  const spoken=new Set();
  function setSpeechState(value){
    speaking=value;guide.classList.toggle("speaking",value);indicators.hidden=!value;
    updateControls();
  }
  function updateControls(){
    toggle.setAttribute("aria-pressed",String(voiceEnabled));
    toggle.setAttribute("aria-label",voiceEnabled?"Silenciar voz de Menta":"Activar voz de Menta");
    label.textContent=voiceEnabled?"Silenciar":"Activar voz";
    waves.setAttribute("d",voiceEnabled?"M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14":"m16 9 6 6m0-6-6 6");
    status.textContent=!supported?"Narración no disponible en este navegador":speaking?"Menta está hablando…":voiceEnabled?"Voz activa · te acompaño al bajar":"Toca a Menta para activar la voz";
  }
  function stopSpeech(){
    generation++;
    if(supported)window.speechSynthesis.cancel();
    pending=null;setSpeechState(false);
  }
  function narrate(section,{force=false}={}){
    if(!supported||!voiceEnabled||!section||document.hidden||document.querySelector("dialog[open]"))return;
    if(!force&&spoken.has(section.key))return;
    stopSpeech();
    const run=++generation;
    const u=new SpeechSynthesisUtterance(section.text);
    u.lang="es-EC";u.rate=.92;u.pitch=1.08;
    const voices=window.speechSynthesis.getVoices();
    const spanish=voices.find(v=>v.lang==="es-EC")||voices.find(v=>v.lang==="es-US")||voices.find(v=>v.lang.startsWith("es"));
    if(spanish)u.voice=spanish;
    // Keep an utterance reference for engines that otherwise garbage-collect it.
    pending=u;
    u.onstart=()=>{if(run!==generation)return;spoken.add(section.key);setSpeechState(true)};
    u.onend=()=>{if(run!==generation)return;spoken.add(section.key);pending=null;setSpeechState(false)};
    u.onerror=event=>{
      if(run!==generation)return;pending=null;setSpeechState(false);
      if(event.error==="not-allowed"||event.error==="audio-busy"||event.error==="voice-unavailable"||event.error==="language-unavailable"){
        voiceEnabled=false;updateControls();status.textContent="Toca a Menta para reactivar la voz";
      }
    };
    try{window.speechSynthesis.speak(u)}catch{voiceEnabled=false;pending=null;updateControls();status.textContent="No se pudo iniciar la voz. Inténtalo otra vez."}
  }
  function currentSection(){
    const line=Math.min(window.innerHeight*.33,270);
    let match=sections[0];
    for(const section of sections){
      const rect=section.node.getBoundingClientRect();
      if(rect.top<=line+1)match=section;
      if(rect.top<=line&&rect.bottom>line)return section;
      if(rect.top>line)break;
    }
    return match;
  }
  function showSection(section,{force=false}={}){
    if(!section||(!force&&active?.key===section.key))return;
    stopSpeech();active=section;captionDismissed=false;
    caption.hidden=false;heading.textContent="Menta · "+section.title;
    message.textContent=section.key==="welcome"&&!voiceEnabled?"¡Hola! Soy Menta, tu guía botánica. Tócame para escucharme mientras recorres la página.":section.text;
    caption.style.animation="none";void caption.offsetWidth;caption.style.animation="";
    updateControls();
    narrate(section);
  }
  function settle(){
    clearTimeout(scrollTimer);
    // A brief pause avoids reading every intermediate section during fast scrolling.
    scrollTimer=setTimeout(()=>showSection(currentSection()),400);
  }
  toggle.addEventListener("click",()=>{
    if(!supported){caption.hidden=!caption.hidden;return}
    if(voiceEnabled){
      voiceEnabled=false;stopSpeech();return;
    }
    // A direct visitor gesture unlocks the browser's speech engine.
    voiceEnabled=true;captionDismissed=false;caption.hidden=false;active=currentSection();
    heading.textContent="Menta · "+active.title;message.textContent=active.text;
    updateControls();narrate(active,{force:true});
  });
  el("menta-caption-close").addEventListener("click",()=>{caption.hidden=true;captionDismissed=true});
  guide.addEventListener("keydown",e=>{if(e.key==="Escape"){caption.hidden=true;captionDismissed=true;toggle.focus({preventScroll:true})}});
  window.addEventListener("scroll",settle,{passive:true});
  window.addEventListener("resize",settle,{passive:true});
  window.addEventListener("hashchange",settle);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopSpeech();else settle()});
  document.querySelectorAll("dialog").forEach(d=>{
    new MutationObserver(()=>{if(d.open)stopSpeech()}).observe(d,{attributes:true,attributeFilter:["open"]});
  });
  if(!supported){label.textContent="Menta";toggle.setAttribute("aria-label","Mostrar u ocultar mensajes de Menta")}
  showSection(currentSection(),{force:true});
  if(!supported){label.textContent="Menta";toggle.setAttribute("aria-label","Mostrar u ocultar mensajes de Menta")}
})();
