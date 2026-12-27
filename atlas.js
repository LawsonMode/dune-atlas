'use strict';
const {books,glossary,threads}=window.ATLAS;
const $=id=>document.getElementById(id);
let view='timeline', spoilers=true;
try{spoilers=localStorage.getItem('dune-atlas-spoilers')!=='hidden';}catch{}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const el=(tag,cls,label)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(label!==undefined)x.textContent=label;return x;};
function options(id,first,values){const menu=$(id);menu.add(new Option(first,'all'));for(const x of values)menu.add(new Option(x,x));}
options('era','All eras',[...new Set(books.map(b=>b.era))]);
options('category','All categories',[...new Set(glossary.map(g=>g.cat))].sort());
const queryByView={timeline:'',threads:'',glossary:''};
$('threadSelect').add(new Option('All threads','all'));
for(const t of threads)$('threadSelect').add(new Option(t.title,t.id));
function show(next){if(view!==next){queryByView[view]=$('search').value;view=next;$('search').value=queryByView[view];}render();}
function jumpThread(id){$('threadSelect').value=id;queryByView.threads='';if(view==='threads')$('search').value='';show('threads');focusCard('thread-'+id);}
function focusCard(id){const target=$(id);if(target){history.replaceState(null,'','#'+id);target.scrollIntoView({block:'start'});target.focus({preventScroll:true});}}
function linked(text,act){const b=el('button','linkish',text);b.type='button';b.onclick=act;return b;}
function threadCard(t){const a=el('article','card thread');a.id='thread-'+t.id;a.tabIndex=-1;
 a.append(el('h3','',t.title),el('p','thread-intro',t.kicker),el('p','meta',t.context));
 const steps=el('ol','thread-steps');
 for(const beat of t.beats){const b=books.find(book=>book.id===beat.book),step=el('li','thread-step');
  step.append(linked(b.title,()=>jump(b.id)));
  if(spoilers){step.append(el('h4','',beat.title),el('p','',beat.body));}
  steps.append(step);}
 a.append(steps);
 const sources=el('div','term-links');for(const src of t.sources){const link=el('a','source',src.label);link.href=src.url;sources.append(link);}a.append(sources);return a;}
function jump(id){queryByView.timeline='';if(view==='timeline')$('search').value='';$('era').value='all';$('canon').value='all';show('timeline');focusCard(id);}
function bookCard(b){const a=el('article','card '+(b.core?'core':'expanded'));a.id=b.id;a.tabIndex=-1;
 const p=el('p','meta');p.append(el('span',b.core?'coretag':'expandedtag',b.core?'Frank Herbert':'Brian Herbert & Kevin J. Anderson'),document.createTextNode(' · '+b.year+($('order').value==='print'?' · '+b.era:'')));
 a.append(p,el('h3','',b.title),el('p','',b.desc));
 if(spoilers){const det=el('details');det.open=true;det.append(el('summary','','Major events'));const ul=el('ul');for(const beat of b.beats)ul.append(el('li','',beat));det.append(ul);a.append(det);}
 const related=threads.filter(t=>t.beats.some(x=>x.book===b.id));
 if(related.length){const links=el('div','term-links book-threads');for(const t of related)links.append(linked(t.title,()=>jumpThread(t.id)));a.append(links);}
 return a;}
function termCard(g){const a=el('article','card');a.append(el('p','meta',g.cat),el('h3','',g.term),el('p','',g.desc));if(spoilers&&g.extra)a.append(el('p','',g.extra));
 const related=el('div','term-links');for(const id of g.ids){const b=books.find(x=>x.id===id);const btn=el('button','linkish',b.title);btn.type='button';btn.onclick=()=>jump(id);related.append(btn);}a.append(related);return a;}
function render(){const is=view==='timeline', story=view==='threads';$('timelineTab').setAttribute('aria-pressed',is);$('threadsTab').setAttribute('aria-pressed',story);$('glossaryTab').setAttribute('aria-pressed',view==='glossary');
 for(const id of ['eraWrap','orderWrap','canonWrap'])$(id).hidden=!is;$('categoryWrap').hidden=view!=='glossary';$('threadWrap').hidden=!story;
 $('spoilers').textContent='Spoilers: '+(spoilers?'shown':'hidden');$('spoilers').setAttribute('aria-pressed',spoilers);
 const root=$('results');root.replaceChildren();const words=normalize($('search').value).split(' ').filter(Boolean);
 const match=hay=>words.every(w=>normalize(hay).includes(w));
 if(is){const era=$('era').value,canon=$('canon').value,print=$('order').value==='print';const list=books.filter(b=>(era==='all'||b.era===era)&&(canon==='all'||b.core===(canon==='core'))&&match([b.title,b.era,b.year,b.desc,b.core?'Frank Herbert':'Brian Herbert Kevin Anderson',...(spoilers?b.beats:[])].join(' ')));
 if(print)list.sort((a,b)=>a.year-b.year||a.n-b.n);$('count').textContent=list.length+' of '+books.length+' novels';
 if(!list.length){root.append(el('p','empty','No novels match those filters. Try an author filter or a shorter search.'));return;}
 let label=null,rail;for(const b of list){const key=print?String(Math.floor(b.year/10)*10)+'s':b.era;if(key!==label){label=key;rail=el('div','rail');root.append(el('h2','erahead',key),rail);}rail.append(bookCard(b));}
 }else if(story){const chosen=$('threadSelect').value;const list=threads.filter(t=>(chosen==='all'||chosen===t.id)&&match([t.title,t.kicker,t.context,...t.beats.map(b=>books.find(x=>x.id===b.book).title),...(spoilers?t.beats.map(b=>b.title+' '+b.body):[])].join(' ')));
 $('count').textContent=list.length+' of '+threads.length+' story threads';
 if(!list.length){root.append(el('p','empty','No story threads match. Try a character or another topic.'));return;}
 for(const t of list)root.append(threadCard(t));
 }else{const cat=$('category').value;const list=glossary.filter(g=>(cat==='all'||cat===g.cat)&&match([g.term,g.cat,g.desc,spoilers?g.extra:''].join(' '))).sort((a,b)=>a.term.localeCompare(b.term));$('count').textContent=list.length+' of '+glossary.length+' terms';
 if(!list.length){root.append(el('p','empty','No glossary entries match. Try another term or category.'));return;}const grid=el('div','grid');for(const g of list)grid.append(termCard(g));root.append(grid);}}
$('timelineTab').onclick=()=>show('timeline');$('threadsTab').onclick=()=>show('threads');$('glossaryTab').onclick=()=>show('glossary');
$('spoilers').onclick=()=>{spoilers=!spoilers;try{localStorage.setItem('dune-atlas-spoilers',spoilers?'shown':'hidden');}catch{}render();};
$('reset').onclick=()=>{$('search').value='';$('era').value='all';$('order').value='story';$('canon').value='all';$('category').value='all';$('threadSelect').value='all';render();};
$('search').addEventListener('input',render);
for(const id of ['era','order','canon','category','threadSelect'])$(id).addEventListener('change',render);
render();const deep=location.hash.slice(1);if(threads.some(t=>'thread-'+t.id===deep))jumpThread(deep.slice(7));else if(books.some(b=>b.id===deep))focusCard(deep);
