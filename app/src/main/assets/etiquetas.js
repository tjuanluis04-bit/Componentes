// Etiquetas de esquema (metadatos combinables, editables y reutilizables) y pegado de texto
const FAM={A:'Organización y representación',B:'Clasificación e identificación',C:'Procesos y ejecución',D:'Pedagógicos y de conocimiento',E:'Investigación y análisis',F:'Documentación y gestión'};
const BASE={
A:'Estructural:Identificar las partes que componen algo|Jerárquico:Organizar elementos en niveles|Modular:Dividir un conjunto en módulos|Funcional:Explicar qué hace cada elemento|Relacional:Mostrar cómo se conectan los elementos|Sistémico:Representar un conjunto de elementos interdependientes|Matricial:Organizar información en filas y columnas|Radial:Organizar elementos alrededor de un núcleo|Secuencial:Ordenar elementos consecutivamente|Comparativo:Contrastar diferentes elementos|Descompositivo:Dividir algo en componentes más pequeños|Arquitectónico:Representar la estructura general de un sistema',
B:'Inventario:Enumerar los elementos existentes|Taxonomía:Clasificar elementos en categorías y subcategorías|Tipología:Agrupar elementos según sus tipos|Categorial:Organizar información en categorías|Catalogación:Registrar y describir elementos|Glosario:Reunir términos y sus definiciones|Diccionario:Organizar términos con sus significados|Nomenclatura:Establecer nombres normalizados|Clasificatorio:Clasificar elementos mediante criterios|Facetado:Clasificar mediante diferentes dimensiones independientes|Ontológico:Definir entidades, conceptos y relaciones de un dominio|Etiquetado:Asignar palabras clave descriptivas',
C:'Procedimental:Explicar cómo realizar una actividad|Procesal:Representar las etapas de un proceso|Operativo:Documentar operaciones concretas|Algorítmico:Establecer instrucciones lógicas para resolver algo|Flujo de trabajo:Representar el recorrido de las tareas|Decisional:Organizar decisiones y alternativas|Condicional:Establecer acciones según determinadas condiciones|Protocolo:Establecer reglas y pautas de actuación|Instructivo:Dar instrucciones para ejecutar una actividad|Ciclo de vida:Representar las etapas de existencia de algo',
D:'Pedagógico:Organizar contenidos para enseñar y aprender|Didáctico:Facilitar la comprensión de un contenido|Progresivo:Organizar conocimientos de menor a mayor complejidad|Conceptual:Organizar conceptos y sus significados|Cognitivo:Representar estructuras y procesos del conocimiento|Semántico:Organizar significados y relaciones entre términos|Explicativo:Explicar cómo funciona algo|Argumentativo:Organizar argumentos y evidencias|Sintético:Resumir información esencial|Analítico:Descomponer un tema para estudiarlo|Comparativo:Facilitar el aprendizaje mediante contrastes|Evaluativo:Comprobar la comprensión o el aprendizaje',
E:'Analítico:Examinar las partes de un objeto de estudio|Descriptivo:Documentar características|Diagnóstico:Identificar problemas o condiciones|Investigativo:Organizar una investigación|Exploratorio:Descubrir elementos desconocidos|Explicativo:Identificar causas y mecanismos|Evaluativo:Valorar resultados|Crítico:Examinar argumentos y supuestos|Histórico:Documentar antecedentes y evolución|Prospectivo:Estudiar posibles escenarios futuros',
F:'Documental:Organizar información documentada|Descriptivo:Crear registros detallados|Ficha técnica:Documentar especificaciones de un elemento|Manual:Reunir instrucciones y explicaciones de uso|Normativo:Establecer reglas y requisitos|Estratégico:Organizar objetivos y estrategias|Organizacional:Distribuir responsabilidades y funciones|Control:Supervisar actividades y resultados|Evaluación:Establecer criterios para valorar algo|Seguimiento:Registrar avances y cambios'};
if(!Array.isArray(S.tags))S.tags=Object.entries(BASE).flatMap(([f,s])=>s.split('|').map((x,i)=>{const [n,a]=x.split(':');return{id:f+i,f,n,a:a+'.'}}));
S.docTags=S.docTags||{};
const filtro=new Set();
let fam='';

const tagsOf=id=>(S.docTags[id]||[]).map(t=>S.tags.find(x=>x.id===t)).filter(Boolean);
const apps=id=>{
  const l=tagsOf(id);
  return l.length?`<div class="apps"><b>${l.map(t=>esc(t.n)).join(' + ')}</b><small>Aplicación:</small>${l.map(t=>`<p><em>${esc(t.n)}:</em> ${esc(t.a)}</p>`).join('')}</div>`:'';
};
const resumen=(f,titulo)=>`<summary>${icon('next')}<span>${f}. ${titulo}</span></summary>`;
const picker=id=>Object.entries(FAM).map(([f,n])=>`<details>${resumen(f,n)}${S.tags.filter(t=>t.f===f).map(t=>`<label><input type="checkbox" data-tag="${esc(t.id)}" data-doc="${esc(id)}"${(S.docTags[id]||[]).includes(t.id)?' checked':''}><span>${esc(t.n)}<br><small class="soft">${esc(t.a)}</small></span></label>`).join('')}</details>`).join('');

function tagScreen(){
  $('main').innerHTML='<button class="btn" data-volver>‹ Volver</button><h1>Biblioteca de etiquetas</h1><p class="soft">Esquemas que sirven para representar, organizar, clasificar, analizar, explicar, descomponer y documentar información.</p>'
  +Object.entries(FAM).map(([f,n])=>`<details${f===fam?' open':''}>${resumen(f,n)}${S.tags.filter(t=>t.f===f).map(t=>`<div class="tag"><p><b>${esc(t.n)}:</b> ${esc(t.a)}</p><div class="tools"><button data-edit="${esc(t.id)}">Editar</button><button data-del="${esc(t.id)}">Eliminar</button></div></div>`).join('')}<button class="btn" data-new="${f}">+ Etiqueta</button></details>`).join('');
}
function pasteScreen(){
  $('main').innerHTML='<button class="btn" data-volver>‹ Volver</button><h1>Pegar texto</h1><input class="campo" id="titulo" placeholder="Título del inventario" aria-label="Título"><textarea id="texto" rows="12" aria-label="Texto" placeholder="Pega aquí tu texto. Cada línea será un componente; «A. Nombre», «Nombre:» o la numeración 1, 1.1 crean apartados."></textarea><button class="btn" data-crear>Crear inventario</button>';
}

const lib0=library;
library=function(){
  if(location.hash==='#tags')return tagScreen();
  if(location.hash==='#pegar')return pasteScreen();
  lib0();
  const usadas=S.tags.filter(t=>Object.values(S.docTags).some(l=>l.includes(t.id)));
  $('main .chips').insertAdjacentHTML('afterend','<div class="tools"><button data-go="pegar">Pegar texto</button><button data-go="tags">Biblioteca de etiquetas</button></div>'
  +(usadas.length?`<div class="chips" aria-label="Filtrar por etiquetas">${usadas.map(t=>`<button class="chip${filtro.has(t.id)?' on':''}" data-filtro="${esc(t.id)}">${esc(t.n)}</button>`).join('')}</div>`:''));
};

const valid=j=>Array.isArray(j.docs)&&j.docs.every(u=>u&&[u.id,u.name,u.text].every(v=>typeof v==='string'))
  &&Array.isArray(j.cats)&&j.cats.every(c=>c&&typeof c.id==='string'&&typeof c.name==='string'&&Array.isArray(c.docs))
  &&(!j.tags||Array.isArray(j.tags)&&j.tags.every(t=>t&&[t.id,t.n,t.a,t.f].every(v=>typeof v==='string')))
  &&(!j.docTags||Object.values(j.docTags).every(Array.isArray));

document.addEventListener('change',e=>{
  const t=e.target,s=t.dataset;
  if(!('tag' in s))return;
  const l=new Set(S.docTags[s.doc]||[]);
  t.checked?l.add(s.tag):l.delete(s.tag);
  S.docTags[s.doc]=[...l];persist();
  const card=t.closest('article');
  card.querySelector('.apps')?.remove();
  card.insertAdjacentHTML('afterbegin',apps(s.doc));
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const s=b.dataset;
  if('go' in s)location.hash=s.go;
  else if('volver' in s)history.back();
  else if('tags' in s){const box=b.closest('article').querySelector('.etq');box.hidden=!box.hidden;box.innerHTML=picker(s.tags)}
  else if('filtro' in s){filtro.has(s.filtro)?filtro.delete(s.filtro):filtro.add(s.filtro);render()}
  else if('crear' in s){
    const text=$('#texto').value;
    if(!text.trim())return alert('Pega primero un texto.');
    S.docs.push({id:'u'+Date.now(),name:$('#titulo').value.trim()||'Texto pegado',text});
    persist();rebuild();history.back();
  }else if('new' in s){
    const n=prompt('Nombre de la etiqueta');
    if(!n)return;
    S.tags.push({id:'t'+Date.now(),f:s.new,n,a:prompt('¿Para qué sirve?')||''});
    fam=s.new;persist();render();
  }else if('edit' in s){
    const t=S.tags.find(x=>x.id===s.edit),n=prompt('Nombre',t.n);
    if(n===null)return;
    const a=prompt('Aplicación',t.a);
    t.n=n||t.n;if(a!==null)t.a=a;
    fam=t.f;persist();render();
  }else if('del' in s){
    const t=S.tags.find(x=>x.id===s.del);
    if(!confirm('¿Eliminar la etiqueta «'+t.n+'»?'))return;
    S.tags=S.tags.filter(x=>x!==t);
    for(const k in S.docTags)S.docTags[k]=S.docTags[k].filter(i=>i!==t.id);
    filtro.delete(t.id);fam=t.f;persist();render();
  }
});

rebuild();zoom();
onhashchange=()=>{tab='tree';render()};
const last=load('last','');
if(!location.hash&&/^#\d+$/.test(last))location.hash=last;else render();
