(()=>{
'use strict';
const by=id=>document.getElementById(id);
const pages={
 minib:['E3D/E3_3D.html','指尖装配','双口线束'],fit:['fit.html','历史版本','旧指框'],
 finger:['FPC/FPC_3D.html','指尖装配','F1 折回与旧线位'],flex:['FPC/FPC_review.html','E1 / E2 软板','展开与针序'],
 reader:['E3D/E3_review.html','E3 读板','E3-D 板图'],reader3d:['E3D/E3_3D.html','E3 读板','双口接线'],wiring:['E3B/harness.html','历史版本','B 版线束'],oldb:['E3B/E3_review.html','历史版本','B 版板图'],old3d:['E3B/E3_3D.html','历史版本','B 版三维'],
 wrist:['E4/E4_review.html','E4 记录器','装配与布线'],
 s1:['viewer/S1_3D.html','历史版本','S1 旧指尖'],legacy:['E3/E3_review.html','历史版本','E3-A 差分板'],legacy3d:['E3/E3_3D.html','历史版本','E3-A 装配']
};
const panels={overview:'总览',replay:'信号回放',files:'资料库',history:'历史版本'};
const groups=[['minib','finger','flex'],['reader','reader3d'],['oldb','old3d','wiring','fit'],['wrist'],['s1','legacy','legacy3d']];
const shelf=[
 ['按分工下载　/　各含独立 Excel',[['01　PCB 与四种板图','E3D/team/PCB.zip'],['02　打印与 STL、STEP','E3D/team/Print.zip'],['03　外采与线束针序','E3D/team/Sourcing.zip']]],
 ['双手套件　试装文件',[['双口线束与试装','#minib'],['BOM 与数量','E3D/FlexiTac-E3D-BOM.xlsx'],['工程和打印分件','E3D/E3-D.zip']]],
 ['E1 / E2　短尾软板',[['三维装配','#finger'],['展开图','#flex'],['1∶1 纸样','FPC/F1_1to1.pdf'],['折弯尺寸','FPC/dimensions.csv'],['针脚对应','FPC/mates.csv'],['186 点映射','FPC/taxels.csv']]],
 ['E3-D　双口 USB 读板',[['四层板图','#reader'],['原理图','E3D/docs/E3.pdf'],['物料表','E3D/BOM.csv'],['USB 线序','E3D/MiniB.csv'],['板端针表','E3D/pinmap.csv']]],
 ['E4-A　前臂记录器',[['三维与布线','#wrist'],['原理图','E4/docs/E4.pdf'],['板上物料','E4/BOM.csv'],['整机配件','E4/system.csv'],['针表','E4/pins.csv'],['双路回放','#replay']]]];
const archive=[['E3-B　JST 旧线束',[['板图','#oldb'],['三维','#old3d'],['线序','#wiring'],['旧指框','#fit'],['原工程','KiCad-S2.zip']]],['S1　结构提案',[['手持与电动版对照','#s1']]],['E3-A　RS-485',[['读板与布线','#legacy'],['早期装配','#legacy3d'],['原理图','E3/docs/E3.pdf'],['旧针表','E3/pinmap.csv']]]];
function list(id,groups){by(id).innerHTML=groups.map(([name,links])=>'<div><b>'+name+'</b><div>'+links.map(([k,u])=>'<a href="'+u+'" '+(u.endsWith('.csv')?'download':u.includes('.pdf')?'target="_blank" rel="noopener"':'')+'>'+k+(u.startsWith('#')?' →':u.endsWith('.pdf')?' ↗':' ↓')+'</a>').join('')+'</div></div>').join('')}
list('shelf',shelf);list('archiveList',archive);
const [cells,pins,frames,events]=window.MATRIX;
const fixture=[0,1].map(id=>frames.filter(v=>v[0]===id));
// Two artificial moving contacts. Retain only the timing and sample layout of the checked fixture.
const touch=fixture.map((ch,side)=>ch.map(([s,t,i])=>{
 const matrix=Array(192).fill(0);
 const u=i/69, a=side?20-16*u:3+17*u, b=3.45+(side?1.4:-1.35)*Math.sin(6.28*u);
 for(const q of cells){
 const d=((a-q.row)/3.5)**2+((b-q.col)/2.05)**2;
 matrix[q.index]=Math.round(40+(side?3010:3660)*Math.exp(-d)*Math.sin(Math.PI*u)**.6);
 }
 return [s,t,i,matrix]
}));
let [left,right]=touch;
by('source').textContent='模拟两个触点滑过指腹，数值未经压力标定。';
let choice=cells.find(q=>q.row===9&&q.col===3)||cells[0],playing=0;
const buttons=[];
for(let n=0;n<192;n++){
 const cell=cells.find(q=>q.row*8+q.col===n),b=document.createElement('button');by('matrix').appendChild(b);
 if(!cell){b.disabled=true;b.title='空槽';b.style.background='#eaeae9';continue}
 b.title='第 '+(cell.row+1)+' 行，第 '+(cell.col+1)+' 列 · '+cell.x+' / '+cell.s;b.setAttribute('aria-label',b.title);
 b.onclick=()=>{choice=cell;render()};buttons.push([cell,b])
}
function render(){
 const i=Number(by('time').value),q=choice;
 const values=(by('hand').value==='0'?left:right)[i][3],max=by('fixture').value==='touch'?4095:16;
 for(const [p,b] of buttons){
  const v=values[p.index]/max;
  b.style.background='rgb('+[231-225*v,243-131*v,239-135*v].join(',')+')';
  b.classList.toggle('chosen',p===q);b.setAttribute('aria-pressed',p===q);
 }
 const v=q.index;
 by('point').textContent='第 '+(q.row+1)+' 行，第 '+(q.col+1)+' 列　·　'+(Number(q.bump)>0?'凸点 '+q.bump:'独立点');
 by('counter').textContent=(i+1)+' / 70';
 by('readout').innerHTML='<span>左指 ADC <b>'+left[i][3][v]+'</b></span><span>右指 ADC <b>'+right[i][3][v]+'</b></span>';
 const lanes=[left,right].map(a=>a.map(f=>f[3][v]));
 let high=Math.max(...lanes.flat()),low=Math.min(...lanes.flat());low=0;high=Math.max(high,2);
 const x=j=>40+j/69*605,y=t=>109-(t-low)/Math.max(1,high-low)*87;
 by('wave').innerHTML=[low,Math.round((low+high)/2),high].map(t=>'<line x1="39" y1="'+y(t)+'" x2="650" y2="'+y(t)+'" stroke="#d7e4e2"/><text x="1" y="'+(y(t)+4)+'" font-size="12" fill="#617b84">'+t+'</text>').join('')+
 '<path d="M'+x(i)+' 8V120" stroke="#a1b2b3" stroke-dasharray="3 3"/>'+lanes.map((s,l)=>'<polyline fill="none" stroke="'+(l?'#bf6319':'#007870')+'" stroke-width="2" stroke-dasharray="'+(l?'5 3':'none')+'" points="'+s.map((t,j)=>[x(j),y(t)].join(',')).join(' ')+'"/><circle cx="'+x(i)+'" cy="'+y(s[i])+'" r="4" fill="'+(l?'#bf6319':'#007870')+'"/>').join('');
 const pin=n=>n.net+'　→　'+n.connector+'.'+n.pcb_pin+'　→　'+n.series+'　→　'+n.gpio+'  (U1.'+n.U1_pin+')';
 by('trace').innerHTML=[['E1 采样列','#flex',pin(pins[q.s])],['E2 驱动行','#flex',pin(pins[q.x])],['E3-B 帧','#reader','槽位 '+v+' / 191　·　字节 '+q.offset+'–'+(q.offset+1)+'　·　小端 uint16'],['E4-A 记录','#wrist','序号 '+left[i][2]+'　·　左 '+left[i][1]+' ms　·　右 '+right[i][1]+' ms']].map(([n,u,t])=>'<div><a href="'+u+'">'+n+' ↗</a><span>'+t+'</span></div>').join('');
}
by('events').innerHTML=[1,2,3].map(i=>{const g=events.filter(e=>e[1]===i);return '<span>'+'<i></i>'.repeat(g.length)+'　'+['','开始','打标','结束'][i]+' '+g[0][0]+' ms</span>'}).join('');
function stop(){clearInterval(playing);playing=0;by('run').textContent='播放'}
by('run').onclick=()=>{
 if(playing){stop();return}
 by('run').textContent='暂停';
 if(+by('time').value===69)by('time').value=0;
 playing=setInterval(()=>{by('time').value=Number(by('time').value)+1;render();if(+by('time').value===69)stop()},100)
};
by('fixture').onchange=()=>{
 stop();const useTest=by('fixture').value==='fixture';[left,right]=useTest?fixture:touch;
 choice=cells.find(q=>q.row===(useTest?1:9)&&q.col===3);
 by('source').textContent=useTest?'原始合成帧中仅槽位 3 固定为 16，其他通道为零。':'模拟两个触点滑过指腹，数值未经压力标定。';render()
};
by('hand').onchange=render;
by('time').oninput=()=>{stop();render()};render();
function full(on){document.body.classList.toggle('full',on);by('wide').textContent=on?'返回导航':'放大视图'}
by('wide').onclick=()=>full(!document.body.classList.contains('full'));
window.addEventListener('keydown',e=>{if(e.key==='Escape')full(false)});
function route(){
 let [key,pos]=location.hash.slice(1).split('/');
 if(!Object.hasOwn(pages,key)&&!Object.hasOwn(panels,key))key='overview';
 const page=pages[key],name=page?page[1]:panels[key];
 document.title=name+' · FlexiTac 双指触觉系统';
 stop();full(false);
 for(const p of Object.keys(panels))by(p).hidden=key!==p;
 for(const a of by('nav').children){const on=a.textContent===name;a.classList.toggle('current',on);if(on){a.setAttribute('aria-current','page');by('nav').scrollLeft=a.offsetLeft-by('nav').offsetLeft-20}else a.removeAttribute('aria-current')}
 by('embed').hidden=!page;
 if(page){
 const allowed=['service','E1','E2','cut'];
 const src=page[0]+(allowed.includes(pos)?'#'+pos:'');
 const tabset=groups.find(g=>g.includes(key));
 by('sub').innerHTML=tabset.map(k=>'<a href="#'+k+'" class="'+(k===key?'on':'')+'">'+pages[k][2]+'</a>').join('');
 by('external').href=src;
 by('frame').title=page[2];
 if(by('frame').getAttribute('src')!==src){
    const fr=by('frame'),n=fr.cloneNode(false);n.src=src;fr.replaceWith(n);
 }
 }else by('frame').removeAttribute('src');
 window.scrollTo(0,0)
}
window.addEventListener('message',e=>{
 if(e.source!==by('frame').contentWindow||!Object.hasOwn(pages,e.data?.atlasPage))return;
 location.hash=e.data.atlasPage+(e.data.view?'/'+e.data.view:'')
});
window.addEventListener('hashchange',route);route();
})();
