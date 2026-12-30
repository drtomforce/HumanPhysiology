import assert from "node:assert/strict";
import {join} from "node:path";

export async function checkCognition(browser,base,dir){
  for(const width of [1240,390]){
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    page.setDefaultTimeout(4000);
    const click=selector=>page.click(selector);
    // On a phone the activity stands above the brain, with something to do in the first screen.
    async function visit(id){
      await page.selectOption("#experimentMenu",id);
      await page.waitForSelector('#related a[aria-current][href="#'+id+'"]',{state:"attached"});
      const [act,brain,task]=await page.evaluate(()=>["#task","canvas","#task button,#task input,#task select"].map(s=>document.querySelector(s).getBoundingClientRect().top+scrollY));
      assert.equal(act<brain,width===390,id);
      if(width===390){
        assert(task<700,id+": first control at "+task);
        // The brain stays in sight at the foot of the screen, and leaves room.
        const pinned=await page.evaluate(()=>{scrollTo(0,0);const r=document.querySelector("canvas").parentElement.getBoundingClientRect();return [r.bottom<=innerHeight+1,r.height]});
        assert(pinned[0]&&pinned[1]<260,id+": figure "+pinned);
      }
    }
    const text=selector=>page.textContent(selector);
    async function snapshot(id){
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await page.waitForFunction(()=>{
        const canvas=document.querySelector("canvas");
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        return pixels.some(x=>x>0);
      });
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.screenshot({path:join(dir,"cognition-"+id+"-"+width+".png"),fullPage:true});
    }
    await page.goto(base+"/brain/cognition.html#hemispheres");
    assert.equal(await text("#play"),"Play signals");
    // One menu holds the views. It names a view until the brain is turned.
    const view=()=>page.locator("#view").inputValue();
    const picture=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(document.querySelector("canvas").toDataURL())))));
    if(width===390) await click("#see");
    await page.locator("canvas").scrollIntoViewIfNeeded();
    const start=await picture();
    await page.selectOption("#view","0,0");
    assert.equal(await view(),"0,0");
    assert.notEqual(await picture(),start);
    await page.press("canvas","ArrowLeft");
    assert.equal(await view(),"");
    await page.selectOption("#view","home");
    assert.equal(await picture(),start);
    if(width===390) await click("#see");
    await click("#guessRight");
    assert.match(await text("#result"),/^Correct/);
    assert.match(await text("#route"),/^1Eyes and optic nerves2Optic chiasm3Right.*4Corpus.*5Left/);
    await snapshot("field");
    await click("#east");
    await click("#guessLeft");
    assert.match(await text("#route"),/^1Eyes and optic nerves2Optic chiasm3Left.*4Corpus.*5Right/);
    await visit("emotion");
    await click("#review");
    assert.match(await text("#route"),/Prefrontal/);
    await snapshot("appraisal");
    await click("#reset");
    assert.match(await text("#route"),/Hypothalamus/);
    await visit("reward");
    for(const [prize,next] of [[4,4],[10,7],[10,8.5],[0,4.3]]){
      await click('[data-prize="'+prize+'"]');
      assert.equal(await text("#value"),String(next));
    }
    assert.match(await text("#history"),/0 → \+6 → \+3 → -8.5/);
    await snapshot("reward");
    await click("#reset");
    assert.equal(await text("#history"),"");
    await visit("memory");
    await page.selectOption("#length","5");
    const cells=page.locator(".tiles button"), pattern=await cells.allTextContents();
    await click("#hide");
    assert.equal((await cells.allTextContents()).join(""),"");
    for(let i=1;i<=5;i++) await cells.nth(pattern.indexOf(String(i))).click();
    assert.match(await text("#result"),/5 of 5/);
    await click("summary");
    await click("#replay");
    assert.match(await text("#route"),/^1Hippocampus.*2Visual/);
    await snapshot("memory");
    await click("#again");
    assert.equal(await page.locator(".filled").count(),5);
    // Every place in every route says what it does, from its name.
    const untold=await page.evaluate(()=>Object.entries(ABOUT).filter(([,text])=>!text||text.length>90).map(([k])=>k));
    assert.deepEqual(untold,[]);
    await visit("emotion");
    await page.locator("#route button").nth(2).click();
    assert.match(await text("#about"),/^Central to emotion/);
    await click("#review");
    assert.equal(await text("#about"),"");
    await visit("senses");
    for(const [sense,stops] of [["sight",["chiasm","relay","visual"]],["hear",["stem","relay","auditory"]],["touch",["stem","relay","sensory"]]]){
      await click("#"+sense);
      if(sense==="hear"){
        await click('[data-stop="hip"]');
        assert.match(await text("#rule"),/Not the hippocampus/);
        assert.equal(await page.locator("#route button").count(),1);
      }
      for(const stop of stops) await click('[data-stop="'+stop+'"]');
      assert.match(await text("#rule"),sense==="hear"?/found 2 of 3/:/found 3 of 3/);
      assert.match(await text("#route"),/3Thalamus4/);
      await snapshot("senses-"+sense);
    }
    assert.match(await text("#result"),/Smell is the exception/);
    await visit("attention");
    await click("#pad");
    await click("#pad");
    assert.match(await text("#pad"),/Too soon/);
    assert.equal(await page.locator("#goes .hit").count(),0);
    for(let i=0;i<5;i++){
      await page.waitForTimeout(400);
      await click("#pad");
      await page.waitForSelector("#pad[data-state=go]");
      await page.waitForTimeout(120);
      if(i%2) await page.keyboard.press("Space");
      else await click("#pad");
      assert.equal(await page.locator("#goes .hit").count(),i+1);
    }
    assert.match(await text("#pad"),/^\d{3,4} ms$/);
    await snapshot("reaction");
    await click("#trap");
    // Wait for the cue between trials: a press before it does not count.
    async function cue(){
      await page.waitForFunction(()=>document.querySelector("#word").dataset.ink);
    }
    await click("#begin");
    for(let i=0;i<12;i++){
      await cue();
      const ink=await page.getAttribute("#word","data-ink");
      await click('[data-answer="'+ink+'"]');
    }
    await click('[data-guess="1"]');
    assert.match(await text("#scores"),/Just react/);
    assert.match(await text("#scores"),/6 of 6.*6 of 6/s);
    await snapshot("attention");
    await click("#reset");
    assert.match(await text("#pad"),/Start/);
    await click("#skip");
    assert.equal(await text("#scores"),"");
    await click("#arrows");
    await click("#begin");
    for(let i=0;i<12;i++){
      await cue();
      const arrow=(await text("#word"))[2];
      await click('[data-answer="'+({"←":"Left","↑":"Up","→":"Right"})[arrow]+'"]');
    }
    await click('[data-guess="0"]');
    assert.match(await text("#scores"),/6 of 6.*6 of 6/s);
    await visit("stress");
    // Say the list back in the order given, swapping the first two if asked to.
    const list=async()=>(await text("#points")).split(" → ");
    const say=async(words,swap)=>{
      if(swap) words=[words[1],words[0],...words.slice(2)];
      assert.equal(await text("#points"),"");
      for(const word of words) await page.locator("#answers button",{hasText:word}).click();
    };
    const first=await list();
    assert.equal(new Set(first).size,5);
    await page.locator("#answers button").click();
    await say(first,false);
    assert.match(await text("#scores"),/In peace\s*5 of 5/);
    await page.locator("#answers button").click();
    const second=await list();
    assert(second.every(word=>!first.includes(word)));
    await page.locator("#answers button").click();
    assert.match(await text("#route"),/Pituitary/);
    assert(await page.locator("#fuse").evaluate(e=>!e.hidden));
    for(let i=0;i<3;i++){
      const [a,b]=(await text("#points")).match(/\d+/g).map(Number);
      await page.locator("#answers button",{hasText:new RegExp("^"+(a+b)+"$")}).click();
    }
    assert(await page.locator("#fuse").evaluate(e=>e.hidden));
    await say(second,true);
    assert.match(await text("#scores"),/Interrupted\s*3 of 5/);
    assert.match(await text("#rule"),/cost you 2/);
    await page.locator("#answers button").first().click();
    assert.match(await text("#rule"),/^It lowers it/);
    await snapshot("stress");
    await click("#reset");
    assert.equal((await list()).length,5);
    assert.match(await text("#route"),/Prefrontal/);
    await visit("plasticity");
    await click("#pair");
    assert.match(await text("#result"),/magnesium/);
    await page.check("#depol");
    await click("#pair");
    assert.match(await text("#result"),/calcium/);
    await click("#probe");
    assert.match(await text("#result"),/stronger/);
    await snapshot("plasticity");
    await click("#reset");
    await click("#probe");
    assert.match(await text("#result"),/baseline/);
    await visit("memory");
    await page.waitForSelector("#hide");
    await visit("habits");
    await click("#checkPhone");
    await click("#checkPhone");
    await click("#takeNote");
    assert.match(await text("#counts"),/2.*1/);
    await click("#afterLunch");
    assert.match(await text("#counts"),/0.*0/);
    await click("#afterCoffee");
    assert.match(await text("#counts"),/2.*1/);
    await snapshot("habits");
    await visit("ageing");
    await click("#speed");
    assert.match(await text("#route"),/Parietal/);
    await click("#knowledge");
    assert.match(await text("#route"),/Temporal/);
    await click("#different");
    assert.match(await text("#result"),/Correct/);
    await snapshot("ageing");
    await visit("sleep");
    const trace=()=>page.locator("#waves path").evaluateAll(all=>all.map(p=>p.getAttribute("d")).join());
    const awake=await trace();
    assert.equal(await page.locator("#waves path").count(),3);
    await click("#n2");
    assert.notEqual(await trace(),awake);
    assert(await page.locator("#waves rect").count()>0);
    await click("#n3");
    assert.match(await text("#route"),/^1Hippocampus/);
    await snapshot("sleep");
    await click("#learn");
    assert.equal(await trace(),awake);
    // Name four recordings: one wrong, three right. Nothing gives the stage away.
    const names={learn:"Awake",n2:"N2",n3:"N3",rem:"REM"}, stagesSeen=new Set();
    await page.evaluate(()=>{window.asked=[];const make=createEEG;createEEG=()=>{const e=make(),prime=e.prime;return {...e,now:e.now,prime(k){asked.push(k);prime(k)}}}});
    for(let i=0;i<4;i++){
      await click("#mystery");
      assert.equal(await text("#feature"),"Unnamed recording");
      assert.equal(await text("#route"),"");
      assert.equal(await page.locator("#waves rect").count(),0);
      const stage=(await page.evaluate(()=>asked.at(-1))).replace("wake","learn"), unnamed=await trace();
      stagesSeen.add(stage);
      await click("#"+(i?stage:stage==="n3"?"n2":"n3"));
      assert((await text("#ask")).startsWith((i?"Yes, ":"This was ")+names[stage]));
      assert.equal(await trace(),unnamed);
    }
    assert.equal(stagesSeen.size,4);
    assert.match(await text("#ask"),/3 of 4/);
    await visit("decisions");
    await page.locator("#chance").fill("0");
    await click("#sample");
    assert.match(await text("#observed"),/0 of 100/);
    await page.locator("#chance").fill("100");
    assert.equal(await text("#observed"),"");
    await click("#sample");
    assert.match(await text("#observed"),/100 of 100/);
    await page.locator("#chance").fill("50");
    await click("#uncertain");
    await click("#sample");
    await snapshot("decisions");
    await click("#reset");
    assert.equal(await text("#observed"),"");
    await visit("exercise");
    assert.match(await text("#flow"),/700 mL.*50 mL/);
    const levels=()=>page.locator("#regions meter").evaluateAll(bars=>bars.map(b=>b.value));
    const baseline=await levels();
    await click("#running");
    assert.match(await text("#flow"),/805 mL.*54 mL/);
    assert((await levels()).every((v,i)=>v>baseline[i]));
    assert.equal(await page.locator("#compare meter").count(),2);
    await click("#moreFlow");
    assert.match(await text("#effortAnswer"),/^It falls back/);
    await click("#resting");
    await page.locator("#flowGuess").fill("1400");
    await click("#go");
    assert.match(await text("#compare"),/estimate · 1400/);
    assert.match(await text("#result"),/Less than you expected.*15%/);
    await click("#lessFlow");
    assert.match(await text("#effortAnswer"),/^Yes/);
    await snapshot("exercise");
    await click("#training");
    assert(await page.isHidden("#acute"));
    await page.locator("#trial button").last().click();
    assert.match(await text("#trialAsk"),/^Yes, it grew/);
    assert.match(await text("#result"),/no clear effect/);
    assert.match(await text("#route"),/^1Hippocampus$/);
    await click("#reset");
    assert.deepEqual(await levels(),baseline);
    assert.equal(await page.locator("#experimentMenu option").count(),19);
    await visit("fatigue");
    const rested=await page.locator("#loadS").evaluate(e=>e.value);
    await click("#stayUp");
    assert(await page.locator("#loadS").evaluate(e=>e.value)>rested);
    await snapshot("fatigue");
    await visit("motivation");
    // 7 days yes, 30 no, 14 yes: the switch is between 14 and 30.
    assert.match(await text("#late"),/12 in 7 days/);
    await click("#late");
    assert.match(await text("#late"),/12 in 30 days/);
    await click("#soon");
    await click("#late");
    assert.match(await text("#ask"),/wait 14 days, but not 30 days/);
    assert.match(await text("#late"),/12 in 395 days/);
    await click("#late");
    assert.match(await text("#ask"),/You switched/);
    assert.match(await text("#result"),/first step/);
    await click("#reset");
    for(let i=0;i<3;i++) await click("#soon");
    assert.match(await text("#ask"),/even against a wait of one day/);
    await click("#reset");
    for(let i=0;i<3;i++) await click("#late");
    assert.match(await text("#ask"),/60 days or more/);
    await snapshot("motivation");
    await visit("rumination");
    const loops=/always|wrong|Everyone/;
    for(let i=0;i<6;i++){
      const loop=loops.test(await text("#innerVoice"));
      await click('[data-loop="'+(i?+loop:+!loop)+'"]');
      assert.match(await text("#route"),loop?/Posterior cingulate/:/Prefrontal.*Parietal/);
    }
    assert.match(await text("#ask"),/5 of 6/);
    await snapshot("rumination");
    await visit("meditation");
    await click("#wander");
    await click("#notice");
    await click("#returnFocus");
    assert.match(await text("#rounds"),/1/);
    await snapshot("meditation");
    await visit("social");
    for(const name of ["Angry","Concentrating","Worried"]) await page.getByRole("button",{name,exact:true}).click();
    assert.equal(await page.locator("#faces .face").count(),3);
    assert.match(await text("#ask"),/identical/);
    await snapshot("social");
    await visit("nutrition");
    await page.locator("#mealTime").fill("2");
    assert.match(await text("#bloodSugar"),/6.9/);
    assert.match(await text("#brainUse"),/guess/);
    await click("#follows");
    assert.match(await text("#result"),/^It stays level.*44%/);
    await click("#steady");
    assert.match(await text("#result"),/^Yes/);
    await click("#unknown");
    assert.match(await text("#sharpAsk"),/^Right/);
    // A still figure must survive a window that changes and returns to its size.
    const {height}=page.viewportSize();
    await page.setViewportSize({width,height:height+90});
    await page.waitForTimeout(200);
    assert(await page.evaluate(()=>{const c=document.querySelector("#figure canvas,canvas");return c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x=>x>0)}));
    await page.setViewportSize({width,height});
    assert.match(await text("#brainUse"),/78/);
    await snapshot("nutrition");
    await click("#next");
    await page.waitForSelector("#guessLeft");
    await click("#prev");
    await page.waitForSelector("#mealTime");
    assert.deepEqual(errors,[]);
    await page.close();
  }
}
