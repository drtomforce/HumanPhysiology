"""Generate this independent study from the existing offline coronary viewer."""
from pathlib import Path
src = Path(__file__).resolve().parent
def read(name):
    return (src/name).read_text()
# Bundle the repository's existing lab viewer for offline use.
import re
def inline_css(match):
    css = re.sub('@import [^;]*;', '', read('../' + match[1]))
    return '<style>' + css + '</style>'
def inline_js(match):
    code = read('../' + match[1]).replace('location.replace("index.html")', 'location.replace(location.href.split("?")[0])')
    return '<script>' + code + '</script>'
s = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, read('../index.html'))
s = re.sub(r'<script src="([^"]+)"></script>', inline_js, s)
s = s.replace('href="../index.html"', 'href="https://drtomforce.github.io/HumanPhysiology/lab/index.html"')

def sub(a,b):
    global s
    if s.count(a)!=1: raise ValueError(f'Check original viewer. Expected one occurrence of {a}')
    s=s.replace(a,b)
def between(a,b,out):
    global s
    i=s.index(a)
    j=s.index(b,i)
    s=s[:i]+out+s[j:]
sub('</head>', '<style>'+read('style.css')+'</style></head>')
sub('<title>Coronary arteries · Hands-on', '<title>Coronary stenting · PCI simulator')
sub('<h1>Coronary arteries</h1>', '<h1>Coronary stenting</h1>')
sub('<section class="panel" aria-label="Simulator controls">','<details id="extra"><summary>Anatomy, rhythm and activity</summary><div class="panel"><div>')
sub('<h2 data-icon="sliders">Explore the arteries</h2>','')
sub('<label class="field" for="dom">','</div><div><label class="field" for="dom">')
sub('<details id="variants">','</div><details id="variants">')
between('<label class="field" for="stenWhere">','<section id="analysis"', '</div></details>\n')
a=s.index('<details id="extra"')
b=s.index('<section id="analysis"')
extra=s[a:b]
s=s[:a]+read('controls.html')+read('response.html')+s[b:]
sub('</main>',extra+'</main>')
sub('class="note">Last 1.5 s','class="note" id="stageNote">Last 1.5 s')
sub('<span>Illustrative anatomy · Branch patterns vary between people.</span>','<span id="footerText">Teaching prototype · Illustrative results, schematic devices and compressed time. No patient-specific predictions.</span>')
between('<label class="menu"><select id="layer"','<button id="labels"', '<select id="layer" hidden><option value="all">Both trees</option></select><button class="menu" id="locate" aria-pressed="false">Close-up</button>\n')
sub('<h2>Model guide</h2>', '''<h2>Stenting the coronary arteries</h2>
<p>Percutaneous coronary intervention (PCI) can widen a narrowed artery. The balloon expands a mesh tube called a stent. The stent stays behind to help hold the artery open.</p>
<p>The ECG is shown by default. Reveal stenting card opens the cutaway, target settings and placement hints. Show ECG hides them again. After deflation use the down arrow or Withdraw catheter to leave the artery and return to the wrist. The stent stays in place. Reset starts a fresh case.</p>
<p>Choose a target and initial diameter loss. Use the four stages to compare the same site. The gold section marks the lesion. Close-up centres the moving segment. The stent is shown through the vessel wall. Turn the model if a nearer vessel hides part of it. Choosing another target or initial narrowing starts a new comparison.</p>
<p>Set the lesion before delivery. In Delivery, use ↑ and ↓ to advance or withdraw the stent. Left and right also move it along the guidewire. Align the two white markers with the gold boundaries to unlock inflation. Position and span are percentages of the selected segment’s resting length. The white ticks mark branch openings. Choose a branch to see how its position affects forward supply during inflation. Mint highlights the tracked branch. When it falls within the cutaway, its opening is shown at the top for visibility. A branch crossed by the stent stays open in this example. Changing position or span resets the comparison at the displayed stage.</p>
<p>At the narrowest point, a circular channel with 10% of its normal diameter has 1% of its normal area. The area is a geometric illustration. Blood flow also depends on pressure and resistance downstream. The delivery stage omits the device's effect on flow.</p>
<p>Inflation runs on the heart clock. Demo hold sets the simulated time at full inflation. Pause stops the countdown and ECG together. Play resumes both. Deflate now ends the hold early. Forward markers stop from the balloon onward when the balloon fills the lumen. Branches arising before it keep their supply. After balloon removal the example uses the residual narrowing you selected. Returning to an earlier stage reloads the baseline narrowing. The ECG response is illustrative and cannot establish the success of PCI.</p>
<p>The response chart shows 24 simulated seconds. Forward supply is the fraction of estimated demand that blood through the lesion can meet. A separate small collateral allowance contributes to tissue supply. The pressure ratio estimates the contribution from forward flow alone at full dilation. ST shift uses the heart model’s reversible ischaemia response. The illustrative timing is compressed and does not specify a clinical inflation duration.</p>
<p>Choose Angiography to see the catheter and delivery markers in projection. Use a puff or a cine run to reveal the vessels. Compare the last saved image with the new stage before spending more contrast. During inflation the simulation disables injection. Case log records each injection. The model assumes a seated catheter for independent stent practice.</p>
<p>This simplified example assumes a crossable narrowing and an uncomplicated result. The separate Catheter lab covers access. This demonstration omits device sizing, side-branch compromise, clot, tissue injury, poor microvascular reperfusion and late complications. It is for learning the mechanism, not for planning treatment.</p>''')
between('<p>Choose a narrowing and watch all 12 leads.', '<p>Diameters, lengths', '')
# Restrict the balloon to supply calculations. It cannot turn a temporary
# obstruction into a permanent lesion or activate the infarction template.
sub('const b = beat, sten = S.occl ? S.sten : 0;', """const b=beat, plaque=S.occl?S.sten:0;
    const sten=plaque+(100-plaque)*(S.balloon||0);""")
between('    sd.supply = Math.max(.12, q * dia);','  function affected(){',"""    sd.forward=q*dia;
    sd.collateral=Math.max(0,.12-sd.forward);
    sd.supply=sd.forward+sd.collateral;
    sd.ffr=clamp(q*R_MIN/Math.max(.001,pn));
    sd.forwardRatio=clamp(sd.forward/Math.max(.1,sd.demand));
    sd.ratio=sd.supply/Math.max(.1,sd.demand);
    const target=sten>0?clamp((1-sd.ratio)/.45):0;
    iL+=(target-iL)*(1-Math.exp(-dt/2.5));
    sd.level=iL;
  }
""")
sub('const m = transmural() ? 0 : Math.min(1, sd.ratio)', 'const m = sd.forwardRatio')
sub('const supply=Math.min(1,H.supply().ratio);','const supply=H.supply().forwardRatio;')
sub('return { S, rec, beat, advance, ecg, stFor,','''// Settle the comparative starting state or update capacity at fixed time.
  return { refreshSupply(settle){ updateSupply(settle?1e3:0); }, S, rec, beat, advance, ecg, stFor,''')
sub('<div id="motion" class="row">',read('placement.html')+'<div id="motion" class="row">')
sub('new Set(downstream(S.occl, S.dom))','S.territories || new Set(downstream(S.occl, S.dom))')
between('      if(i) v.length+=', '    for(let i=0;i<n;i++) v.radius', '    }\n    lengths(v,line);\n')
sub('    blocked=new Set(S.occl && S.sten?sim.downstream(S.occl,S.dom):[]);','    mapSite();')
sub('const factor=blocked.has(v.seg)?S.sten>=100?0:supply:1;', """const factor=v.affected?supply:1;
      if(v.zone==="target"){
        v.inlet=Math.max(0,S.Pa-vent*S.el*S.Plv)/95;
        v.inletOffset=((v.inletOffset||0)+v.inlet*.85*dt)%.23;
      }""")
sub('  function dots(v,id){', """  function dots(v,id){
    if(v.zone==="target"){
      stream(v,id,v.inlet,v.inletOffset,0,S.site.lo);
      stream(v,id,v.flow,v.offset,S.site.lo,v.length);
    }else stream(v,id,v.flow,v.offset,0,v.length);
  }
  function stream(v,id,flow,offset,from,to){""")
sub('if(!cam.flow||v.flow<=0||v.length<.28)', 'if(!cam.flow||!flow||v.length<.28)')
sub('for(let s=v.offset;s<v.length;s+=.23){', 'for(let s=offset;s<to;s+=.23){ if(s<from)continue;')
between('  function markLesion(){','  function callouts(){',read('marker.js'))
sub('markLesion();callouts();','callouts();')
sub('    centre.r=1.48/cam.zoom;\n    F=begin', '    for(const v of vessels)pose(v,sq,kick);\n    centreView();\n    F=begin')
sub('    xform(p,v.cp,v.sp,v.n,true);','')
sub('      pose(v,sq,kick);','      xform(v.hp,v.cp,v.sp,v.n,true);')
sub('const focus=v.id===selected||v.id===hover;', 'const focus=v.id===selected||v.id===hover||v.id===S.watch;')
sub('active=selected===v.id;', 'active=selected===v.id||v.id===S.watch;')
sub('const k=Math.round((v.n-1)*v.at),x=', 'const k=v.id===S.watch&&cam.detail?Math.min(samples,v.n-1):Math.round((v.n-1)*v.at),x=')
sub('else if(e.key==="Home")view("front");', 'else if(e.key==="Home")document.querySelector("#home").click();')
sub('    const data=buffer.data;',"""    const data=buffer.data;
    const treated=v.zone==="target" && (S.pci===1||v.distance[k+1]>=S.site.lo && v.distance[k]<=S.site.hi);
    const norm=treated?Math.sqrt(inv):0;
    // Use the bisecting plane at each bend for the axial mesh coordinate.
    let skew0=0,skew1=0;
    if(treated){
      if(k){
        const ax=v.sp[a]-v.sp[a-2], ay=v.sp[a+1]-v.sp[a-1];
        skew0=(dx*ay-dy*ax)/(Math.hypot(ax,ay)/norm+dx*ax+dy*ay||1);
      }
      if(k<v.n-2){
        const bx=v.sp[a+4]-v.sp[a+2],by=v.sp[a+5]-v.sp[a+3];
        skew1=(dx*by-dy*bx)/(Math.hypot(bx,by)/norm+dx*bx+dy*by||1);
      }
    }""")
sub('data[p+3]=255*alpha;',"""data[p+3]=255*alpha;
      if(treated){
        const lateral=(dx*sy-dy*sx)*norm;
        const u=(px*dx+py*dy)*inv;
        const a0=u+lateral*norm*skew0,a1=1-u-lateral*norm*skew1;
        const fraction=a0+a1>.3?clamp(a0/(a0+a1),0,1):t;
        const along=v.distance[k]+fraction*(v.distance[k+1]-v.distance[k]);
        implant(data,p,along,lateral/rr,rr,nz);
      }""")
between('function lesion(){','function play(on){', read('cutaway.js')+read('placement.js')+read('stages.js')+read('timing.js')+read('response.js'))
sub('  state.paused=!on;', '  state.paused=!on;\n  $("trendPlay").textContent=on?"Pause":"Play";')
sub('    plot.strokeStyle="#324152";plot.lineWidth=1;plot.strokeRect(x,y,cw,rh);',"""    if(name===$("leadPick").value){
      plot.fillStyle="#30271f";plot.fillRect(x,y,cw,rh);
    }
    plot.strokeStyle="#324152";plot.lineWidth=1;plot.strokeRect(x,y,cw,rh);""")
sub('  branches();redraw=true;', '  branches();if(S.occl)reposition();redraw=true;')
sub('$("home").onclick=()=>m.view("front");','$("home").onclick=()=>{detailView(false);m.view("front");};')
between('$("stenIn").oninput=lesion;', '$("rhythm").onchange=', '')
between('$("layer").onchange=e=>{', '$("home").onclick', '')
between('if(Object.hasOwn(sim.OCCL_LABEL,query.get("occl"))){','let w,h;', '''if(Object.hasOwn(sim.OCCL_LABEL,query.get("occl")))$("stenWhere").value=query.get("occl");
anatomy();showStage(0,true);spin(false);play(!state.paused);
for(let i=0;i<120;i++){H.advance(.025);recordST();}
m.step(0);
let cutVisible=true;
''')
sub('    sim.trace(plot,x+4,cw-8,now-1.5,now,t=>base-H.ecg(name,t,st)*rh/3.5,','''    let j=0;
    sim.trace(plot,x+4,cw-8,now-1.5,now,t=>{
      while(j+1<stHistory.length&&stHistory[j+1].time<=t)j++;
      return base-H.ecg(name,t,stHistory[j]?.values[name]??st)*rh/3.5;
    },''')
sub('let cutVisible=true;', 'let cutVisible=true,trendVisible=true;')
sub('if(e.target===ecg) ecgVisible=e.isIntersecting; else visible=e.isIntersecting;', 'if(e.target===ecg) ecgVisible=e.isIntersecting; else if(e.target===$("cut")) cutVisible=e.isIntersecting; else if(e.target===chart)trendVisible=e.isIntersecting; else visible=e.isIntersecting;')
sub('observer.observe(m.node);observer.observe(ecg);','observer.observe(m.node);observer.observe(ecg);observer.observe($("cut"));observer.observe(chart);')
sub('(visible||ecgVisible&&!ecg.hidden)', '(visible||cutVisible||trendVisible||ecgVisible&&!ecg.hidden)')
sub('    H.advance(dt);', '    advanceCase(dt);')
sub('function drawPanels(){', """function drawPanels(){
  updateTimer();cath.procedure();
  if(trendVisible||redraw)drawTrend();
  if(cutVisible||redraw)updateSection();""")
sub('window.__corLab={state,sim,drawECG,hold(on)', 'window.__corLab={state,sim,caseState,stHistory,trend,advanceCase,drawECG,hold(on)')
sub('>Save image</button>', '>Save artery view</button>')
sub('link.download="coronary-arteries.png"', 'link.download="pci-"+S.occl+"-"+S.pci+".png"')
# The access exercise shares the heart, ECG, lesion and posed RCA geometry.
sub('</head>', '<style>'+read('cath.css')+'</style></head>')
sub('<h1>Coronary stenting</h1>', '''<h1>PCI</h1>
<nav id="cathModes" aria-label="PCI exercises">
<button id="openCath" aria-pressed="false" title="Start a right coronary case">Catheter lab</button>
<button id="openPCI" aria-pressed="true">Stenting</button>
</nav>''')
sub('<main class="wrap">','<main class="wrap">\n'+read('exposure.html')+read('cath.html'))
sub('<h2>Stenting the coronary arteries</h2>', '''<div id="cathHelp">
<h2>Finding the right coronary artery</h2>
<p>This exercise starts with a sheath already at the right wrist and an example narrowing in the proximal right coronary artery (RCA). The wire follows a fixed path through the arm into the ascending aorta. Bring the catheter along the wire, then release its curve.</p>
<p>The ostium is the opening into the artery. Drag vertically to move the catheter and horizontally to turn it, or use ↑ to advance, ↓ to withdraw and ← or → to rotate at the root. AP is a frontal projection. LAO and RAO are left and right anterior oblique views of the same geometry. A tip can overlap the opening in one projection and still miss it.</p>
<p>Roadmap adds an outline and guidance. Puff gives a short, limited view. Cine shows a longer run. Each injection counts even if it stays in the root. Last image recalls the saved projection at no additional exposure. Simulated wall contact or deep seating flattens the pressure trace and locks contrast. The ECG and pressure run on one clock. Pause shows a still contrast image.</p>
<p>Catheter lab restarts RCA navigation with the current contrast total. Reset clears the case. Stenting opens the separate stent exercise directly. The access wire is removed before engagement. The later coronary wire is a different device.</p>
<p>Illustrative teaching model only. The path, catheter curve, pressure effects and contrast are schematic. This model cannot establish safe technique, position or injection in a patient.</p>
</div><h2>Stenting the coronary arteries</h2>''')
pose_start=s.index('    const sq=clamp((126-S.Vlv)/79')
pose_end=s.index('    centreView();',pose_start)
pose_tree=s[pose_start:pose_end]
sub(pose_tree,'    poseTree();\n')
sub('  return {node,cam,vessels,step,draw,frame,',
    '  function poseTree(){\n'+pose_tree+'  }\n  return {node,cam,vessels,step,draw,frame,toChest,poseTree,')
sub('let last=0,held=false;',read('exposure.js')+read('cath.js')+'\nlet last=0,held=false;')
sub('if(e.target===ecg) ecgVisible=e.isIntersecting;', 'if(e.target===$("cathPanel"))panelVisible=e.isIntersecting; else if(e.target===$("fluoro"))filmVisible=e.isIntersecting; else if(e.target===ecg) ecgVisible=e.isIntersecting;')
sub('observer.observe(m.node);','let filmVisible=true,panelVisible=true;observer.observe($("cathPanel"));observer.observe($("fluoro"));observer.observe(m.node);')
sub('(visible||cutVisible||trendVisible||ecgVisible&&!ecg.hidden)', '(visible||cutVisible||trendVisible||filmVisible||panelVisible||ecgVisible&&!ecg.hidden)')
sub('    if(m.frame(dt,real,redraw,visible)) drawPanels();','''    if(cath.imaging)cath.frame(dt,real);
    else if(m.frame(dt,real,redraw,visible)) drawPanels();''')
sub('const cw=w/4,rh=h/3,now=S.t;',"""const compact=ecg.parentElement===$("monitorDock");
  const cols=compact?2:4,rows=12/cols,cw=w/cols,rh=h/rows,now=S.t;""")
sub('for(let r=0;r<3;r++) for(let c=0;c<4;c++){','for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){')
sub('const name=sim.GRID12[r][c],','const name=compact?sim.GRID12[r%3][Math.floor(r/3)*2+c]:sim.GRID12[r][c],')
sub('m.draw();drawPanels();requestAnimationFrame(frame);','''cath.panel(false);m.draw();drawPanels();
if(query.get("mode")==="catheter"||location.pathname.endsWith("/catheter-lab.html"))cath.mode(true);
requestAnimationFrame(frame);''')
sub('$("reset").onclick=()=>location.replace(location.href.split("?")[0]);','''$("reset").onclick=()=>{
  exposure.reset();
  if(cath.active||cath.exiting)cath.mode(true);
  else location.replace(location.href.split("?")[0]);
};''')
(src.parent/'coronary-pci.html').write_text(s)
