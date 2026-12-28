// Inventarios propios, categorías, portadas, respaldo y checklist
const S=Object.assign({docs:[],cats:[],covers:{},checks:{}},JSON.parse(Android.read()||'{}'));
const persist=()=>Android.write(JSON.stringify(S));
const fijos=JSON.parse(Android.docs()).map(parse);
fijos.forEach(x=>x.id='b:'+x.title);

// Acepta Markdown sin numeración: la deduce de los niveles de título
function adapt(t){
  t=t.replace(/\*\*|__/g,'').replace(/^\s*[-+]\s+/gm,'* ').replace(/^\s*\d+[.)]\s+/gm,'* ');
  if(/^#+\s*\d+\\?\./m.test(t))return t;
  const hs=[...t.matchAll(/^(#+)\s/gm)].map(m=>m[1].length);
  if(!hs.length)return '### 1. Contenido\n'+t;
  const base=Math.min(...hs),title=hs.length>1&&hs[0]===base&&hs.filter(h=>h===base).length===1,n=[];
  let first=title;
  return t.replace(/^(#+)\s+(.*)$/gm,(m,h,name)=>{
    if(first){first=false;return '# '+name}
    const lvl=h.length-base-(title?1:0);
    n.length=lvl+1;n[lvl]=(n[lvl]||0)+1;
    return '### '+Array.from(n,v=>v||1).join('.')+'. '+name;
  });
}
function rebuild(){
  docs=[...fijos,...S.docs.map(u=>{
    const x=parse(adapt(u.text));
    if(x.title==='Sin título')x.title=u.name.replace(/\.\w+$/,'');
    x.id=u.id;x.user=1;return x;
  })];
}

const ckey=(doc,it,x)=>doc.title+'|'+x.n+'|'+split(it)[0];
leaf=function(it,x,s,where){
  const [term,def]=split(it),k=key(it,x),on=favs.has(k);
  return `<div class="leaf"><input type="checkbox" class="chk" data-c="${esc(k)}"${S.checks[k]?' checked':''} aria-label="Marcar"><div>${it.n!=='•'?`<small class="soft">${it.n}</small> `:''}${mark(term,s)}${def?`<p>${mark(def,s)}</p>`:''}${where?`<p>${esc(path(x))}</p>`:''}</div><button class="ib star${on?' on':''}" data-k="${esc(k)}" aria-label="Favorito" aria-pressed="${on}">${icon('star')}</button></div>`;
};

let cat='all';
function library(){
  const list=docs.filter(x=>cat==='all'||S.cats.find(c=>c.id===cat)?.docs.includes(x.id));
  $('main').innerHTML='<h1>Componentes</h1><div class="chips">'+[{id:'all',name:'Todos'},...S.cats].map(c=>`<button class="chip${c.id===cat?' on':''}" data-cat="${c.id}">${esc(c.name)}</button>`).join('')+'<button class="chip" data-newcat>+ Categoría</button></div>'
  +(cat!=='all'?'<div class="tools"><button data-ren>Renombrar</button><button data-delcat>Eliminar categoría</button></div>':'')
  +(list.map(x=>{
    const c=S.covers[x.id],m=x.all.filter(([it,n])=>S.checks[ckey(x,it,n)]).length,id=esc(x.id);
    return `<article class="inv"><a href="#${docs.indexOf(x)}">${c?`<img src="${esc(c)}" alt="">`:'<div class="ph"></div>'}<b>${esc(x.title)}</b><span class="soft">${x.all.length} componentes · ${m} marcados</span></a><div class="tools"><button data-cover="${id}">Portada</button><button data-assign="${id}">Categorías</button>${x.user?`<button data-deldoc="${id}">Eliminar</button>`:''}</div><div class="assign" hidden></div></article>`;
  }).join('')||'<p class="soft">Sin inventarios aquí. En «Todos», toca «Categorías» en uno para asignarlo.</p>')
  +'<label class="btn">Añadir mis Markdown<input type="file" data-md multiple hidden></label><button class="btn" data-export>Exportar respaldo</button><label class="btn">Importar respaldo<input type="file" data-json hidden></label>';
}

// Portada horizontal, recortada a 960 × 360
function cover(id){
  const input=document.createElement('input');
  input.type='file';input.accept='image/*';
  input.onchange=async()=>{
    const img=await createImageBitmap(input.files[0]),cv=document.createElement('canvas');
    cv.width=960;cv.height=360;
    const z=Math.max(960/img.width,360/img.height);
    cv.getContext('2d').drawImage(img,(960-img.width*z)/2,(360-img.height*z)/2,img.width*z,img.height*z);
    S.covers[id]=cv.toDataURL('image/jpeg',.82);persist();render();
  };
  input.click();
}

ICONS.check='M4 4h16v16H4zM8 12l3 3 5-6';
TABS.splice(1,0,['done','Marcados','check']);
VIEWS.done=()=>{
  const m=d.all.filter(([i,x])=>S.checks[key(i,x)]);
  return `<h1>Marcados</h1><p class="soft">${m.length} de ${d.all.length} componentes</p>`+(m.length?'<button class="btn" data-copy>Copiar lista</button><button class="btn" data-clear>Desmarcar todo</button>':'<p class="soft">Marca la casilla de un componente para reunirlo aquí.</p>')+m.map(([i,x])=>leaf(i,x,'',true)).join('');
};

document.addEventListener('change',async e=>{
  const t=e.target,s=t.dataset;
  if('c' in s){t.checked?S.checks[s.c]=1:delete S.checks[s.c];persist()}
  else if('in' in s){
    const c=S.cats.find(c=>c.id===s.in);
    c.docs=c.docs.filter(i=>i!==s.doc);if(t.checked)c.docs.push(s.doc);persist();
  }else if('md' in s){
    for(const f of t.files)S.docs.push({id:'u'+Date.now()+Math.random(),name:f.name,text:await f.text()});
    persist();rebuild();render();
  }else if('json' in s){
    try{
      const j=JSON.parse(await t.files[0].text());
      if(!Array.isArray(j.docs)||!Array.isArray(j.cats))throw 0;
      if(!confirm('Esto reemplaza tus datos actuales por los del respaldo. ¿Continuar?'))return;
      favs=new Set(j.favs||[]);save('fav',[...favs]);delete j.favs;
      Object.assign(S,j);persist();rebuild();render();
    }catch(x){alert('Ese archivo no es un respaldo válido.')}
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const s=b.dataset;
  if('cat' in s){cat=s.cat;render()}
  else if('newcat' in s){const n=prompt('Nombre de la categoría');if(n){S.cats.push({id:'c'+Date.now(),name:n,docs:[]});persist();render()}}
  else if('ren' in s){const c=S.cats.find(c=>c.id===cat),n=prompt('Nuevo nombre',c.name);if(n){c.name=n;persist();render()}}
  else if('delcat' in s){if(confirm('¿Eliminar la categoría? Los inventarios se conservan.')){S.cats=S.cats.filter(c=>c.id!==cat);cat='all';persist();render()}}
  else if('assign' in s){
    const box=b.closest('article').querySelector('.assign');box.hidden=!box.hidden;
    box.innerHTML=S.cats.map(c=>`<label><input type="checkbox" data-in="${c.id}" data-doc="${esc(s.assign)}"${c.docs.includes(s.assign)?' checked':''}> ${esc(c.name)}</label>`).join('')||'<p class="soft">Crea primero una categoría.</p>';
  }else if('cover' in s)cover(s.cover);
  else if('deldoc' in s){if(confirm('¿Eliminar este inventario?')){S.docs=S.docs.filter(u=>u.id!==s.deldoc);delete S.covers[s.deldoc];persist();rebuild();render()}}
  else if('export' in s)Android.export(JSON.stringify({...S,favs:[...favs]}));
  else if('copy' in s){
    const a=document.createElement('textarea');
    a.value=d.all.filter(([i,x])=>S.checks[key(i,x)]).map(([i,x])=>'- '+i.x+' ('+path(x)+')').join('\n');
    document.body.append(a);a.select();document.execCommand('copy');a.remove();b.textContent='Copiado';
  }else if('clear' in s){if(confirm('¿Desmarcar todo?')){d.all.forEach(([i,x])=>delete S.checks[key(i,x)]);persist();render()}}
});

rebuild();zoom();
onhashchange=()=>{tab='tree';render()};
const last=load('last','');
if(!location.hash&&last)location.hash=last;else render();
