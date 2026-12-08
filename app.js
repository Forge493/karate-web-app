'use strict';
const records=globalThis.GOJU_CATALOGUE;
const groups=[['footwork','Footwork'],['katas','Katas'],['stances','Stances'],['strikes','Strikes and Elbows'],['blocks','Blocks'],['kicks','Kicks'],['punches','Punches'],['other','Hands and Feet']];
const groupTitle=new Map(groups);
const $=id=>document.getElementById(id);
const element=(tag,text,css)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(css)e.className=css;return e;};
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const collator=new Intl.Collator('en-GB',{sensitivity:'base',numeric:true,ignorePunctuation:true});
const sorted=[...records].sort((a,b)=>collator.compare(a.name,b.name)||collator.compare(a.id,b.id));
const core=new Set(globalThis.GOJU_CORE_IDS);
const kataPrefix=['gekisai-dai-ichi','gekisai-dai-ni','saifa','sanchin'];
const kataOrder=[...kataPrefix,...records.filter(r=>r.categories.includes('katas')&&!kataPrefix.includes(r.id)).map(r=>r.id)];
const byId=new Map(records.map(r=>[r.id,r]));
const searchable=new Map(records.map(r=>[r.id,norm([r.name,r.english,r.script,r.aliases,r.tags,r.classification,r.categories.includes('katas')?'kata':''].join(' '))]));
let category='all', lastRoute='', listScroll=0;
function draw(){
 const words=norm($('query').value).split(' ').filter(Boolean);
 const visible=sorted.filter(r=>(category==='all'||r.categories.includes(category))&&(!$('core-only').checked||core.has(r.id))&&words.every(word=>searchable.get(r.id).includes(word)));
 $('clear').hidden=!$('query').value;
 $('count').textContent=visible.length===1?'1 entry':visible.length+' entries';
 for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b.dataset.category===category));
 $('filter-current').textContent=category==='all'?'All':groupTitle.get(category);
 const output=$('results');output.replaceChildren();
 if(!visible.length){
   output.append(element('p',words.length?'No matching entries. Try a different name or clear your search.':$('core-only').checked?'No Core entries in this category.':'No entries in this category.'));
   if(words.length&&category!=='all'){
    const allCategories=element('button','Search all categories','search-all-categories');allCategories.type='button';
    allCategories.addEventListener('click',()=>{category='all';draw();const first=$('results').querySelector('a.item');(first||$('query')).focus();});
    output.append(allCategories);
   }
   return;
  }
 for(const [key,label] of groups){
  const rows=visible.filter(r=>category==='all'?r.categories[0]===key:category===key);
  rows.sort((a,b)=>Number(core.has(b.id))-Number(core.has(a.id)) || (key==='katas'?kataOrder.indexOf(a.id)-kataOrder.indexOf(b.id):collator.compare(a.name,b.name)||collator.compare(a.id,b.id)));
  if(!rows.length)continue;
  const section=element('section',undefined,'category'),grid=element('div',undefined,'cards');
  section.append(element('h2',label));
  for(const r of rows){
   const a=element('a',undefined,'item');a.href='#entry/'+encodeURIComponent(r.id);
   if(core.has(r.id))a.append(element('span','Core','core-pill'));a.append(element('strong',r.name));if(r.english)a.append(element('span',r.english));grid.append(a);
  }
  section.append(grid);output.append(section);
 }
}
for(const [key,label] of [['all','All'],...groups]){
 if(key==='footwork'&&!records.some(r=>r.categories.includes('footwork')))continue;
 const button=element('button'); const bilingual={stances:'Dachi',blocks:'Uke',kicks:'Geri',punches:'Tsuki'}; if(bilingual[key]){button.append(element('span',bilingual[key]),element('small','('+label+')'));}else button.textContent=label;button.type='button';button.dataset.category=key;
 button.addEventListener('click',()=>{category=key;draw();$('filter-disclosure').open=false;$('filter-disclosure').querySelector('summary').focus();});$('filters').append(button);
}
$('filter-disclosure').addEventListener('keydown',event=>{if(event.key==='Escape'&&$('filter-disclosure').open){event.preventDefault();$('filter-disclosure').open=false;$('filter-disclosure').querySelector('summary').focus();}});
document.querySelector('.skip').addEventListener('click',event=>{
 event.preventDefault();
 $('main').focus();
});
$('search-form').addEventListener('submit',e=>e.preventDefault());
$('query').addEventListener('input',draw);
$('core-only').addEventListener('change',draw);
$('clear').addEventListener('click',()=>{$('query').value='';draw();$('query').focus();});
function entry(id){
 const pane=$('detail'),fromDojo=lastRoute==='belts',fromEtiquette=lastRoute==='etiquette',back=element('a',fromDojo?'‹ Belts and Kata':fromEtiquette?'‹ Dojo Etiquette':'‹ Technique Library','back');back.href=fromDojo?'#belts':fromEtiquette?'#etiquette':'#syllabus';pane.replaceChildren(back);
 const r=byId.get(id),title=element('h1',r?.name??'Entry not found');title.id='entry-title';pane.append(title);
 if(!r){pane.append(element('p','Return to the Technique Library to find another entry.'));return;}
 if(r.english)pane.append(element('p',r.english,'intro'));
 pane.append(element('p',r.categories.map(c=>groupTitle.get(c)).join(' / '),'eyebrow'));
 if(r.cue){
  const cue=element('p');
  for(const part of r.cue.split(/(Goju-Ryu)/)){
   cue.append(part==='Goju-Ryu'?element('span',part,'style-name'):part);
  }
  pane.append(cue);
 }
 if(r.images.length){
  const gallery=element('div',undefined,'gallery');
  for(const [i,path] of r.images.entries()){
   const img=element('img');img.src=path;img.alt=r.name+(r.images.length>1?' (view '+(i+1)+')':'');gallery.append(img);
  }
  pane.append(gallery);
 }
 if(r.videos.length){
  const links=element('div',undefined,'links');for(const v of r.videos){const a=element('a',v.label);a.href=v.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}pane.append(links);
 }
}
function route(){
 const raw=location.hash.slice(1),key=raw.startsWith('entry/')?'detail':raw==='syllabus'?'syllabus':/^belts\/(stage-[1-4]|fitness)$/.test(raw)?'belts':['dojo','belts','etiquette','equipment','practice'].includes(raw)?raw:'home';
 if(lastRoute==='syllabus'&&key==='detail')listScroll=window.scrollY;
 for(const page of ['home','syllabus','dojo','belts','etiquette','equipment','practice','detail'])$(page).hidden=page!==key;
 if(key==='detail'){let id='';try{id=decodeURIComponent(raw.slice(6));}catch{}entry(id);}
 if(key==='syllabus')draw();
 const target=key==='belts'&&raw.startsWith('belts/')?$(raw.slice(6)):null; if(target){if(target.tagName==='DETAILS'){target.open=true;target.querySelector('summary')?.focus({preventScroll:true});}else target.focus({preventScroll:true});target.scrollIntoView();}else{$('main').focus({preventScroll:true});window.scrollTo(0,key==='syllabus'&&lastRoute==='detail'?listScroll:0);}lastRoute=key;
 document.title=(key==='detail'?$('entry-title').textContent:key==='syllabus'?'Technique Library':key==='dojo'?'New to the Dojo':key==='belts'?'Belts and Kata':key==='etiquette'?'Dojo Etiquette':key==='equipment'?'Equipment':key==='practice'?'Practise at home':'Goju Flow')+(key==='home'?'':' | Goju Flow');
}
window.addEventListener('hashchange',route);route();
