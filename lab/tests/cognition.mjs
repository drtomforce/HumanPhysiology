import assert from "node:assert/strict";
import {join} from "node:path";

export async function checkCognition(browser,base,dir){
  for(const width of [1240,390]){
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    page.setDefaultTimeout(4000);
    const click=selector=>page.click(selector);
    const text=selector=>page.textContent(selector);
    async function snapshot(id){
      if(width===390) await click("#see");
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
    await click("#guessRight");
    assert.match(await text("#result"),/^Correct/);
    assert.match(await text("#route"),/^1Right.*2Corpus.*3Left/);
    await snapshot("field");
    await click("#east");
    await click("#guessLeft");
    assert.match(await text("#route"),/^1Left.*2Corpus.*3Right/);
    await click('a[href="#emotion"]');
    await click("#review");
    assert.match(await text("#route"),/Prefrontal/);
    await snapshot("appraisal");
    await click("#reset");
    assert.match(await text("#route"),/Hypothalamus/);
    await click('a[href="#reward"]');
    for(const [prize,next] of [[4,4],[10,7],[10,8.5],[0,4.3]]){
      await click('[data-prize="'+prize+'"]');
      assert.equal(await text("#value"),String(next));
    }
    assert.match(await text("#history"),/0 → \+6 → \+3 → -8.5/);
    await snapshot("reward");
    await click("#reset");
    assert.equal(await text("#history"),"");
    await click('a[href="#memory"]');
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
    assert.deepEqual(errors,[]);
    await page.close();
  }
}
