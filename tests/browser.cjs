const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/selection-ledger-atelier/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("request",r=>requests.push(r));
  assert.equal((await p.goto(url)).status(),200);
  await p.getByRole("link",{name:"Enter the selection bench ↗"}).click();
  const read=id=>p.locator("#"+id).textContent();
  const l=id=>p.locator("#"+id);
  const click=async id=>{
    if(width<=390)await l(id).tap();
    else await l(id).click();
  };
  const state=id=>l(id).evaluate(el=>[el.checked,el.indeterminate,el.disabled]);
  const selected=()=>p.locator("#ledger [data-selected=true]").evaluateAll(els=>
    els.map(el=>Number(el.getAttribute("data-swatch"))));
  await p.waitForFunction(()=>document.querySelector("#ledger [data-swatch]"));
  assert.equal(await p.locator("#ledger [data-swatch]").count(),12);
  assert.deepEqual(await selected(),[0]);
  assert.deepEqual(await state("group-paper"),[false,true,false]);
  assert.deepEqual(await state("select-visible"),[false,true,false]);
  assert.deepEqual(await state("item-3"),[false,false,true]);
  assert.equal(await read("global-receipt"),"1 / 9 total enabled selected");
  await l("group-paper").focus();await p.keyboard.press("Space");
  assert.deepEqual(await selected(),[0,1,2]);
  assert.deepEqual(await state("group-paper"),[true,false,false]);
  const card=p.locator('#ledger [data-swatch="2"]');
  assert.deepEqual(await card.evaluate(el=>["x","y","fill","stroke-width"].map(k=>el.getAttribute(k))),
    ["145","8","#ac624b","4"]);
  await l("filter-group").selectOption("cloth");await l("filter-tone").selectOption("warm");
  assert.ok(await l("family-paper").isHidden());
  assert.ok(await l("row-6").isHidden());
  assert.ok(await l("row-7").isVisible());
  assert.deepEqual(await state("item-7"),[false,false,true]);
  assert.equal(await read("visible-receipt"),"0 / 1 visible enabled selected");
  assert.equal(await read("hidden-receipt"),"3 hidden selections retained");
  await click("select-visible");assert.deepEqual(await selected(),[0,1,2,4]);
  assert.deepEqual(await state("group-cloth"),[true,false,false]);
  await click("clear-visible");assert.deepEqual(await selected(),[0,1,2]);
  await click("undo");assert.deepEqual(await selected(),[0,1,2,4]);
  assert.equal(await l("filter-group").inputValue(),"cloth");
  assert.equal(await l("filter-tone").inputValue(),"warm");
  await l("filter-group").selectOption("all");
  assert.equal(await read("visible-receipt"),"3 / 5 visible enabled selected");
  assert.deepEqual(await state("select-visible"),[false,true,false]);
  await click("select-visible");assert.deepEqual(await selected(),[0,1,2,4,8,10]);
  assert.equal(await read("hidden-receipt"),"1 hidden selections retained");
  assert.equal(await read("selected-names"),"Ochre, Lagoon, Clay, Sienna, Amber, Rose");
  await click("clear-all");assert.deepEqual(await selected(),[]);
  assert.ok(await l("clear-all").isDisabled());
  await click("undo");assert.deepEqual(await selected(),[0,1,2,4,8,10]);
  await l("filter-tone").selectOption("all");await l("item-5").focus();await p.keyboard.press("Space");
  assert.deepEqual(await selected(),[0,1,2,4,5,8,10]);
  await click("reset");assert.deepEqual(await selected(),[0]);
  assert.equal(await read("history"),"0");
  assert.equal(await l("filter-group").inputValue(),"all");
  assert.equal(await l("filter-tone").inputValue(),"all");
  assert.deepEqual(await state("group-paper"),[false,true,false]);
  assert.ok(await l("undo").isDisabled());
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  for(const route of ["","work.html","notes.html"]){
    assert.equal((await p.goto(url+route)).status(),200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(r=>r.method()==="GET"&&r.url().startsWith(url)));
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
