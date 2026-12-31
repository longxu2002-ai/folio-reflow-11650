'use strict';
const $=id=>document.getElementById(id);
const sequence=['插页','迟到','确认','暂停','确认','恢复','失败','重试','确认','确认','删除','确认'];
let pages,valid,version,serial,paused,failed,stale,timer,flip,step,reason,playing,historyLog,demonstrating;
$('quiet').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
function stop(){clearTimeout(timer);timer=null;playing=false}
function cancelFlip(){flip?.cancel();flip=null;$('leaf').setAttribute('visibility','hidden')}
function ticket(){let p=pages[valid.size];return {version,id:p?.id,rev:p?.rev}}
function reset(){
 stop();cancelFlip();pages=['A','B','C','D'].map(id=>({id,rev:1}));valid=new Map(pages.map(p=>[p.id,p.rev]));
 serial=0;version=1;paused=failed=demonstrating=false;stale=null;step=0;historyLog=[];
 reason='初稿已排完。试试在第 3 页前插页。';render('初稿确认',2)
}
function render(message,pos=+$('pick').value){
 const n=pages.length,k=valid.size,full=n===k;
 const caption=i=>pages[i].id+' · v'+pages[i].rev;
 $('pick').replaceChildren(...pages.map((p,i)=>new Option('第 '+(i+1)+' 页　/　'+caption(i),i)));
 pos=Math.min(pos,n-1);$('pick').value=pos;
 $('strip').replaceChildren(...pages.map((p,i)=>{
  let b=document.createElement('button');b.textContent=(i+1)+' '+p.id+(valid.has(p.id)?' ✓':' ·');
  b.className=valid.has(p.id)?'ok':'';b.setAttribute('aria-current',i===pos);b.onclick=()=>render('',i);return b
 }));
 $('count').textContent=k+' / '+n;$('remain').textContent='待排 '+(n-k)+' 页　'+Math.floor(100*k/n)+'%';
 $('state').textContent=full?'可以装订':failed?'排版失败':paused?'已暂停':playing?'排版中':'待排版';
 $('edition').textContent='EDITION　'+String(version).padStart(2,'0');
 $('last').textContent=k?'已排 '+caption(k-1):'等待首张';$('next').textContent=full?'封底':'待排 '+pages[k].id;
 $('folio').textContent=full?'FIN':'第 '+(k+1)+' 页';
 $('bar').max=n;$('bar').value=k;$('reason').textContent=reason;
 $('pause').textContent=paused?'恢复':'暂停';$('auto').disabled=full||failed||paused||playing;
 $('pause').disabled=full||failed;$('retry').disabled=!failed;$('commit').disabled=full||failed||paused;
 $('late').disabled=!stale;$('fault').disabled=full||failed||paused;$('del').disabled=n===1;$('add').disabled=n===8;
 $('cursor').textContent='演示 '+step+' / '+sequence.length+'　'+(sequence[step]?'下一步 · '+sequence[step]:'回放结束');
 $('step').disabled=step===sequence.length;
 if(message)historyLog.unshift('R'+version+'　'+message+'　'+k+'/'+n);
 $('log').replaceChildren(...historyLog.slice(0,5).map(t=>{let li=document.createElement('li');li.textContent=t;return li}))
}
function change(type,i){
 if((type==='add'&&pages.length===8)||(type==='del'&&pages.length===1))return;
 const old=ticket();stale={...old,id:old.id||pages[i].id,rev:old.rev||pages[i].rev};
 stop();cancelFlip();version++;failed=paused=false;
 const kept=Math.min(valid.size,i);
 if(type==='add')pages.splice(i,0,{id:'X'+(++serial),rev:1});
 else if(type==='del')pages.splice(i,1);
 else pages[i].rev++;
 valid=new Map(pages.slice(0,kept).map(p=>[p.id,p.rev]));
 const tag=({add:'插页',del:'删除',edit:'更新内容'})[type];
 reason='第 '+(i+1)+' 页'+tag+'，保留前 '+kept+' 页。'+(kept<pages.length?'从第 '+(kept+1)+' 页重新排版。':'其余页仍有效。');
 render(tag,i)
}
function confirmPage(t){
 const now=ticket();
 if(t.version!==version||!now.id||t.id!==now.id||t.rev!==now.rev){render('已忽略过期回调');return}
 if(paused||failed){render('未推进 · 队列锁定');return}
 cancelFlip();valid.set(t.id,t.rev);
 if(!$('quiet').checked){
  $('leaf').setAttribute('visibility','visible');
  flip=$('leaf').animate([{transform:'scaleX(1)'},{transform:'scaleX(.08) skewY(-8deg)'},{transform:'scaleX(-1)'}],{duration:490,easing:'ease-in-out'});
  flip.onfinish=()=>cancelFlip()
 }
 if(valid.size===pages.length)stop();render('确认 '+t.id)
}
function schedule(){
 const t=ticket();timer=setTimeout(()=>{if(!playing)return;confirmPage(t);if(playing)schedule()},1050)
}
function act(a){
 if(['add','del','edit'].includes(a))return change(a,+$('pick').value);
 if(a==='late')return confirmPage(stale);
 if(a==='commit'){clearTimeout(timer);confirmPage(ticket());if(playing&&!paused)schedule();return}
 if(a==='auto'){playing=true;schedule();render('启动队列')}
 if(a==='pause'){paused=!paused;clearTimeout(timer);if(paused)cancelFlip();else if(playing)schedule();render(paused?'暂停':'恢复')}
 if(a==='fault'){stop();cancelFlip();failed=true;render('失败 · '+ticket().id)}
 if(a==='retry'){failed=false;render('重新入队 · '+ticket().id)}
}
for(const id of ['add','del','edit','late','commit','auto','pause','fault','retry'])$(id).onclick=()=>{
 if(demonstrating){step=0;demonstrating=false}act(id)
};
$('pick').onchange=()=>render('');$('quiet').onchange=()=>{if($('quiet').checked)cancelFlip()};
$('reset').onclick=reset;
$('step').onclick=()=>{
 if(!step){reset();demonstrating=true}
 let action=['add','late','commit','pause','commit','pause','fault','retry','commit','commit','del','commit'][step++];
 if(action==='del')$('pick').value=3;
 act(action)
};
reset();

// Expected rows transcribed from inputs/run.csv, independent of the update functions.
$('verify').onclick=()=>{
 const expected=[
  ['ABCD',4,1,'可以装订'],['ABX1CD',2,2,'待排版'],['ABX1CD',2,2,'待排版'],
  ['ABX1CD',3,2,'待排版'],['ABX1CD',3,2,'已暂停'],['ABX1CD',3,2,'已暂停'],
  ['ABX1CD',3,2,'待排版'],['ABX1CD',3,2,'排版失败'],['ABX1CD',3,2,'待排版'],
  ['ABX1CD',4,2,'待排版'],['ABX1CD',5,2,'可以装订'],['ABX1D',3,3,'待排版'],['ABX1D',4,3,'可以装订']
 ];
 const lines=[],quiet=$('quiet').checked;
 let passed=0;
 try{
  $('quiet').checked=true;
  $('reset').click();
  expected.forEach(([order,k,rev,status],i)=>{
   if(i)$('step').click();
   const ids=order.match(/X1|[ABCD]/g);
   const target=k+' / '+ids.length;
   const ok=$('count').textContent===target&&$('state').textContent===status&&
    pages.map(p=>p.id).join('')===order&&version===rev&&valid.size===k&&
    Array.from(valid.keys()).join('')===ids.slice(0,k).join('')&&
    $('bar').value===k&&$('bar').max===ids.length&&
    $('remain').textContent.includes('待排 '+(ids.length-k)+' 页')&&
    (i!==2||$('log').textContent.includes('已忽略过期回调'));
   if(ok)passed++;
   lines.push((ok?'✓ ':'× ')+i+'　'+$('count').textContent+'　'+$('state').textContent+
    (ok?'':'　预期 '+target+' '+status+' R'+rev+' '+order));
  })
 }catch(err){lines.push('执行中断 · '+err.message)}
 finally{$('quiet').checked=quiet;$('report').textContent=passed+' / 13 通过\n'+lines.join('\n')}
};
