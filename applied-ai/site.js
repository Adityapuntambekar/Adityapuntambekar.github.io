const byId = id => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
function safeUrl(value, local=false) {
  if (!value) return '';
  try {
    const u = new URL(value, location.href);
    return /^https?:$/.test(u.protocol) && (local || /^https?:\/\//i.test(value)) ? u.href : '';
  } catch { return ''; }
}
function link(label,url,cls) {
  const a=el('a',label,cls); a.href=url;return a;
}
const labs = {finrag:'FinRAG',helix:'HELIX',avrlm:'AVRLM',fedrare:'FedRare'};
function labButton(p) {
  const b=el('button',p.id==='helix'?'Replay intersection':p.id==='finrag'?'Explore retrieval':'Explore model','labbutton');
  b.onclick=()=>{byId('case').close(); window.openLab(labs[p.id]);};return b;
}
function showCase(p) {
  const body=byId('casebody');body.replaceChildren(el('span',p.category,'category'),el('h2',p.title),el('p',p.summary),el('p',p.details));
  const row=el('div',null,'actions');
  if (labs[p.id]) row.append(labButton(p));
  if(safeUrl(p.repo))row.append(link('Source code',p.repo));
  if(safeUrl(p.demo))row.append(link('Live demo',p.demo));
  body.append(row);byId('case').showModal();
}
function renderProject(p,featured) {
  const article=el('article',null,featured?'feature':'card');
  const copy=el('div',null,featured?'featurecopy':'cardcopy');
  copy.append(el('span',(featured?'Featured project · ':'')+(p.category || 'Project'),'category'),el('h3',p.title),el('p',p.summary));
  const row=el('div',null,'cardfoot'),more=el('button','Case study');
  more.onclick=()=>showCase(p);row.append(more);
  if(featured && labs[p.id]){const acts=el('div',null,'actions');acts.append(labButton(p),more);more.className='ghost';copy.append(acts);}
  else {if(safeUrl(p.repo))row.append(link('GitHub',p.repo));copy.append(row);}
  if(featured && p.id==='finrag'){
    const diagram=el('div',null,'diagram');
    for(const stage of ['SEC filing  /  document chunks','Hybrid search  /  reranking','Evidence check  /  cited answer'])diagram.append(el('b',stage));
    article.append(copy,diagram);
  }else{
    const src=safeUrl(p.image,true)||({helix:'helix.jpg',avrlm:'avrlm.jpg',fedrare:'fedrare.jpg',finrag:'cover.jpg'})[p.id];
    const art=src?el('img'):el('div',p.category || p.title,'customart');
    if(src){art.src=src;art.alt='';art.loading='lazy';art.style.maxWidth='100%'}
    if(featured)article.append(copy,art);else article.append(art,copy);
  }
  return article;
}
function render(data){
  const {profile:p}=data;
  byId('name').replaceChildren();
  const words=p.name.trim().split(/\s+/);byId('name').append(words.shift()+' ',el('br'),words.join(' '),el('span','.'));
  document.querySelector('.brand span').textContent=p.name;
  byId('role').textContent=p.role+' · '+p.location;byId('bio').textContent=p.bio;byId('credit').textContent=p.name+' · '+p.location;
  for(const id of ['resume','github','linkedin']){const url=id==='resume' && /^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/.test(p[id]) ? p[id] : safeUrl(p[id],id==='resume');if(url){byId(id).href=url;if(id==='resume' && url.startsWith('data:'))byId(id).download='Resume.pdf';}else byId(id).hidden=true}
  byId('contact').href='mailto:'+p.email;
  const projects=data.projects.filter(p=>!p.archived);
  const feature=projects.find(p=>p.featured);
  if(feature)byId('projects').append(renderProject(feature,true));
  projects.filter(p=>p!==feature).forEach(p=>byId('projects').append(renderProject(p,false)));
  byId('count').textContent=projects.length+' projects';
  data.research.forEach(n=>{const box=el('article');box.append(el('h3',n.title),el('p',n.summary));if(safeUrl(n.url))box.append(link('Related work',n.url));byId('notes').append(box)});
}
document.querySelector('#case .close').onclick=()=>byId('case').close();
document.querySelectorAll('.switch button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.switch button').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
  byId('scene-label').textContent={Perception:'LiDAR intersection',Retrieval:'Document retrieval',Privacy:'Federated learning'}[b.textContent];
  document.querySelector('.viewer').style.backgroundImage='none';window.setScene(b.textContent);
});
const previewContent=new URLSearchParams(location.search).get('editorPreview')==='1' ? sessionStorage.getItem('portfolio.preview') : null;
if(previewContent)render(JSON.parse(previewContent));else fetch('content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(render).catch(()=>byId('bio').textContent='Portfolio content could not load. Refresh the page to retry.');

