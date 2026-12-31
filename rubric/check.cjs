// Optional QA only. Run from the repository root: node rubric/check.cjs <empty-output-folder>
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const out=process.argv[2]; if(!out||fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Use an empty output folder');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const data={browser:browser.version(),playwright:require('playwright/package.json').version,offline:true,runs:[]};
 for(const [width,height] of [[1360,940],[375,812]]){
 const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'no-preference'}),p=await ctx.newPage(),errors=[],checks=[];
 data.runs.push({width,height,checks,errors});
 p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('remote request')});
 const el=id=>p.locator('#'+id),click=id=>el(id).click(),txt=id=>el(id).innerText(),shot=name=>p.screenshot({fullPage:true,path:path.join(out,width+'-'+name+'.png')}),check=(label,got,expected)=>{console.log(width,label,JSON.stringify(got));assert.deepEqual(got,expected,label);checks.push({label,got,expected,pass:true})};
 const flow=async name=>check(name,await p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll('button,input,select')].every(e=>e.getBoundingClientRect().right<=innerWidth+1&&e.getBoundingClientRect().left>=0)]),[true,true]);
 await p.goto(pathToFileURL(path.resolve('reference/index.html')).href);
const count=()=>txt('count'),state=()=>txt('state');
 check('A1',await count(),'4 / 4');await flow('V1');await shot('bound');
 await click('add');check('A2',[await count(),await txt('remain'),await el('strip').locator('.ok').allTextContents()],['2 / 5','待排 3 页　40%',['1 A ✓','2 B ✓']]);
 await click('late');check('A3',[await count(),(await txt('log')).includes('忽略')],['2 / 5',true]);
 await shot('insert');await click('commit');check('A4',[await count(),await el('leaf').getAttribute('visibility')],['3 / 5','visible']);
 if(width===1360){await p.waitForTimeout(115);await shot('turn')}
 await click('pause');check('A5',[await state(),await el('commit').isDisabled()],['已暂停',true]);await click('pause');
 await click('fault');check('A6',[await state(),await count()],['排版失败','3 / 5']);await click('retry');await click('commit');await click('commit');
 check('A7',[await count(),await state()],['5 / 5','可以装订']);
 await click('reset');await click('quiet');await click('add');const reason=await txt('reason');await click('commit');
 check('A8',[await el('leaf').getAttribute('visibility'),await txt('reason'),reason.includes('插页')],['hidden',reason,true]);await click('edit');
 check('A9',[await count(),await el('pick').locator('option:checked').textContent()],['2 / 5','第 3 页　/　X1 · v2']);
 await p.reload();const replay=[];
 for(let i=0;i<12;i++){await click('step');replay.push(await count())}
 check('A10',replay,['2 / 5','2 / 5','3 / 5','3 / 5','3 / 5','3 / 5','3 / 5','3 / 5','4 / 5','5 / 5','3 / 4','4 / 4']);
 await click('reset');for(let j=0;j<4;j++)await click('add');check('A11',await el('add').isDisabled(),true);await flow('V2');
 for(let j=0;j<7;j++)await click('del');check('A12',await el('del').isDisabled(),true);
 await click('reset');await click('add');await click('auto');await click('pause');await p.waitForTimeout(1150);check('A13',await count(),'2 / 5');await click('pause');
 await p.waitForFunction(()=>document.getElementById('count').textContent==='5 / 5',null,{timeout:5500});check('A14',await state(),'可以装订');
 await click('edit');await click('auto');await click('add');await p.waitForTimeout(1200);check('A15',[await state(),await count()],['待排版','2 / 6']);
 await p.locator('summary').click();await click('verify');
 check('offline-check',[(await txt('report')).split('\n')[0],await count(),(await txt('report')).includes('×')],['13 / 13 通过','4 / 4',false]);
 await flow('V3');await shot('selftest');
 check('runtime',errors,[]);await ctx.close()
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(data,null,2)+'\n');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

