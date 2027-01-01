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
s=s[:a]+read('controls.html')+s[b:]
sub('</main>',extra+'</main>')
sub('class="note">Last 1.5 s','class="note" id="stageNote">Last 1.5 s')
sub('<span>Illustrative anatomy · Branch patterns vary between people.</span>','<span id="footerText">Teaching prototype · Illustrative results, schematic devices and compressed time. No patient-specific predictions.</span>')
between('<label class="menu"><select id="layer"','<button id="labels"', '<select id="layer" hidden><option value="all">Both trees</option></select><button class="menu" id="locate">Locate</button>\n')
sub('<h2>Model guide</h2>', '''<h2>Stenting the coronary arteries</h2>
<p>Percutaneous coronary intervention (PCI) can widen a narrowed artery. The balloon expands a mesh tube called a stent. The stent stays behind to help hold the artery open.</p>
<p>Choose a target and initial diameter loss. Use the four stages to compare the same site. The coloured ring marks it on the moving model. Locate restores its view. Choosing another target or initial narrowing starts a new comparison.</p>
<p>At the narrowest point, a circular channel with 10% of its normal diameter has 1% of its normal area. The area is a geometric illustration. Blood flow also depends on pressure and resistance downstream. The delivery stage omits the device's effect on flow.</p>
<p>The inflation view holds the heartbeat and ECG. Forward markers stop in the treated segment and its branches. After balloon removal the example uses the residual narrowing you selected. Returning to an earlier stage reloads the baseline narrowing. The ECG response is illustrative and cannot establish the success of PCI.</p>
<p>This simplified example assumes a crossable narrowing and an uncomplicated result. It omits access, device sizing, side-branch compromise, clot, tissue injury, poor microvascular reperfusion and late complications. It is for learning the mechanism, not for planning treatment.</p>''')
between('<p>Choose a narrowing and watch all 12 leads.', '<p>Diameters, lengths', '')
sub('return { S, rec, beat, advance, ecg, stFor,','''// Settle the comparative starting state or update capacity at fixed time.
  return { refreshSupply(settle){ updateSupply(settle?1e3:0); }, S, rec, beat, advance, ecg, stFor,''')
sub('const factor=blocked.has(v.seg)?S.sten>=100?0:supply:1;', 'const factor=blocked.has(v.seg)?(S.pci===2 || S.withdrawing || S.sten>=100 ? 0:supply):1;')
between('  function markLesion(){','  function callouts(){',read('marker.js'))
between('function lesion(){','function play(on){', read('cutaway.js')+read('stages.js'))
sub('  state.paused=!on;', '  state.paused=!on;\n  on=on&&S.pci!==2;')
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
sub('const phase=["Contraction"', 'const phase=S.pci===2?"Held":["Contraction"')
sub('if(e.target===ecg) ecgVisible=e.isIntersecting; else visible=e.isIntersecting;', 'if(e.target===ecg) ecgVisible=e.isIntersecting; else if(e.target===$("cut")) cutVisible=e.isIntersecting; else visible=e.isIntersecting;')
sub('observer.observe(m.node);observer.observe(ecg);','observer.observe(m.node);observer.observe(ecg);observer.observe($("cut"));')
sub('(visible||ecgVisible&&!ecg.hidden)', '(visible||cutVisible||ecgVisible&&!ecg.hidden)')
sub('const dt=state.paused?0:real*state.speed;', 'const dt=state.paused||S.pci===2||S.withdrawing?0:real*state.speed;')
sub('    if(m.frame(dt,real,redraw,visible)) drawPanels();','''    if(dt)recordST();
    const paint=m.frame(dt,real,redraw,visible);
    if(paint) drawPanels();
    if(started||(cutVisible&&paint))updateSection(now);''')
sub('window.__corLab={state,sim,drawECG,hold(on)', 'window.__corLab={state,sim,caseState,stHistory,drawECG,hold(on)')
sub('>Save image</button>', '>Save artery view</button>')
sub('link.download="coronary-arteries.png"', 'link.download="pci-"+S.occl+"-"+S.pci+".png"')
(src.parent/'coronary-pci.html').write_text(s)
