import {swatches,groups,initial,enabled,visible,scope,count,summarize,update} from "./model.mjs";
const $=id=>document.getElementById(id);
let mask=initial,history=[],group="all",tone="all";
const el=(tag,attrs={},content="")=>{
  const node=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  if(content)node.textContent=content;
  return node;
};
const svg=(tag,attrs)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  return node;
};
function modify(subset,on,label){
  const next=update(mask,subset,on);
  if(next===mask){$("status").textContent="No selection change.";render();return;}
  history.push(mask);mask=next;render();$("status").textContent=label;
}
for(const family of groups){
  const fs=el("fieldset",{id:"family-"+family});
  const legend=el("legend",{},family+" / family");
  const top=el("input",{id:"group-"+family,type:"checkbox"});
  const label=el("label",{class:"group-label",for:top.id},"Select visible "+family);
  label.prepend(top);fs.append(legend,label,el("p",{id:"receipt-"+family,class:"group-receipt"}));
  const list=el("div",{class:"swatches"});
  for(const s of swatches.filter(x=>x.group===family)){
    const row=el("label",{class:"swatch",id:"row-"+s.id,for:"item-"+s.id});
    const input=el("input",{type:"checkbox",id:"item-"+s.id});
    input.disabled=s.disabled;
    const chip=el("span",{class:"chip","aria-hidden":"true"});
    chip.style.backgroundColor=s.color;
    row.append(chip,input,el("span",{},s.name+(s.disabled?" (disabled)":"")));
    input.addEventListener("change",()=>{
      if(!s.disabled)modify(1<<s.id,input.checked,"Changed "+s.name);
    });
    list.append(row);
  }
  fs.append(list);$("groups").append(fs);
  top.addEventListener("change",()=>modify(scope(group,tone,family),top.checked,"Changed visible family"));
}
function checkbox(node,state){
  node.checked=state.checked;node.indeterminate=state.mixed;node.disabled=state.total===0;
}
function render(){
  const ids=new Set(visible(group,tone).map(s=>s.id)),subset=scope(group,tone);
  for(const s of swatches){
    $("row-"+s.id).hidden=!ids.has(s.id);
    $("item-"+s.id).checked=Boolean(mask&(1<<s.id));
  }
  for(const family of groups){
    $("family-"+family).hidden=!swatches.some(s=>s.group===family&&ids.has(s.id));
    const status=summarize(mask,scope(group,tone,family));
    checkbox($("group-"+family),status);
    $("receipt-"+family).textContent=status.n+" / "+status.total+" visible enabled selected";
  }
  checkbox($("select-visible"),summarize(mask,subset));
  $("visible-receipt").textContent=count(mask&subset)+" / "+count(subset)+" visible enabled selected";
  $("global-receipt").textContent=count(mask)+" / "+count(enabled)+" total enabled selected";
  $("hidden-receipt").textContent=count(mask&~subset)+" hidden selections retained";
  $("selected-names").textContent=swatches.filter(s=>mask&(1<<s.id)).map(s=>s.name).join(", ")||"None selected";
  $("history").textContent=String(history.length);$("undo").disabled=!history.length;
  $("clear-visible").disabled=(mask&subset)===0;$("clear-all").disabled=mask===0;
  const graphic=$("ledger");
  graphic.replaceChildren(svg("rect",{width:280,height:196,fill:"#f3e7d1"}));
  for(const s of swatches){
    const selected=Boolean(mask&(1<<s.id));
    const x=9+(s.id%4)*68,y=8+Math.floor(s.id/4)*63;
    graphic.append(svg("rect",{x,y,width:58,height:51,rx:1,fill:s.color,
      stroke:selected?"#171c22":"#f3e7d1","stroke-width":selected?4:1,
      "data-swatch":s.id,"data-selected":selected}));
    if(s.disabled)graphic.append(svg("path",{d:"M"+x+" "+y+"l58 51",
      stroke:"#171c22","stroke-width":2}));
  }
}
$("filter-group").addEventListener("change",()=>{group=$("filter-group").value;render();});
$("filter-tone").addEventListener("change",()=>{tone=$("filter-tone").value;render();});
$("select-visible").addEventListener("change",e=>modify(scope(group,tone),e.target.checked,"Changed visible set"));
$("clear-visible").addEventListener("click",()=>modify(scope(group,tone),false,"Cleared visible selection"));
$("clear-all").addEventListener("click",()=>modify(enabled,false,"Cleared all selection"));
$("undo").addEventListener("click",()=>{
  if(!history.length)return;mask=history.pop();render();$("status").textContent="Previous selection restored.";
});
$("reset").addEventListener("click",()=>{
  mask=initial;history=[];group="all";tone="all";
  $("filter-group").value=group;$("filter-tone").value=tone;render();
  $("status").textContent="Initial selection restored.";
});
render();
