'use strict';
const {books,glossary,threads,films,comparisons}=window.ATLAS;
const $=id=>document.getElementById(id);
let view='timeline',spoilers=true;
try{spoilers=localStorage.getItem('dune-atlas-spoilers')!=='hidden';}catch{}
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const el=(tag,cls,label)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(label!==undefined)x.textContent=label;return x;};
const eraList=[...new Set(books.map(b=>b.era))];
const queryByView={timeline:'',films:'',threads:'',glossary:''};
const views={
 timeline:["Explore the novels","Follow Frank Herbert's six novels and the expanded universe in story or publication order."],
 films:["The cinematic timeline","A separate branch of the story: Denis Villeneuve’s three films, with a detailed Part Three chronology and book comparisons."],
 threads:["Follow the story threads","Trace the ideas, characters and conflicts that cross decades, worlds and novels."],
 glossary:["The lexicon of the Imperium","Find the people, places, factions and concepts that give the universe its depth."]
};
function options(id,first,values){const menu=$(id);menu.add(new Option(first,'all'));for(const x of values)menu.add(new Option(x,x));}
options('era','All eras',eraList);options('category','All categories',[...new Set(glossary.map(g=>g.cat))].sort());
$('threadSelect').add(new Option('All threads','all'));for(const t of threads)$('threadSelect').add(new Option(t.title,t.id));
function show(next,scroll=false){if(view!==next){queryByView[view]=$('search').value;view=next;$('search').value=queryByView[view];history.replaceState(null,'',next==='timeline'?'#main':'#'+next);}render();if(scroll)$('main').scrollIntoView({block:'start'});}
function linked(text,act,cls='linkish'){const b=el('button',cls,text);b.type='button';b.onclick=act;return b;}
function sources(items){const list=el('div','term-links');for(const src of items){const a=el('a','source',src.label);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';list.append(a);}return list;}
function focusCard(id){const target=$(id);if(target){history.replaceState(null,'','#'+id);target.scrollIntoView({block:'start'});target.focus({preventScroll:true});}}
function clearQuery(next){queryByView[next]='';if(view===next)$('search').value='';}
function jumpThread(id){$('threadSelect').value=id;clearQuery('threads');show('threads');focusCard('thread-'+id);}
function jump(id){clearQuery('timeline');$('era').value='all';$('canon').value='all';show('timeline');focusCard(id);}
function jumpFilm(id){clearQuery('films');$('filmSelect').value=id||'all';show('films');if(id)focusCard(id);else $('main').scrollIntoView({block:'start'});}
function threadCard(t){const a=el('article','card thread');a.id='thread-'+t.id;a.tabIndex=-1;
 a.append(el('p','meta','STORY THREAD · '+String(threads.indexOf(t)+1).padStart(2,'0')),el('h3','',t.title),el('p','thread-intro',t.kicker),el('p','card-summary',t.context));
 const steps=el('ol','thread-steps');
 for(const beat of t.beats){const b=books.find(book=>book.id===beat.book),step=el('li','thread-step');step.append(linked(b.title,()=>jump(b.id)));if(spoilers)step.append(el('h4','',beat.title),el('p','',beat.body));steps.append(step);}
 a.append(steps,sources(t.sources));return a;}
function bookCard(b){const a=el('article','card '+(b.core?'core':'expanded'));a.id=b.id;a.tabIndex=-1;
 const p=el('p','meta');p.append(el('span','book-index',String(b.n+1).padStart(2,'0')+' / 23'),el('span',b.core?'coretag':'expandedtag',b.core?'Frank Herbert':'Brian Herbert & Kevin J. Anderson'),document.createTextNode(' · '+b.year+($('order').value==='print'?' · '+b.era:'')));
 a.append(p,el('h3','',b.title),el('p','card-summary',b.desc));
 if(spoilers){const det=el('details');det.open=true;det.append(el('summary','','Major events · '+b.beats.length));const ul=el('ul');for(const beat of b.beats)ul.append(el('li','',beat));det.append(ul);a.append(det);}
 const related=threads.filter(t=>t.beats.some(x=>x.book===b.id)),adaptations=films.filter(f=>f.book===b.id);
 if(related.length||adaptations.length){const links=el('div','term-links book-threads');for(const t of related)links.append(linked(t.title,()=>jumpThread(t.id)));for(const f of adaptations)links.append(linked('◈ Film branch · '+f.title,()=>jumpFilm(f.id),'linkish film-link'));a.append(links);}
 return a;}
function termCard(g){const a=el('article','card');a.append(el('p','meta',g.cat.toUpperCase()),el('h3','',g.term),el('p','card-summary',g.desc));if(spoilers&&g.extra)a.append(el('p','',g.extra));const related=el('div','term-links');for(const id of g.ids){const b=books.find(x=>x.id===id);if(b)related.append(linked(b.title,()=>jump(id)));}a.append(related);return a;}
function mapNode(type,label,headline,action){const b=linked('',action,type);b.append(el('small','',label),el('strong','',headline));return b;}
function branchMap(){const a=el('section','film-branch');
 a.append(el('p','eyebrow','CONTINUITY MAP'),el('h3','','One source. Two timelines.'),el('p','','The cinematic trilogy adapts Dune and Dune Messiah. Follow the corresponding book or film; the expanded novels remain on their own timeline.'));
 const map=el('div','branch-map');
 map.append(el('p','map-label','NOVEL CONTINUITY'),mapNode('map-book','1965 · SOURCE NOVEL','Dune',()=>jump('dune')),mapNode('map-book','1969 · SOURCE NOVEL','Dune Messiah',()=>jump('dune-messiah')),mapNode('map-book','1976 · BOOKS CONTINUE','Children of Dune',()=>jump('children-of-dune')),el('p','map-label','SCREEN CONTINUITY · VILLENEUVE'),mapNode('map-film','2021 · FIRST HALF OF DUNE','Part One',()=>jumpFilm('film-1')),mapNode('map-film','2024 · SECOND HALF OF DUNE','Part Two',()=>jumpFilm('film-2')),mapNode('map-film','2026 · MESSIAH ADAPTATION','Part Three',()=>jumpFilm('film-3')),el('div','map-unadapted','No Villeneuve adaptation'));
 a.append(map);return a;}
function filmCard(f){const a=el('article','card film-card '+(f.id==='film-3'?'latest':''));a.id=f.id;a.tabIndex=-1;
 const top=el('div','film-top');const info=el('div');info.append(el('p','meta',f.year+' · FILM'+(f.id==='film-3'?' · LATEST RELEASE':'')),el('h3','',f.title),el('p','',f.subtitle));top.append(el('div','film-number',f.part),info);a.append(top,el('p','kicker',f.era.toUpperCase()),el('p','card-summary',f.desc));
 a.append(linked('Source novel · '+books.find(b=>b.id===f.book).title,()=>jump(f.book),'linkish film-link'));
 if(spoilers){const ol=el('ol','film-steps');for(const [heading,body] of f.beats){const li=el('li');li.append(el('h4','',heading),el('p','',body));ol.append(li);}a.append(ol);}
 else a.append(el('p','film-notice','Full scene chronology is hidden. Turn on spoilers to open it.'));
 a.append(sources(f.sources));return a;}
function comparisonCard(){const a=el('section','compare');a.id='film-comparison';a.append(el('h3','','The fork: Messiah on the page vs. screen'),el('p','compare-note','The two versions deliberately diverge. This comparison contains major spoilers.'));
 if(!spoilers){a.append(el('p','film-notice','Turn on spoilers to reveal the differences.'));return a;}
 for(const c of comparisons){const row=el('div','compare-row'),p=el('p'),f=el('p');p.append(el('span','','NOVEL'),document.createTextNode(c.novel));f.append(el('span','','FILM'),document.createTextNode(c.film));row.append(el('h4','',c.topic),p,f,linked('Read book entry',()=>jump(c.book)));a.append(row);}
 a.append(sources([{label:'TIME · film vs. book',url:'https://time.com/article/2026/12/18/dune-part-three-ending-explained/'},{label:'EW · Villeneuve on Hayt',url:'https://ew.com/denis-villeneuve-ending-dune-trilogy-reimagining-chani-robert-pattinson-performance-12394997'},{label:'ELLE · spice conspiracy',url:'https://www.elle.com/culture/movies-tv/a74746560/dune-part-three-ending-explained/'}]));return a;}
function renderEraMap(is){const root=$('eraMap');root.hidden=!is;if(!is)return;root.replaceChildren();for(const [index,era] of eraList.entries()){const b=linked('',()=>{$('era').value=$('era').value===era?'all':era;render();},'era-node');b.setAttribute('aria-pressed',$('era').value===era);b.append(el('span','',String(index+1).padStart(2,'0')+' / '+books.filter(b=>b.era===era).length+(books.filter(b=>b.era===era).length===1?' NOVEL':' NOVELS')),el('strong','',era));root.append(b);}}
function render(){const is=view==='timeline',story=view==='threads',film=view==='films';for(const [v,id] of Object.entries({timeline:'timelineTab',films:'filmsTab',threads:'threadsTab',glossary:'glossaryTab'}))$(id).setAttribute('aria-pressed',view===v);
 $('viewTitle').textContent=views[view][0];$('viewDescription').textContent=views[view][1];for(const id of ['eraWrap','orderWrap','canonWrap'])$(id).hidden=!is;$('categoryWrap').hidden=view!=='glossary';$('threadWrap').hidden=!story;$('filmWrap').hidden=!film;
 $('spoilers').textContent='Spoilers: '+(spoilers?'shown':'hidden');$('spoilers').setAttribute('aria-pressed',spoilers);renderEraMap(is);
 const root=$('results');root.replaceChildren();const words=normalize($('search').value).split(' ').filter(Boolean);const match=hay=>words.every(w=>normalize(hay).includes(w));
 if(is){const era=$('era').value,canon=$('canon').value,print=$('order').value==='print';const list=books.filter(b=>(era==='all'||b.era===era)&&(canon==='all'||b.core===(canon==='core'))&&match([b.title,b.era,b.year,b.desc,b.core?'Frank Herbert':'Brian Herbert Kevin Anderson',...(spoilers?b.beats:[])].join(' ')));if(print)list.sort((a,b)=>a.year-b.year||a.n-b.n);$('count').textContent=list.length+' of '+books.length+' novels';
 if(!list.length){root.append(el('p','empty','No novels match those filters. Try an author filter or a shorter search.'));return;}
 let label=null,rail;for(const b of list){const key=print?String(Math.floor(b.year/10)*10)+'s':b.era;if(key!==label){label=key;rail=el('div','rail');const title=el('h2','erahead');title.append(el('span','era-number',print?'EDITION':String(eraList.indexOf(key)+1).padStart(2,'0')+' / ERA'),document.createTextNode(key));root.append(title,rail);}rail.append(bookCard(b));}
 }else if(film){const chosen=$('filmSelect').value;const list=films.filter(f=>(chosen==='all'||chosen===f.id)&&match([f.title,f.year,f.subtitle,f.era,f.desc,...(spoilers?f.beats.flat():[])].join(' ')));
 $('count').textContent=list.length+' of '+films.length+' films';root.append(branchMap());if(!list.length){root.append(el('p','empty','No films match your search. Clear filters to see the trilogy.'));return;}for(const f of list)root.append(filmCard(f));if(list.some(f=>f.id==='film-3'))root.append(comparisonCard());
 }else if(story){const chosen=$('threadSelect').value;const list=threads.filter(t=>(chosen==='all'||chosen===t.id)&&match([t.title,t.kicker,t.context,...t.beats.map(b=>books.find(x=>x.id===b.book).title),...(spoilers?t.beats.map(b=>b.title+' '+b.body):[])].join(' ')));
 $('count').textContent=list.length+' of '+threads.length+' story threads';if(!list.length){root.append(el('p','empty','No story threads match. Try a character or another topic.'));return;}for(const t of list)root.append(threadCard(t));
 }else{const cat=$('category').value;const list=glossary.filter(g=>(cat==='all'||cat===g.cat)&&match([g.term,g.cat,g.desc,spoilers?g.extra:''].join(' '))).sort((a,b)=>a.term.localeCompare(b.term));$('count').textContent=list.length+' of '+glossary.length+' terms';if(!list.length){root.append(el('p','empty','No glossary entries match. Try another term or category.'));return;}const grid=el('div','grid');for(const g of list)grid.append(termCard(g));root.append(grid);}}
$('timelineTab').onclick=()=>show('timeline');$('threadsTab').onclick=()=>show('threads');$('glossaryTab').onclick=()=>show('glossary');$('filmsTab').onclick=()=>show('films');$('heroNovels').onclick=()=>show('timeline',true);$('heroFilms').onclick=()=>{jumpFilm('film-3');};
$('spoilers').onclick=()=>{spoilers=!spoilers;try{localStorage.setItem('dune-atlas-spoilers',spoilers?'shown':'hidden');}catch{}render();};
$('reset').onclick=()=>{$('search').value='';$('era').value='all';$('order').value='story';$('canon').value='all';$('category').value='all';$('threadSelect').value='all';$('filmSelect').value='all';render();};
$('search').addEventListener('input',render);for(const id of ['era','order','canon','category','threadSelect','filmSelect'])$(id).addEventListener('change',render);
render();const deep=location.hash.slice(1);if(threads.some(t=>'thread-'+t.id===deep))jumpThread(deep.slice(7));else if(books.some(b=>b.id===deep))focusCard(deep);else if(films.some(f=>f.id===deep))jumpFilm(deep);else if(deep==='film-comparison'){show('films');focusCard(deep);}else if(Object.keys(views).includes(deep))show(deep,true);
