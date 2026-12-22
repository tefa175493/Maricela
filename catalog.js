"use strict";
// Example plants from an informational guide. Availability must be confirmed by the vendor.
const HERBS = [
  {
    name:"Manzanilla", latin:"Matricaria recutita", category:"Infusiones", tags:["infusiones","aromaticas"], pos:"0% 0%",
    tagline:"Tradicionalmente asociada al descanso y a la digestión.",
    character:"Flores pequeñas de pétalos blancos y centro amarillo, con un aroma delicado.",
    uses:"Su infusión se ha usado tradicionalmente en momentos de descanso y para malestares digestivos leves. La evidencia clínica para estas indicaciones es limitada; no se ha demostrado que trate el insomnio.",
    caution:"Evítala si eres alérgico a plantas de la familia de las margaritas. Puede interactuar con ciertos medicamentos, incluidos anticoagulantes y sedantes. Consulta antes del uso medicinal.",
    source:"https://www.nccih.nih.gov/health/chamomile", sourceLabel:"NCCIH · Manzanilla"
  },
  {
    name:"Menta", latin:"Mentha × piperita", category:"Infusiones y aromas", tags:["infusiones","aromaticas","cocina"], pos:"50% 0%",
    tagline:"Refrescante y aromática; de uso tradicional digestivo.",
    character:"Hojas verdes de bordes dentados y un aroma fresco, característico del mentol.",
    uses:"Se utiliza en bebidas y cocina. Las preparaciones de hoja de menta piperita se han empleado tradicionalmente para molestias digestivas leves, como gases; la evidencia clínica sobre ese uso es limitada.",
    caution:"Puede empeorar la acidez y el reflujo. Si tienes cálculos biliares, consulta a un profesional. El aceite esencial es distinto de la hoja y no debe usarse en la cara de bebés o niños pequeños.",
    source:"https://www.ema.europa.eu/en/medicines/herbal/menthae-piperitae-folium", sourceLabel:"EMA · Hoja de menta piperita"
  },
  {
    name:"Romero", latin:"Salvia rosmarinus (Rosmarinus officinalis)", category:"Aromáticas y cocina", tags:["aromaticas","cocina"], pos:"100% 0%",
    tagline:"Un aroma herbal intenso para la cocina y la tradición.",
    character:"Ramas con hojas estrechas y aromáticas, de un verde intenso.",
    uses:"Se emplea para aromatizar comidas y es parte de diversas preparaciones tradicionales, incluidos baños aromáticos. La EMA reconoce usos tradicionales de preparaciones medicinales específicas, pero no se han confirmado mediante ensayos clínicos suficientes.",
    caution:"El uso culinario no equivale al medicinal. Evita preparaciones medicinales si estás embarazada, en lactancia o tienes enfermedad hepática o biliar. No apliques en piel irritada.",
    source:"https://www.ema.europa.eu/en/medicines/herbal/rosmarini-folium", sourceLabel:"EMA · Hoja de romero"
  },
  {
    name:"Toronjil", latin:"Melissa officinalis", category:"Infusiones", tags:["infusiones","aromaticas"], pos:"0% 100%",
    tagline:"Fragancia cítrica asociada a momentos de descanso.",
    character:"Hojas suaves de aspecto rugoso y bordes dentados, con un delicado aroma a limón.",
    uses:"Las preparaciones de melisa se han usado tradicionalmente para el estrés leve, para acompañar el descanso y para molestias digestivas leves. Son usos tradicionales, no eficacia demostrada en ensayos clínicos suficientes.",
    caution:"No lo utilices para sustituir atención frente a ansiedad, insomnio o molestias persistentes. Consulta si tomas medicamentos o deseas usarlo medicinalmente durante el embarazo o la lactancia.",
    source:"https://www.ema.europa.eu/en/medicines/herbal/melissae-folium", sourceLabel:"EMA · Hoja de melisa"
  },
  {
    name:"Cedrón", latin:"Aloysia citrodora", category:"Infusiones y aromas", tags:["infusiones","aromaticas"], pos:"50% 100%",
    tagline:"Notas de limón en una hierba tradicionalmente aromática.",
    character:"Hojas estrechas y alargadas con una fragancia cítrica intensa.",
    uses:"Se emplea tradicionalmente en infusiones de sobremesa y de descanso; la EMA documenta el uso tradicional de preparaciones específicas frente a molestias digestivas leves y para acompañar el sueño, sin evidencia clínica suficiente para establecer eficacia.",
    caution:"Para uso medicinal consulta antes si estás embarazada, en lactancia o tomas medicamentos. Algunas preparaciones podrían causar somnolencia; no conduzcas si te afecta.",
    source:"https://www.ema.europa.eu/en/documents/herbal-monograph/final-european-union-herbal-monograph-aloysia-citrodora-palau-syn-aloysia-triphylla-lher-kuntze-verbena-triphylla-lher-lippia-citriodora-kunth-folium_en.pdf", sourceLabel:"EMA · Monografía del cedrón"
  },
  {
    name:"Jengibre", latin:"Zingiber officinale", category:"Cocina e infusiones", tags:["cocina","infusiones"], pos:"100% 100%",
    tagline:"Raíz aromática de sabor cálido y ligeramente picante.",
    character:"Se utiliza su rizoma, de piel clara y pulpa aromática, en comidas y bebidas.",
    uses:"Tiene una larga tradición culinaria y de uso ante el malestar digestivo. Hay investigación sobre suplementos de jengibre para ciertos tipos de náuseas, pero esos resultados no se pueden atribuir automáticamente a la raíz fresca ni a las infusiones.",
    caution:"Puede provocar acidez, irritación o molestias gastrointestinales. Consulta al profesional de salud si tomas medicamentos o estás embarazada antes de usarlo con finalidad medicinal.",
    source:"https://www.nccih.nih.gov/health/ginger", sourceLabel:"NCCIH · Jengibre"
  }
];
const catalogGrid = document.querySelector("#catalog-grid");
const catalogCount = document.querySelector("#catalog-count");
const catalogSearch = document.querySelector("#herb-search");
const herbDialog = document.querySelector("#herb-dialog");
let currentFilter="todo", activeHerb=null, originButton=null;
const normalize = s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();

function showHerb(herb, button){
  activeHerb=herb; originButton=button;
  const $=id=>document.querySelector(id);
  $("#herb-dialog-category").textContent=herb.category;
  $("#herb-dialog-title").textContent=herb.name;
  $("#herb-dialog-latin").textContent=herb.latin;
  $("#herb-dialog-character").textContent=herb.character;
  $("#herb-dialog-uses").textContent=herb.uses;
  $("#herb-dialog-caution").textContent=herb.caution;
  $("#herb-dialog-source").href=herb.source;
  $("#herb-dialog-source").textContent=herb.sourceLabel;
  const art=$("#herb-dialog-image");art.style.backgroundPosition=herb.pos;art.setAttribute("aria-label","Imagen ilustrativa de "+herb.name);
  herbDialog.showModal();
}
function renderHerbs(){
  const query=normalize(catalogSearch.value);
  const filtered=HERBS.filter(h=>(currentFilter==="todo"||h.tags.includes(currentFilter))&&normalize([h.name,h.latin,h.category,h.tagline,h.uses].join(" ")).includes(query));
  catalogGrid.replaceChildren();
  catalogCount.textContent=filtered.length===1?"1 planta encontrada":filtered.length+" plantas para explorar";
  if(!filtered.length){
    const empty=document.createElement("div");empty.className="catalog-empty";
    const title=document.createElement("h3");title.textContent="No encontramos esa hierba.";
    const p=document.createElement("p");p.textContent="Prueba otra palabra o consulta directamente a Maricela.";
    const b=document.createElement("button");b.className="btn btn-outline-dark";b.textContent="Ver todas las hierbas";b.addEventListener("click",()=>{catalogSearch.value="";setFilter("todo")});
    empty.append(title,p,b);catalogGrid.append(empty);return;
  }
  filtered.forEach((herb,index)=>{
    const card=document.createElement("article");card.className="herb-card";card.style.setProperty("--delay",Math.min(index,5)*60+"ms");
    const artFrame=document.createElement("div");artFrame.className="herb-art-frame";
    const art=document.createElement("div");art.className="herb-art";art.style.backgroundPosition=herb.pos;art.setAttribute("role","img");art.setAttribute("aria-label","Imagen ilustrativa de "+herb.name);artFrame.append(art);
    const content=document.createElement("div");content.className="herb-card-content";
    const category=document.createElement("span");category.className="herb-type";category.textContent=herb.category;
    const title=document.createElement("h3");title.textContent=herb.name;
    const description=document.createElement("p");description.textContent=herb.tagline;
    const actions=document.createElement("div");actions.className="herb-card-actions";
    const detail=document.createElement("button");detail.type="button";detail.className="btn btn-dark";detail.textContent="Ver para qué se usa";detail.setAttribute("aria-label","Ver usos tradicionales de "+herb.name);detail.addEventListener("click",()=>showHerb(herb,detail));
    const ask=document.createElement("button");ask.type="button";ask.className="herb-ask";ask.textContent="Consultar";ask.setAttribute("aria-label","Consultar disponibilidad de "+herb.name);ask.addEventListener("click",()=>reserve("Consulta de "+herb.name));
    actions.append(detail,ask);content.append(category,title,description,actions);card.append(artFrame,content);catalogGrid.append(card);
  });
}
function setFilter(filter){
  currentFilter=filter;
  document.querySelectorAll(".catalog-filter").forEach(btn=>{const active=btn.dataset.filter===filter;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active))});
  renderHerbs();
}
document.querySelectorAll(".catalog-filter").forEach(btn=>btn.addEventListener("click",()=>setFilter(btn.dataset.filter)));
catalogSearch.addEventListener("input",renderHerbs);
document.querySelector("#herb-close").addEventListener("click",()=>herbDialog.close());
herbDialog.addEventListener("click",e=>{if(e.target===herbDialog)herbDialog.close()});
herbDialog.addEventListener("close",()=>{if(originButton?.isConnected && !dialog.open)originButton.focus()});
document.querySelector("#herb-inquire").addEventListener("click",()=>{if(!activeHerb)return;herbDialog.close();reserve("Consulta de "+activeHerb.name)});
renderHerbs();

// Functional decoration: scroll reveals and a discrete reading-position indicator.
// Content remains visible without JS; reduced-motion users see everything immediately.
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
if(!reduced.matches && "IntersectionObserver" in window){
 const items=document.querySelectorAll(".reveal");
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("revealed");observer.unobserve(entry.target)}}),{threshold:0.08});
 items.forEach(el=>{el.classList.add("reveal-ready");observer.observe(el)});
}
const progress=document.querySelector(".reading-progress");
let scrollFrame=false;
function updateProgress(){const max=document.documentElement.scrollHeight-window.innerHeight;const ratio=max>0?Math.min(1,window.scrollY/max):0;progress.style.transform="scaleX("+ratio+")";scrollFrame=false}
window.addEventListener("scroll",()=>{if(!scrollFrame){scrollFrame=true;requestAnimationFrame(updateProgress)}},{passive:true});
window.addEventListener("resize",updateProgress,{passive:true});updateProgress();
