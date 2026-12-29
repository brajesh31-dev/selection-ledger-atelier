const rows=[
  ["Ochre","paper","warm","#c18d43",false],["Lagoon","paper","cool","#3b716b",false],
  ["Clay","paper","warm","#ac624b",false],["Frost","paper","cool","#bbc9c8",true],
  ["Sienna","cloth","warm","#875c3d",false],["Petrol","cloth","cool","#315b70",false],
  ["Moss","cloth","cool","#6e7b58",false],["Rust","cloth","warm","#aa482f",true],
  ["Amber","glaze","warm","#c1933c",false],["Indigo","glaze","cool","#455a8c",false],
  ["Rose","glaze","warm","#d78d7a",false],["Slate","glaze","cool","#67717a",true]
];
export const swatches=Object.freeze(rows.map(([name,group,tone,color,disabled],id)=>
  Object.freeze({name,group,tone,color,disabled,id})));
export const groups=Object.freeze(["paper","cloth","glaze"]);
export const tones=Object.freeze(["all","warm","cool"]);
export const enabled=swatches.reduce((m,s)=>s.disabled?m:m|(1<<s.id),0);
export const initial=1;
export function valid(mask){
  return Number.isInteger(mask)&&mask>=0&&mask<4096&&(mask&enabled)===mask;
}
export function visible(group,tone){
  if(!["all",...groups].includes(group)||!tones.includes(tone))throw new RangeError("Invalid filter");
  return swatches.filter(s=>(group==="all"||s.group===group)&&(tone==="all"||s.tone===tone));
}
export function scope(group,tone,within="all"){
  if(!["all",...groups].includes(within))throw new RangeError("Invalid scope");
  return visible(group,tone).reduce((m,s)=>s.disabled||(within!=="all"&&s.group!==within)?
    m:m|(1<<s.id),0);
}
export const count=mask=>swatches.filter(s=>Boolean(mask&(1<<s.id))).length;
export function summarize(mask,subset){
  if(!valid(mask)||!valid(subset))throw new RangeError("Invalid selection");
  const n=count(mask&subset),total=count(subset);
  return {n,total,checked:total>0&&n===total,mixed:n>0&&n<total};
}
export function update(mask,subset,checked){
  if(!valid(mask)||!valid(subset)||typeof checked!=="boolean")throw new RangeError("Invalid change");
  return checked?mask|subset:mask&~subset;
}
