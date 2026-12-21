// Inputs stay separate from the camera toolbar and the page's state selector.
const experiment=(()=>{
  const main=document.querySelector("main"), primary=document.querySelector("select");
  const box=document.createElement("section");
  box.className="experiment";
  box.innerHTML='<header><h2>Physiology</h2><button type="button">Reset simulation</button></header><form aria-label="Physiology controls"></form><div class="metrics"></div><p aria-live="polite"></p>';
  main.before(box);
  const form=box.querySelector("form"), metrics=box.querySelector(".metrics");
  form.onsubmit=e=>e.preventDefault();
  const inputs={};
  function field(id,title,spec,value,unit=""){
    const label=document.createElement("label"),control=document.createElement(Array.isArray(spec)||!spec?"input":"select");
    label.textContent=title;
    control.id=id;
    if(Array.isArray(spec)){
      control.type="range";
      [control.min,control.max,control.step]=spec;
      control.defaultValue=value;
      const number=document.createElement("b");
      label.append(number);
      control.sync=()=>number.textContent=control.value+" "+unit;
      control.sync();
    }else if(!spec){
      control.type="checkbox";
      control.defaultChecked=value;
    }else for(const [key,text] of Object.entries(spec)) control.add(new Option(text,key,key===value,key===value));
    label.append(control);
    form.append(label);
    inputs[id]=control;
    return control;
  }
  function refresh(){primary.dispatchEvent(new Event("change"))}
  form.oninput=e=>{e.target.sync?.();refresh()};
  const reset=box.querySelector("button");
  const initial=primary.value;
  reset.onclick=()=>{
    form.reset();
    for(const c of Object.values(inputs)) c.sync?.();
    primary.value=initial;
    document.querySelector('#torchChoice [value="off"]')?.click();
    document.querySelector('[data-view="whole"]')?.click();
    document.querySelector('#parts button[aria-pressed=true]')?.click();
    for(const c of document.querySelectorAll('[data-layer=labels],[data-layer=signals]'))
      if(c.getAttribute("aria-pressed")==="false") c.click();
    document.querySelector("#home,#reset").click();
    refresh();
  };
  function report(values,note){
    metrics.replaceChildren();
    for(const [title,value] of Object.entries(values)){
      const item=document.createElement("span"), strong=document.createElement("strong");
      strong.textContent=value;
      item.append(title,strong);
      metrics.append(item);
    }
    box.querySelector("p").textContent=note;
  }
  const slow=field("slow","Slow motion",null,false);
  const compare=field("compare","Healthy comparison",null,false);
  return {field,report,inputs,refresh,box,primary,get speed(){return slow.checked ? .25 : 1},get compare(){return compare.checked}};
})();
// Leave the model in reach on narrow displays.
if(matchMedia("(max-width:700px)").matches){
  const fold=document.createElement("details");
  fold.innerHTML="<summary>Adjust physiology</summary>";
  const box=experiment.box;
  fold.append(box.querySelector("form"),box.querySelector(".metrics"),box.querySelector("p"));
  box.append(fold);
}
