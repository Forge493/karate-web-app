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
const techniqueNotes=new Map([
 ['sanchin-dachi',['Use the diagram to check the foot line: keep the stance about shoulder-width, turn the toes slightly inward, and align the front heel roughly with the rear toes.']],
 ['neko-ashi-dachi',['The front heel is raised in the pictured stance. Use the Neko-ashi-dachi footwork guide to compare the forward and backward transitions.']],
 ['musubi-dachi',['This is the stance we use at the start and end of class for the bows.']]
]);
const searchable=new Map(records.map(r=>[r.id,norm([r.name,r.english,r.script,r.aliases,r.tags,r.classification,r.categories.includes('katas')?'kata':''].join(' '))]));
const suggestionTerms=new Map(records.map(r=>[r.id,[...new Set(norm([r.name,r.english,r.aliases].join(' ')).split(' '))]]));
function oneEditApart(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,edits=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}return edits+(i<a.length||j<b.length?1:0)<=1;}
function nearMiss(words,eligible){let candidates=[];for(const r of eligible){const terms=suggestionTerms.get(r.id);let typo=null,valid=true;for(const word of words){if(terms.some(term=>term.includes(word)))continue;if(word.length<5){valid=false;break;}const near=[...new Set(terms.filter(term=>term.length>=5&&oneEditApart(word,term)))];if(near.length!==1||typo){valid=false;break;}typo=near[0];}if(valid&&typo)candidates.push({record:r,exactName:norm(r.name)===typo});}candidates.sort((a,b)=>Number(b.exactName)-Number(a.exactName)||collator.compare(a.record.name,b.record.name)||collator.compare(a.record.id,b.record.id));return candidates[0]?.record??null;}
let category='all', lastRoute='', listScroll=0, recallListScroll=0, lastDrillDetailId='', lastDrillOrigin=null;
const drillPatterns={
 'one-technique-per-step':{stageId:'drill-stage-1',cardId:'drill-card-one-technique',title:'Sanchin-dachi with Jodan Uke',kind:'Solo dojo drill',segments:['Start in ',['Heiko-dachi (parallel stance)','heiko-dachi'],'. Step forward into ',['Sanchin-dachi (hourglass stance)','sanchin-dachi'],' with ',['Jodan Uke (upper block)','jodan-uke'],'. Repeat on the other side, then practise stepping backwards.'],setupImage:{src:'media/drills/white-red-jodan-setup.png',alt:'Practitioner standing ready in a parallel stance, full body visible.'},sequence:[{title:'Step forward into Sanchin-dachi',description:'Move from Heiko-dachi into Sanchin-dachi with Jodan Uke.',image:'media/drills/white-red-jodan-step-forward.png',alt:'Practitioner stepping into Sanchin-dachi while performing Jodan Uke, full body visible.'},{title:'Repeat on the other side',description:'Mirror the step and Jodan Uke on the opposite side.',image:'media/drills/white-red-jodan-opposite-side.png',alt:'Practitioner repeating Jodan Uke on the opposite side, full body visible.'},{title:'Practise stepping backwards',description:'Repeat the sequence as you practise stepping backwards.'}],practiceCues:['Bring the moving foot in towards your standing leg, then arc it back out into the next stance. That curved step helps you stay balanced as you move.','Keep your feet shoulder-width apart, with your toes turned slightly in. The heel of the front foot lines up with the toes of the back foot, even though the feet are on separate tracks. Slightly bend the front knee. Keep the chambered fist beside the ribs with the elbow tucked back.'],practiceDiagram:{src:'media/moves/stances/sanchin-dachi-alignment-source.svg',alt:'Overhead diagram: feet on separate shoulder-width tracks, toes slightly inward; a horizontal guide aligns the front heel with the rear toes.'}},
 'link-two-techniques':{stageId:'drill-stage-2',cardId:'drill-card-two-techniques',title:'Link two techniques',kind:'Suggested drill',segments:['From ',['Sanchin-dachi (hourglass stance)','sanchin-dachi'],', link ',['Jodan Uke (upper block)','jodan-uke'],' with ',['Chudan-Uke (middle block)','chudan-uke'],', then step into the next Sanchin-dachi.']},
 'jodan-uke-chudan-tsuki':{stageId:'drill-stage-2',cardId:'drill-card-jodan-uke-chudan-tsuki',title:'Jodan Uke & Chudan Tsuki',kind:'Solo dojo drill',segments:['From ',['Heiko-dachi (parallel stance)','heiko-dachi'],', step into ',['Sanchin-dachi (hourglass stance)','sanchin-dachi'],' with ',['Jodan Uke (upper block)','jodan-uke'],'. Stay in Sanchin-dachi and add ',['Chudan Tsuki (middle-level punch)','chudan-tsuki'],'.'],setupImage:{src:'media/drills/white-red-jodan-setup.png',alt:'Practitioner standing ready in Heiko-dachi, full body visible.'},sequence:[{title:'Step into Sanchin-dachi with Jodan Uke',description:'Step forward from Heiko-dachi into Sanchin-dachi and perform Jodan Uke (upper block).',image:'media/drills/white-red-jodan-step-forward.png',alt:'Practitioner stepping into Sanchin-dachi while performing Jodan Uke, full body visible.'},{title:'Add Chudan Tsuki',description:'Stay in Sanchin-dachi and add Chudan Tsuki (middle-level punch).',image:'media/drills/green-blue-jodan-chudan-tsuki-corrected.webp',alt:'Practitioner performing Chudan Tsuki with the extended left fist, full body visible.'},{title:'Repeat on the other side',description:'Repeat the same Jodan Uke and Chudan Tsuki sequence on the opposite side.',image:'media/drills/white-red-jodan-opposite-side.png',alt:'Practitioner repeating Jodan Uke on the opposite side, full body visible.'}]},
 'three-action-pattern':{stageId:'drill-stage-3',cardId:'drill-card-three-actions',title:'Add a stance change',kind:'Suggested practice pattern',segments:['Link three actions: ',['Uke','ja'],' (block) → ',['Tsuki','ja'],' (punch) → change stance. Repeat the pattern with control.']},
 'backwards-cat-stance-footwork':{stageId:'drill-stage-2',cardId:'drill-card-backwards-cat-stance-footwork',title:'Neko-ashi-dachi (Cat stance) footwork',kind:'Solo dojo drill',segments:['Practise moving into and out of ',['Neko-ashi-dachi (cat stance)','neko-ashi-dachi'],' in both directions. Work both leads, using the matching diagram.'],setupImage:{src:'media/moves/stances/neko-ashi-dachi-front.png',alt:'Goju Flow Technique Library illustration of Neko-ashi-dachi (cat stance), left foot leading.'},relatedTechnique:{href:'#entry/neko-ashi-dachi',label:'See Neko-ashi-dachi in the Technique Library.'},footworkDiagrams:[{title:'Moving forwards',variants:[{title:'Start with left foot forward',src:'media/drills/neko-ashi-footwork-forward-left.svg?v=neko-footwork-4',alt:'Three-step forward Neko-ashi-dachi footwork sequence, starting with the left foot forward.',steps:['Step the left foot straight ahead and land flat; keep the right foot in place.','Pivot 45° outward on the ball of the planted left foot, not the heel. Bring the right foot through and land on the ball, toes pointing straight.']},{title:'Start with right foot forward',src:'media/drills/neko-ashi-footwork-forward-right.svg?v=neko-footwork-4',alt:'Three-step forward Neko-ashi-dachi footwork sequence, starting with the right foot forward.',steps:['Step the right foot straight ahead and land flat; keep the left foot in place.','Pivot 45° outward on the ball of the planted right foot, not the heel. Bring the left foot through and land on the ball, toes pointing straight.']}]},{title:'Moving backwards',variants:[{title:'Start with left foot forward',src:'media/drills/neko-ashi-footwork-backward-left.svg?v=neko-footwork-6',alt:'Four-position backwards Neko-ashi-dachi footwork sequence, starting with the left foot forward.',steps:['The right foot steps back while the left foot stays in place.','Pull the left foot back from the ball. Land flat with toes pointing straight; keep the right foot in place on its ball.','Pivot the left foot 45° outward on the ball, not the heel, then lower its heel to finish flat. Keep the right foot in place on its ball.']},{title:'Start with right foot forward',src:'media/drills/neko-ashi-footwork-backward-right.svg?v=neko-footwork-6',alt:'Four-position backwards Neko-ashi-dachi footwork sequence, starting with the right foot forward.',steps:['The left foot steps back while the right foot stays in place.','Pull the right foot back from the ball. Land flat with toes pointing straight; keep the left foot in place on its ball.','Pivot the right foot 45° outward on the ball, not the heel, then lower its heel to finish flat. Keep the left foot in place on its ball.']}]}]},
 'neko-ashi-sanchin-combination':{stageId:'drill-stage-3',cardId:'drill-card-neko-ashi-sanchin-combination',title:'Neko-ashi-dachi to Sanchin-dachi',kind:'Solo dojo drill',segments:['Start in ',['Neko-ashi-dachi (cat stance)','neko-ashi-dachi'],', move into ',['Sanchin-dachi (hourglass stance)','sanchin-dachi'],' with ',['Jodan Uke (upper block)','jodan-uke'],' then add ',['Chudan Tsuki (middle-level punch)','chudan-tsuki'],'. Step back into Neko-ashi-dachi on the opposite side. '],sequence:[{title:'Start in Neko-ashi-dachi',description:'Begin in Neko-ashi-dachi.',image:'media/drills/neko-ashi-sanchin-guard-finish.webp',alt:'Goju Flow practitioner in Neko-ashi-dachi, with the left foot leading.'},{title:'Move into Sanchin-dachi with Jodan Uke',description:'Step into Sanchin-dachi with Jodan Uke, changing the lead as shown.',image:'media/drills/white-red-jodan-step-forward.png',alt:'Goju Flow practitioner stepping into Sanchin-dachi while performing Jodan Uke.'},{title:'Add Chudan Tsuki',description:'Stay in Sanchin-dachi and add the middle-level punch without taking another step.',image:'media/drills/green-blue-jodan-chudan-tsuki-corrected.webp',alt:'Goju Flow practitioner performing Chudan Tsuki in Sanchin-dachi.'},{title:'Finish in opposite-side Neko-ashi-dachi',description:'Step back into Neko-ashi-dachi, on the opposite side to your starting stance.',image:'media/drills/neko-ashi-sanchin-guard-start.webp',alt:'Goju Flow practitioner in Neko-ashi-dachi, with the right foot leading.'}],relatedDrill:{href:'#drill/backwards-cat-stance-footwork',label:'Practise Neko-ashi-dachi footwork first.'}},
 'four-action-framework':{stageId:'drill-stage-4',cardId:'drill-card-four-actions',title:'Link four actions',kind:'Suggested practice framework',segments:['Link four actions you have practised in class before moving into the next stance. Your sensei can help choose the actions; this guide does not set a named sequence.']},
 'block-sweep-backfist':{stageId:'drill-stage-4',cardId:'drill-card-block-sweep-backfist',title:'Block, Hand Sweep & Backfist',kind:'Solo dojo drill',segments:['Practise both sides.'],setupImage:{src:'media/drills/block-sweep-backfist-setup.png',alt:'Sensei standing ready before the sequence.'},secondViewImages:[{src:'media/drills/block-sweep-backfist-second-view-1.png',alt:'Sensei turned slightly to the side with hands held in front.'},{src:'media/drills/block-sweep-backfist-second-view-2.png',alt:'Sensei raises one fist above the head while holding the other near the chest.'},{src:'media/drills/block-sweep-backfist-second-view-3.png',alt:'Sensei moves both arms across the body in a standing stance.'},{src:'media/drills/block-sweep-backfist-second-view-4.png',alt:'Sensei holds one fist up while the opposite open hand is near the chest.'}],sequence:[{title:'Chudan Uke & Furi Uchi',description:'Pairs a middle-level block with a high swinging backhand.',image:'media/drills/block-sweep-backfist-clean-step-1.jpg',alt:'Sensei demonstrating the Chudan Uke & Furi Uchi pose, with the full body in view.'},{title:'Open-hand sweep',description:'The downward sweep represents bringing the guard down.',image:'media/drills/block-sweep-backfist-clean-step-2.jpg',alt:'Sensei demonstrating the open-hand transition, with the full body in view.'},{title:'Ura Ken Uchi',description:'Finishes with a high snapping backfist.',image:'media/drills/block-sweep-backfist-clean-step-3.jpg',alt:'Sensei demonstrating Ura Ken Uchi, with the full body in view.'}],whyPractice:'The sweep links the opening block and swinging backhand to the finishing backfist. Practise that transition without a pause, keeping your balance as the hand changes direction.',afterSequence:'Reset and repeat on the other side.',videoUrl:'https://www.youtube.com/shorts/Q9P-2o2ccPs'}
,
'shiko-dachi-flow':{stageId:'drill-stage-4',cardId:'drill-card-shiko-dachi-flow',title:'Shiko-dachi flow (Square stance)',kind:'Solo dojo drill',segments:['All four movements stay in ',['Shiko-dachi (square stance)','shiko-dachi'],'.'],sequence:[{title:'Hand to elbow',description:'Hand meets elbow.',image:'media/drills/shiko-dachi-flow-step-1.jpg',alt:'Sensei demonstrating the hand-to-elbow step in Shiko-dachi, full body against a clean beige background.'},{title:'Ura-Ken-Uchi (Backhand strike)',image:'media/drills/shiko-dachi-flow-step-2.jpg',alt:'Sensei demonstrating the backhand strike in Shiko-dachi, full body against a clean beige background.'},{title:'Gedan Uke',description:'Low sweeping motion, performed as a strike in this sequence.',image:'media/drills/shiko-dachi-flow-step-3.jpg',alt:'Sensei demonstrating Gedan Uke in Shiko-dachi, full body against a clean beige background.'},{title:'Chudan Tsuki',description:'Middle-level punch.',image:'media/drills/shiko-dachi-flow-step-4.jpg',alt:'Sensei demonstrating Chudan Tsuki in Shiko-dachi, full body against a clean beige background.'}],afterSequence:{label:'Changing sides',text:'Stay at the same height as you move into Shiko-dachi on the opposite side. Repeat the sequence forwards and backwards.'},videoUrl:'https://youtube.com/shorts/l4wU1qAhIvA'}
};
const drillStageNames={'drill-stage-1':'White to Red','drill-stage-2':'Green to Blue','drill-stage-3':'Purple to brown with a white stripe','drill-stage-4':'Full brown to Black / 1st Dan'};
function validDrillOrigin(origin){return !!origin&&!!drillStageNames[origin.stageId]&&Object.values(drillPatterns).some(d=>d.stageId===origin.stageId&&d.cardId===origin.cardId);}
function appendDrillSegments(parent,segments){for(const part of segments){if(Array.isArray(part)){if(part[1]==='ja'){const term=element('span',part[0]);term.lang='ja';parent.append(term);}else{const link=element('a',part[0]);link.href=`#entry/${encodeURIComponent(part[1])}`;parent.append(link);}}else parent.append(document.createTextNode(part));}}function drillEntry(id){
 const data=drillPatterns[id],pane=$('drill-detail');lastDrillDetailId=data?id:'';pane.replaceChildren();
 const origin=history.state?.gojuDrillOrigin??(lastRoute==='detail'&&lastDrillDetailId===id?lastDrillOrigin:null),validOrigin=!!data&&((history.state?.gojuDrillId===id)||lastRoute==='detail')&&validDrillOrigin(origin);
 const hero=element('div',undefined,'dojo-detail-hero'),back=element('a',validOrigin?'‹ Back to '+drillStageNames[origin.stageId]:'‹ Drills & Combinations','back');back.href=validOrigin?'#drills/'+origin.stageId:'#drills';
 if(validOrigin)back.addEventListener('click',event=>{event.preventDefault();history.back();});
 hero.append(back,element('p','SUGGESTED PRACTICE','dojo-detail-eyebrow'));
 const title=element('h1',data?.title??'Practice pattern not found');title.id='drill-title';hero.append(title);pane.append(hero);
 if(!data){pane.append(element('p','This drill page could not be found. Return to Drills & Combinations to choose a practice card.'));return;}
 pane.append(element('p',data.kind,'eyebrow'));const copy=element('p');appendDrillSegments(copy,data.segments);pane.append(copy);if(data.movementDiagram){const movement=element('figure',undefined,'drill-movement-diagram'),image=element('img');image.src=data.movementDiagram.src;image.alt=data.movementDiagram.alt;image.decoding='async';image.loading='eager';movement.append(image);if(data.movementDiagram.caption)movement.append(element('figcaption',data.movementDiagram.caption));pane.append(movement);}if(data.setupImage){const setup=element('section',undefined,'drill-setup'),figure=element('figure',undefined,'drill-step-art'),artwork=element('img');setup.append(element('h2','Setup','drill-step-title'));artwork.src=data.setupImage.src;artwork.alt=data.setupImage.alt||'Setup image';artwork.decoding='async';artwork.loading='eager';figure.append(artwork);setup.append(figure);pane.append(setup);}if(data.footworkDiagrams?.length){const guides=element('section',undefined,'drill-footwork-guides');for(const guide of data.footworkDiagrams){const direction=element('section',undefined,'drill-footwork-direction');direction.append(element('h2',guide.title,'drill-footwork-heading'));const grid=element('div',undefined,'drill-footwork-grid');for(const variant of guide.variants){const card=element('article',undefined,'drill-footwork-card');card.append(element('h3',variant.title));const figure=element('figure',undefined,'drill-footwork-art'),image=element('img');image.src=variant.src;image.alt=variant.alt;image.decoding='async';image.loading='lazy';figure.append(image);card.append(figure);if(variant.steps?.length){const list=element('ol',undefined,'drill-footwork-steps');for(const step of variant.steps)list.append(element('li',step));card.append(list);}grid.append(card);}direction.append(grid);guides.append(direction);}pane.append(guides);}if(data.sequence?.length){const sequence=element('ol',undefined,'drill-sequence');for(const [index,step] of data.sequence.entries()){const item=element('li',undefined,'drill-sequence-step'),copy=element('div',undefined,'drill-step-copy');copy.append(element('span',String(index+1),'drill-step-number'),element('h2',step.title,'drill-step-title'));if(step.description)copy.append(element('p',step.description,'drill-step-description'));item.append(copy);if(step.image){const figure=element('figure',undefined,'drill-step-art'),artwork=element('img');artwork.src=step.image;artwork.alt=step.alt||step.title;artwork.decoding='async';artwork.loading='eager';figure.append(artwork);item.append(figure);}sequence.append(item);}pane.append(sequence);}if(data.secondViewImages?.length){const gallery=element('details',undefined,'drill-second-view'),frames=element('ol',undefined,'drill-sequence');gallery.append(element('summary','Opposite side'));for(const frame of data.secondViewImages){const item=element('li',undefined,'drill-sequence-step'),figure=element('figure',undefined,'drill-step-art'),artwork=element('img');artwork.src=frame.src;artwork.alt=frame.alt;artwork.decoding='async';artwork.loading='lazy';figure.append(artwork);item.append(figure);frames.append(item);}gallery.append(frames);pane.append(gallery);}if(data.whyPractice){const note=element('section',undefined,'drill-sequence-note drill-why-practice'),heading=element('h2','Why practise this?'),copy=element('p',data.whyPractice);note.append(heading,copy);pane.append(note);}if(data.practiceCues?.length){const note=element('section',undefined,'drill-sequence-note drill-practice-cues'),heading=element('h2','Stance and balance'),list=element('ul');for(const cue of data.practiceCues)list.append(element('li',cue));note.append(heading,list);if(data.practiceDiagram){const figure=element('figure',undefined,'stance-alignment'),image=element('img');image.src=data.practiceDiagram.src;image.alt=data.practiceDiagram.alt;image.decoding='async';figure.append(image);note.append(figure);}pane.append(note);}if(data.afterSequence){const note=element('p',undefined,'drill-sequence-note');if(typeof data.afterSequence==='string')note.textContent=data.afterSequence;else{note.append(element('strong',data.afterSequence.label),document.createTextNode(' '+data.afterSequence.text));}pane.append(note);}if(data.formLabels)pane.append(element('p',data.formLabels));if(data.relatedDrill){const related=element('p',undefined,'drill-related'),link=element('a',data.relatedDrill.label);link.href=data.relatedDrill.href;related.append(link);pane.append(related);}if(data.relatedTechnique){const related=element('p',undefined,'drill-related'),link=element('a',data.relatedTechnique.label);link.href=data.relatedTechnique.href;related.append(link);pane.append(related);}if(data.videoUrl){const video=element('a','Watch the demonstration');video.href=data.videoUrl;video.target='_blank';video.rel='noopener noreferrer';pane.append(video);}
}
function draw(){
 const words=norm($('query').value).split(' ').filter(Boolean);
 const eligible=sorted.filter(r=>(category==='all'||r.categories.includes(category))&&(!$('core-only').checked||core.has(r.id)));
 const visible=eligible.filter(r=>words.every(word=>searchable.get(r.id).includes(word)));
 $('clear').hidden=!$('query').value;
 $('count').textContent=visible.length===1?'1 entry':visible.length+' entries';
 for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b.dataset.category===category));
 $('filter-current').textContent=category==='all'?'All':groupTitle.get(category);
 const output=$('results');output.replaceChildren();
 if(!visible.length){
   output.append(element('p',words.length?'No matching entries. Try a different name or clear your search.':$('core-only').checked?'No Core entries in this category.':'No entries in this category.'));
   const suggestion=words.length?nearMiss(words,eligible):null;
   if(suggestion){const action=element('button','Did you mean '+suggestion.name+'?','search-suggestion');action.type='button';action.setAttribute('aria-label','Search for '+suggestion.name);action.title='Search for '+suggestion.name;action.addEventListener('click',()=>{$('query').value=suggestion.name;draw();const first=$('results').querySelector('a.item');(first||$('query')).focus();});output.append(action);}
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
const recallCoreCards=globalThis.GOJU_CORE_IDS.map(id=>byId.get(id)).filter(record=>record&&!record.categories.includes('katas')&&record.images?.length);
const dojoJapaneseCards=[
 {prompt:'Say the number in Japanese: 1',name:'Ichi',phonetic:'ee-chee'},
 {prompt:'Say the number in Japanese: 2',name:'Ni',phonetic:'nee'},
 {prompt:'Say the number in Japanese: 3',name:'San',phonetic:'sahn'},
 {prompt:'Say the number in Japanese: 4',name:'Shi',phonetic:'shee'},
 {prompt:'Say the number in Japanese: 5',name:'Go',phonetic:'goh'},
 {prompt:'Say the number in Japanese: 6',name:'Roku',phonetic:'roh-koo'},
 {prompt:'Say the number in Japanese: 7',name:'Shichi',phonetic:'shee-chee'},
 {prompt:'Say the number in Japanese: 8',name:'Hachi',phonetic:'hah-chee'},
 {prompt:'Say the number in Japanese: 9',name:'Ku',phonetic:'koo'},
 {prompt:'Say the number in Japanese: 10',name:'Jū',phonetic:'joo'},
 {prompt:'The instructor says: begin.',name:'Hajime',phonetic:'hah-jee-meh'},
 {prompt:'The instructor says: stop.',name:'Yame',phonetic:'yah-meh'},
 {prompt:'The instructor says: turn around.',name:'Mawatte',phonetic:'mah-waht-teh'},
 {prompt:'Bow to the Shihan.',name:'Shihan ni rei',phonetic:'shee-hahn nee ray'},
 {prompt:'Bow to the front of the dojo.',name:'Shōmen ni rei',phonetic:'shoh-men nee ray'},
 {prompt:'Bow to the instructor.',name:'Sensei ni rei',phonetic:'sen-say nee ray'},
 {prompt:'At the start of class, say “Please teach me”.',name:'Onegai shimasu',phonetic:'oh-neh-guy / shee-mahss'},
 {prompt:'At the end of class, thank the instructor.',name:'Arigatō gozaimashita',phonetic:'ah-ree-gah-toh / goh-zah-ee-mah-shee-tah'}
];
const recallDecks={core:{label:'Core moves',cards:recallCoreCards},dojo:{label:'Dojo Japanese',cards:dojoJapaneseCards}};
let recallDeckKey='core', recallCards=[], recallIndex=0, recallRevealed=false, recallComplete=false;
function shuffledCards(cards){const copy=[...cards];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
function startRecallRound(deckKey=recallDeckKey){recallDeckKey=deckKey;recallCards=shuffledCards(recallDecks[deckKey].cards);recallIndex=0;recallRevealed=false;recallComplete=false;for(const key of Object.keys(recallDecks))$('recall-deck-'+key).setAttribute('aria-pressed',String(key===deckKey));drawRecall();}
function drawRecall(){
 const progress=$('recall-progress'),bar=$('recall-progressbar'),card=$('recall-card'),control=$('recall-control'),deck=recallDecks[recallDeckKey],count=recallCards.length;
 bar.max=count;bar.setAttribute('aria-label',deck.label+' progress');
 if(recallComplete){progress.textContent=deck.label+' · '+count+' of '+count+' cards';bar.value=count;card.hidden=true;control.textContent='Start again';return;}
 const record=recallCards[recallIndex];if(!record)return;
 progress.textContent=deck.label+' · Card '+(recallIndex+1)+' of '+count;bar.value=recallIndex+1;card.hidden=false;
 const isCore=recallDeckKey==='core',image=isCore?(record.images||[])[0]||'':'';
 $('recall-kind').hidden=true;$('recall-kind').textContent='';
 $('recall-prompt').textContent=isCore?(record.english||'Recall the name from the illustration.'):record.prompt;
 const illustration=$('recall-image');illustration.hidden=!image;illustration.alt='';if(image)illustration.src=image;else illustration.removeAttribute('src');
 const answer=$('recall-answer');answer.replaceChildren();answer.hidden=!recallRevealed;
 if(recallRevealed){answer.append(element('p',record.name,'recall-answer-name'));if(isCore&&record.script){const script=element('p',record.script,'recall-answer-script');script.lang='ja';answer.append(script);}if(!isCore){const pronunciation=element('p','Sounds like (approx.): '+record.phonetic,'recall-pronunciation');pronunciation.setAttribute('aria-label','Approximate pronunciation: '+record.phonetic);answer.append(pronunciation);}}
 control.textContent=recallRevealed?'Next card':'Reveal Japanese name';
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
document.querySelectorAll('#belts .belt-stage .stage-content a[href^="#entry/"]').forEach(link=>{
 link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const stage=link.closest('.belt-stage');
  if(!stage||!/^stage-[1-4]$/.test(stage.id))return;
  event.preventDefault();
  const state=history.state&&typeof history.state==='object'?history.state:{};
  history.pushState({...state,gojuBeltStageReturn:'#belts/'+stage.id},'',link.getAttribute('href'));
  route();
 });
});
document.querySelectorAll('#drills .drill-card').forEach(link=>{
 link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();const data=drillPatterns[link.dataset.drill],stage=link.closest('.drill-stage');if(!data||!stage)return;
  const origin={stageId:stage.id,cardId:link.id},state=history.state&&typeof history.state==='object'?history.state:{};lastDrillOrigin=origin;
  history.replaceState({...state,gojuDrillOrigin:origin},'',location.href);
  history.pushState({gojuDrillOrigin:origin,gojuDrillId:link.dataset.drill},'',link.getAttribute('href'));route();
 });
});
$('clear').addEventListener('click',()=>{$('query').value='';draw();$('query').focus();});
$('recall-deck-core').addEventListener('click',()=>startRecallRound('core'));
$('recall-deck-dojo').addEventListener('click',()=>startRecallRound('dojo'));
$('recall-new-round').addEventListener('click',()=>{startRecallRound(recallDeckKey);$('recall-new-round').focus({preventScroll:true});});
$('recall-control').addEventListener('click',()=>{if(recallComplete){startRecallRound(recallDeckKey);}else if(!recallRevealed){recallRevealed=true;drawRecall();}else if(recallIndex+1<recallCards.length){recallIndex++;recallRevealed=false;drawRecall();}else{recallComplete=true;drawRecall();}$('recall-control').focus({preventScroll:true});});
function appendTechniqueNotes(pane,id){
 const notes=techniqueNotes.get(id);if(!notes?.length)return;
 const trigger=element('button',undefined,'technique-note-trigger');
 trigger.type='button';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','technique-note-dialog');
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');icon.classList.add('technique-note-icon');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M20 11.5a7.5 7.5 0 0 1-7.5 7.5 7.9 7.9 0 0 1-3.6-.9L4 20l1.7-4A7.2 7.2 0 0 1 5 12a7.5 7.5 0 1 1 15 0Z');icon.append(path);
 trigger.append(icon,element('span',notes.length===1?'1 technique note':notes.length+' technique notes'));
 const dialog=element('dialog',undefined,'technique-note-dialog');dialog.id='technique-note-dialog';dialog.setAttribute('aria-labelledby','technique-note-dialog-title');
 const header=element('div',undefined,'technique-note-dialog-header'),heading=element('h2',notes.length===1?'Technique note':'Technique notes'),close=element('button','Close','technique-note-dialog-close');heading.id='technique-note-dialog-title';close.type='button';
 const body=element('div',undefined,'technique-note-dialog-body');for(const note of notes)body.append(element('p',note,'technique-note-copy'));
 header.append(heading,close);dialog.append(header,body);
 trigger.addEventListener('click',()=>{if(!dialog.open){dialog.showModal();trigger.setAttribute('aria-expanded','true');close.focus();}});
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');if(trigger.isConnected)trigger.focus();});
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 pane.append(trigger,dialog);
}
function entry(id){
 const pane=$('detail'),beltReturn=history.state?.gojuBeltStageReturn,validBeltReturn=typeof beltReturn==='string'&&/^#belts\/stage-[1-4]$/.test(beltReturn),fromDojo=lastRoute==='belts',fromEtiquette=lastRoute==='etiquette',fromDrills=lastRoute==='drills',fromDrillDetail=lastRoute==='drill-detail'&&!!lastDrillDetailId,back=element('a',validBeltReturn||fromDojo?'‹ Belts and Kata':fromEtiquette?'‹ Dojo Etiquette':fromDrills?'‹ Drills & Combinations':fromDrillDetail?'‹ Back to drill':'‹ Technique Library','back');back.href=validBeltReturn?beltReturn:fromDojo?'#belts':fromEtiquette?'#etiquette':fromDrills?'#drills':fromDrillDetail?'#drill/'+lastDrillDetailId:'#syllabus';if(fromDrillDetail)back.addEventListener('click',event=>{event.preventDefault();history.back();});pane.replaceChildren(back);
 const r=byId.get(id),title=element('h1',r?.name??'Entry not found');title.id='entry-title';pane.append(title);
 if(!r){pane.append(element('p','Return to the Technique Library to find another entry.'));return;}
 appendTechniqueNotes(pane,id);
 if(r.english)pane.append(element('p',r.english,'intro'));
 pane.append(element('p',r.categories.map(c=>groupTitle.get(c)).join(' / '),'eyebrow'));
 if(r.cue){
  const cue=element('p');
  for(const part of r.cue.split(/(Goju-Ryu)/)){
   cue.append(part==='Goju-Ryu'?element('span',part,'style-name'):part);
  }
  pane.append(cue);
 }
 if(r.id==='sanchin-dachi'){const figure=element('figure',undefined,'stance-alignment'),image=element('img');image.src='media/moves/stances/sanchin-dachi-alignment-source.svg';image.alt='Overhead diagram: feet on separate shoulder-width tracks, toes slightly inward; a horizontal guide aligns the front heel with the rear toes.';image.decoding='async';const caption=element('figcaption','Front heel and rear toes align across separate tracks.');figure.append(image,caption);pane.append(figure);}
 if(r.id==='neko-ashi-dachi'){const figure=element('figure',undefined,'stance-alignment'),image=element('img');image.src='media/moves/stances/neko-ashi-dachi-alignment-source.png';image.alt='Overhead footprint diagram for Neko-ashi-dachi, with the forward foot on the ball and the rear foot flat.';image.decoding='async';const caption=element('figcaption','Neko-ashi-dachi foot placement.');figure.append(image,caption);pane.append(figure);}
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
 const raw=location.hash.slice(1),key=raw==='recall'?'recall':raw.startsWith('entry/')?'detail':raw.startsWith('drill/')?'drill-detail':raw==='syllabus'?'syllabus':(raw==='drills'||/^drills\/drill-stage-[1-4]$/.test(raw))?'drills':/^belts\/(stage-[1-4]|fitness)$/.test(raw)?'belts':['dojo','belts','etiquette','equipment','practice'].includes(raw)?raw:'home';
 if(lastRoute==='syllabus'&&key==='detail')listScroll=window.scrollY;
 if(lastRoute==='syllabus'&&key==='recall')recallListScroll=window.scrollY;
 for(const page of ['home','syllabus','recall','drills','drill-detail','dojo','belts','etiquette','equipment','practice','detail'])$(page).hidden=page!==key;
 const techniqueView=key==='syllabus'?'syllabus':key==='drills'?'drills':'';$('technique-tabs').hidden=!techniqueView;
 for(const link of $('technique-tabs').querySelectorAll('a')){if(link.getAttribute('href')==='#'+techniqueView)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 if(key==='detail'){let id='';try{id=decodeURIComponent(raw.slice(6));}catch{}entry(id);}
 if(key==='drill-detail'){let id='';try{id=decodeURIComponent(raw.slice(6));}catch{}drillEntry(id);}
 if(key==='syllabus')draw();
 if(key==='recall')drawRecall();
 const target=key==='belts'&&raw.startsWith('belts/')?$(raw.slice(6)):null;
 const requestedStage=key==='drills'&&/^drills\/(drill-stage-[1-4])$/.exec(raw)?.[1];
 const origin=history.state?.gojuDrillOrigin??(lastRoute==='drill-detail'&&validDrillOrigin(lastDrillOrigin)?lastDrillOrigin:null),restoreOrigin=key==='drills'&&validDrillOrigin(origin),drillStageId=requestedStage||(restoreOrigin?origin.stageId:'');
 const drillStage=drillStageId?$(drillStageId):null;
 if(target){if(target.tagName==='DETAILS'){target.open=true;target.querySelector('summary')?.focus({preventScroll:true});}else target.focus({preventScroll:true});target.scrollIntoView();}
 else if(drillStage){document.querySelectorAll("#drills .drill-stage").forEach(stage=>{if(stage!==drillStage)stage.open=false;});drillStage.open=true;const focusTarget=restoreOrigin&&origin.stageId===drillStageId?$(origin.cardId):drillStage.querySelector('summary');focusTarget?.focus({preventScroll:true});focusTarget?.scrollIntoView();}
 else{$('main').focus({preventScroll:true});window.scrollTo(0,key==='syllabus'?(lastRoute==='detail'?listScroll:lastRoute==='recall'?recallListScroll:0):0);}
 if((key==='syllabus'&&lastRoute!=='detail'&&lastRoute!=='recall'||key==='drills'&&!drillStage)&&!target){window.setTimeout(()=>window.scrollTo({left:0,top:0,behavior:'auto'}),0);}
 lastRoute=key;
 document.title=(key==='detail'?$('entry-title').textContent:key==='drill-detail'?$('drill-title').textContent:key==='syllabus'?'Technique Library':key==='recall'?'Learn karate terms':key==='drills'?'Drills & Combinations':key==='dojo'?'New to the Dojo':key==='belts'?'Belts and Kata':key==='etiquette'?'Dojo Etiquette':key==='equipment'?'Equipment':key==='practice'?'Practise at home':'Goju Flow')+(key==='home'?'':' | Goju Flow');
}
$('technique-tabs').addEventListener('click',event=>{const link=event.target.closest('a');if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();if(location.hash!==link.getAttribute('href'))history.pushState(null,'',link.getAttribute('href'));route();$('technique-tabs').querySelector('[aria-current="page"]')?.focus({preventScroll:true});});document.querySelector("#home .tile-live[href='#syllabus']")?.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();if(location.hash!=='#syllabus')history.pushState(null,'','#syllabus');route();});window.addEventListener('load',()=>{if(location.hash==='#syllabus'||location.hash==='#drills')window.scrollTo(0,0);},{once:true});const backToTop=$('back-to-top');
function updateBackToTop(){const visible=location.hash==='#syllabus'&&$('search-form').getBoundingClientRect().bottom<=0;backToTop.hidden=!visible;}
backToTop.addEventListener('click',()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced)window.scrollTo(0,0);else window.scrollTo({top:0,behavior:'smooth'});$('main').focus({preventScroll:true});});
window.addEventListener('scroll',updateBackToTop,{passive:true});
const originalRoute=route;route=function(){originalRoute();updateBackToTop();};
startRecallRound('core');window.addEventListener('hashchange',route);route();
