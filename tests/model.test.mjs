import {test} from "node:test";
import assert from "node:assert/strict";
import {swatches,groups,tones,enabled,initial,valid,visible,scope,count,summarize,update} from "../site/model.mjs";
const groupIDs={paper:[0,1,2,3],cloth:[4,5,6,7],glaze:[8,9,10,11]};
const toneIDs={warm:[0,2,4,7,8,10],cool:[1,3,5,6,9,11]};
const active=[0,1,2,4,5,6,8,9,10];
const asMask=ids=>ids.reduce((sum,id)=>sum+2**id,0);
test("exhaustive mask and visible group operations against separate Set oracle",()=>{
  let cases=0;
  for(let raw=0;raw<4096;raw++){
    assert.equal(valid(raw),[3,7,11].every(i=>Math.floor(raw/2**i)%2===0));
  }
  for(let local=0;local<512;local++){
    const picked=active.filter((_,i)=>Math.floor(local/2**i)%2===1),mask=asMask(picked);
    assert.equal(count(mask),picked.length);
    for(const g of ["all",...groups])for(const t of tones){
      const shown=Array.from({length:12},(_,i)=>i).filter(i=>
        (g==="all"||groupIDs[g].includes(i))&&(t==="all"||toneIDs[t].includes(i)));
      assert.deepEqual(visible(g,t).map(x=>x.id),shown);
      for(const within of ["all",...groups]){
        const eligible=shown.filter(i=>active.includes(i)&&(within==="all"||groupIDs[within].includes(i)));
        const subset=scope(g,t,within),n=eligible.filter(i=>picked.includes(i)).length;
        assert.equal(subset,asMask(eligible));
        assert.deepEqual(summarize(mask,subset),{n,total:eligible.length,
          checked:eligible.length>0&&n===eligible.length,mixed:n>0&&n<eligible.length});
        assert.equal(update(mask,subset,true),asMask([...new Set([...picked,...eligible])]));
        assert.equal(update(mask,subset,false),asMask(picked.filter(i=>!eligible.includes(i))));
        cases++;
      }
    }
  }
  assert.equal(cases,24576);
});
test("disabled and invalid boundaries",()=>{
  assert.equal(enabled,asMask(active));assert.equal(initial,1);
  assert.equal(swatches.filter(x=>x.disabled).length,3);
  for(const bad of [-1,4096,8,128,2048,1.5,NaN,null,"1"]){
    assert.equal(valid(bad),false);
    assert.throws(()=>update(1,bad,true),RangeError);
  }
  assert.throws(()=>scope("missing","all"),RangeError);
  assert.throws(()=>scope("all","all","missing"),RangeError);
  assert.throws(()=>update(1,1,"true"),RangeError);
  assert.deepEqual(summarize(1,0),{n:0,total:0,checked:false,mixed:false});
});
