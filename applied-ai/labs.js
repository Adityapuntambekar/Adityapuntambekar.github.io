/* Portfolio project walkthroughs. The dialog keeps its focus and scroll context
   independent of the project's position in the portfolio. */
(() => {
  const base = 'https://github.com/Adityapuntambekar/';
  const projects = {
    finrag: ['FinRAG', 'Follow the evidence', 'FinRAG'],
    helix: ['HELIX', 'Replay an intersection', 'helix-v2x-simulator'],
    avrlm: ['AVRLM', 'Inspect a point cloud', 'avrlm_dekstop_app'],
    fedrare: ['FedRare', 'Compare two training runs', 'fedrare-privacy-preserving-fl']
  };
  const filing = 'https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/R26.htm';
  let dialog, body, interval;
  const stopReplay = () => {clearInterval(interval); interval = null};
  function init() {
    if (dialog) return;
    const css = document.createElement('style');
    css.textContent = `
      .project-lab{width:min(840px,94vw);max-width:94vw;max-height:88dvh;overflow:auto;padding:0;border:1px solid #365555;background:#0c191c;color:#e9f4ed;border-radius:18px;box-shadow:0 35px 110px #0009;font:16px/1.55 system-ui,sans-serif;color-scheme:dark}
      .project-lab::backdrop{background:#031010cf;backdrop-filter:blur(6px)}
      .project-lab *{box-sizing:border-box}.project-lab form{margin:0}
      .project-lab header,.project-lab footer{position:static;display:flex;align-items:center;justify-content:space-between;gap:15px;padding:16px 24px;background:#102124;border:0;border-bottom:1px solid #324548;min-height:0}
      .project-lab footer{border-top:1px solid #324548;border-bottom:0}.project-lab a{color:#9beacb;text-decoration:underline;text-underline-offset:4px}
      .project-lab button,.project-lab select{font:inherit;cursor:pointer;border:1px solid #45635f;color:#e1ebe6;background:#182b2c;padding:8px 14px;border-radius:8px}.project-lab button[aria-pressed=true]{background:#c4f1c5;border-color:#c4f1c5;color:#09221b}
      .project-lab main{display:block;padding:clamp(16px,4vw,36px);max-width:none;width:auto}.project-lab h2{font:600 clamp(28px,5vw,46px)/1.07 system-ui,sans-serif;letter-spacing:-.05em;margin:0 0 16px;color:#f4f5df}
      .project-lab p{color:#bececa;max-width:68ch;margin:12px 0 20px}.project-lab h3{font:600 20px/1.25 system-ui,sans-serif;color:#f4f5df;margin:24px 0 10px}
      .project-lab b,.project-lab strong{color:#f4f5df}.project-lab small{color:#a9c1bb;font-size:13px}
      .lab-tabs,.lab-metrics{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.lab-metrics>div{flex:1;min-width:120px;border:1px solid #35514d;border-radius:10px;padding:14px}.lab-metrics strong{display:block;font-size:24px}
      .lab-result{background:#112525;border-left:3px solid #a3e4bd;padding:15px 20px;border-radius:4px}.lab-result ol{margin:0;padding-left:24px}.lab-result li{padding:5px}
      .project-lab canvas{display:block;width:100%;height:auto;border-radius:10px;background:#0a1b20}
      .project-lab input[type=range]{width:100%;accent-color:#a2e7b8;margin:10px 0;height:28px}
      .project-lab label{display:block;color:#cbe5dc;margin-top:14px}.project-lab select{display:block;width:100%;margin:8px 0}
      .project-lab :focus-visible{outline:3px solid #ecc979;outline-offset:2px}
    `;
    document.head.append(css);
    dialog=document.createElement('dialog');dialog.className='project-lab';dialog.setAttribute('aria-labelledby','project-lab-title');
    dialog.innerHTML='<header><strong class="lab-name"></strong><form method="dialog"><button aria-label="Close project walkthrough">Close</button></form></header><main><h2 id="project-lab-title"></h2><div class="lab-body"></div></main><footer><small>Project notebook</small><a class="lab-repo" target="_blank" rel="noopener">View repository</a></footer>';
    document.body.append(dialog);
    body=dialog.querySelector('.lab-body');
    dialog.addEventListener('close',stopReplay);
    dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dialog.close()}});
  }
  function tabs(labels, select) {
    const group=document.createElement('div');group.className='lab-tabs';
    const buttons=labels.map((label,i)=>{
      const button=document.createElement('button');button.textContent=label;
      button.onclick=()=>{buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));select(i)};
      button.setAttribute('aria-pressed',i===0);group.append(button);return button;
    });
    return group;
  }
  function finrag() {
    const categories=['Services','iPhone','Mac'];
    const figures=['96.169','201.183','29.984'];
    body.innerHTML='<p>Explore how hybrid retrieval and a cross-encoder can find the right row in Apple’s annual report. Rankings in this walkthrough are illustrative. Figures come from the FY2024 filing.</p><label>Question<select></select></label><div class="lab-controls"></div><div class="lab-result" aria-live="polite"></div>';
    const picker=body.querySelector('select'),result=body.querySelector('.lab-result');
    categories.forEach((name,i)=>picker.add(new Option('What were Apple’s FY2024 '+name+' net sales?',i)));
    let stage=0;
    function show(){
      const i=Number(picker.value),other=(i+1)%3;
      const label=k=>categories[k]+' net sales · $'+figures[k]+' billion';
      const candidates=['Total net sales · $391.035 billion',label(other),label(i)];
      const stages=[
        '<b>Initial retrieval</b><ol>'+candidates.map(c=>'<li>'+c+'</li>').join('')+'</ol>',
        '<b>Reranked passages</b><ol>'+[2,0,1].map(k=>'<li>'+candidates[k]+' <small>Previously #'+(k+1)+'</small></li>').join('')+'</ol>',
        '<b>Check the evidence</b><p>The row is labeled '+categories[i]+', the column is FY2024, and the table uses millions of US dollars. All three match the question.</p>',
        '<b>Apple reported $'+figures[i]+' billion in '+categories[i]+' net sales in FY2024.</b><p>Read the corresponding row in the first fiscal-year column of Apple’s revenue table.</p><a target="_blank" rel="noopener" href="'+filing+'">Open the SEC filing table</a>'
      ];result.innerHTML=stages[stage];
    }
    body.querySelector('.lab-controls').append(tabs(['Retrieve','Rerank','Check evidence','Cite'],i=>{stage=i;show()}));picker.onchange=show;show();
  }
  function helix(){
    body.innerHTML='<p>Scrub through a simulated emergency route. The map and event log share one clock. Timing and geography are illustrative.</p><canvas width="800" height="275" aria-label="Schematic of an ambulance approaching and passing an intersection"></canvas><label>Replay time <output></output><input aria-label="Replay time" type="range" min="0" max="24" value="0"></label><button class="lab-play">Play replay</button><h3>Event log</h3><div class="lab-result"></div>';
    const slider=body.querySelector('input'), play=body.querySelector('.lab-play'),ctx=body.querySelector('canvas').getContext('2d');
    const events=[[0,'Approach','Vehicle position updates arrive at the simulator.'],[7,'Geofence entered','The vehicle crosses the request boundary.'],[8,'Priority requested','The simulated vehicle sends a signal request.'],[11,'Request granted','The mock roadside unit grants priority.'],[16,'Crossing','The vehicle passes the intersection.'],[24,'Route clear','The replay ends and normal signaling resumes.']];
    function draw(){
      const t=+slider.value,x=60+t*20;
      const active=events.filter(e=>e[0]<=t);
      body.querySelector('output').textContent=t+' s';
      body.querySelector('.lab-result').innerHTML=active.slice(-3).map(([time,label,desc])=>'<div><small>'+time+' s</small> · <b>'+label+'</b> — '+desc+'</div>').join('');
      ctx.fillStyle='#112427';ctx.fillRect(0,0,800,275);
      for(let row=0;row<5;row++)for(let col=0;col<12;col++){
        ctx.fillStyle=(row+col)%3?'#1a3536':'#264341';ctx.fillRect(col*72+4,row*64+4,58,50);
      }
      ctx.fillStyle='#18292d';ctx.fillRect(0,110,800,58);ctx.fillRect(349,0,62,275);
      ctx.strokeStyle='#83908b';ctx.setLineDash([10,12]);ctx.beginPath();ctx.moveTo(0,139);ctx.lineTo(800,139);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='#72d6c1';ctx.fillStyle='#73dcc013';ctx.beginPath();ctx.arc(380,139,180,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=t>=11&&t<24?'#96e9bb':'#f1a271';ctx.beginPath();ctx.arc(344,101,8,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#e2f0df';ctx.fillRect(x-14,145,28,14);ctx.fillStyle='#e3684f';ctx.fillRect(x-2,146,4,12);ctx.fillRect(x-6,150,12,4);
      if(t===24){stopReplay();play.textContent='Replay again'}
    }
    slider.oninput=()=>{stopReplay();play.textContent='Play replay';draw()};
    play.onclick=()=>{if(interval){stopReplay();play.textContent='Resume';return}if(+slider.value===24)slider.value=0;play.textContent='Pause';draw();interval=setInterval(()=>{slider.value=+slider.value+1;draw()},500)};
    draw();
  }
  function avrlm(){
    body.innerHTML='<p>Turn this synthetic street scan to see how 3D coordinates project onto a flat display. Height coloring highlights the ground, vehicle and roadside structures.</p><canvas width="800" height="350" aria-label="Rotatable synthetic point cloud with a vehicle and roadside structures"></canvas><label>View angle <output></output><input type="range" min="-180" max="180" value="24" aria-label="Scan rotation"></label><div class="lab-controls"></div><small class="lab-count"></small>';
    const points=[];
    for(let x=-11;x<=11;x+=.28)for(let z=-7;z<=7;z+=.28)points.push([x,0,z]);
    function box(cx,cz,w,d,bottom,top){
      for(let y=bottom;y<=top;y+=.14){
        for(let x=-w;x<=w;x+=.16){points.push([cx+x,y,cz-d],[cx+x,y,cz+d])}
        for(let z=-d;z<=d;z+=.16){points.push([cx-w,y,cz+z],[cx+w,y,cz+z])}
      }
    }
    box(0,0,2.6,1.15,.3,1.2);box(-.3,0,1.4,.98,1.2,2.05);box(-6,4,1.3,1.2,0,3.8);box(6,5,1.6,1.4,0,5);
    const ctx=body.querySelector('canvas').getContext('2d'),slider=body.querySelector('input');let color=0;
    function draw(){const a=slider.value*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
      ctx.fillStyle='#0a1b20';ctx.fillRect(0,0,800,350);for(const [x,y,z] of points){const depth=x*sn+z*cs;ctx.fillStyle=color?(y>2?'#efc676':y>.1?'#a0f0c1':'#32706a'):(y?'#83d8c9':'#366d72');ctx.fillRect(400+(x*cs-z*sn)*23,214+depth*8-y*20,2,2)}body.querySelector('output').textContent=slider.value+'°'}
    body.querySelector('.lab-controls').append(tabs(['Raw points','Color by height'],i=>{color=i;draw()}));body.querySelector('.lab-count').textContent=points.length.toLocaleString()+' synthetic points · browser visualization';slider.oninput=draw;draw();
  }
  function fedrare(){
    const rows=window.fedRareBenchmark;
    body.innerHTML='<p>Four simulated hospitals train locally. Compare the same round from the repository’s encrypted and plaintext benchmark runs.</p><div class="lab-controls"></div><label>Training round <output></output><input type="range" min="1" max="12" value="12"></label><div class="lab-metrics"></div><div class="lab-result"></div><p><a href="'+base+'fedrare-privacy-preserving-fl/blob/HEAD/results/benchmark_results.csv" target="_blank" rel="noopener">Inspect the recorded benchmark</a></p>';
    const slider=body.querySelector('input');let mode=0;
    function draw(){
      const round=+slider.value,row=rows?.find(r=>r[1]===round&&r[0]===(mode?'plain_fedavg':'fhe'));
      body.querySelector('output').textContent=round+' / 12';
      body.querySelector('.lab-metrics').innerHTML=row?[[ (row[2]*100).toFixed(1)+'%','Accuracy'],[row[4].toFixed(3)+' s','Round time'],[(row[3]/1e6).toFixed(3)+' MB','Update traffic']].map(([v,k])=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>').join(''):'Benchmark data unavailable.';
      body.querySelector('.lab-result').textContent=mode?'The server receives plaintext model updates and computes a sample-weighted average. Patient records stay at each hospital.':'The server receives CKKS ciphertexts and combines them using sample counts. Hospitals decrypt the aggregate using their local key.';
    }
    body.querySelector('.lab-controls').append(tabs(['Encrypted','Plaintext'],i=>{mode=i;draw()}));slider.oninput=draw;draw();
  }
  window.openLab = name=>{
    const key=String(name).toLowerCase();if(!Object.hasOwn(projects,key))return;
    init();stopReplay();const [label,title,repo]=projects[key];
    dialog.querySelector('.lab-name').textContent=label;dialog.querySelector('h2').textContent=title;dialog.querySelector('.lab-repo').href=base+repo;
    ({finrag,helix,avrlm,fedrare})[key]();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
  };
})();
