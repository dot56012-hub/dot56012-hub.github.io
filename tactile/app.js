(()=>{
'use strict';
const by=id=>document.getElementById(id);
const pages={
 minib:['review01/index.html?v=jlc02#line','指尖装配','腕侧走线'],fit:['fit.html','历史版本','旧指框'],
 finger:['review01/index.html?v=jlc02#finger','指尖装配','E3-F 装配'],flex:['review01/index.html?v=jlc02#flex','E1 / E2 软板','插舌退铜'],
 reader:['review01/index.html?v=jlc02#reader','E3 读板','E3-E 贴装'],reader3d:['review01/index.html?v=jlc02#line','E3 读板','插座位置'],wiring:['E3B/harness.html','历史版本','B 版线束'],oldb:['E3B/E3_review.html','历史版本','B 版板图'],old3d:['E3B/E3_3D.html','历史版本','B 版三维'],
 wrist:['review01/index.html?v=jlc02#wrist','E4 记录器','装配检查'],wristcad:['E4/E4_review.html','历史版本','E4-A 旧卡座'],
 s1:['viewer/S1_3D.html','历史版本','S1 旧指尖'],legacy:['E3/E3_review.html','历史版本','E3-A 差分板'],legacy3d:['E3/E3_3D.html','历史版本','E3-A 装配']
};
const panels={overview:'总览',replay:'信号回放',files:'资料库',history:'历史版本'};
const groups=[['finger','minib','flex'],['reader','reader3d'],['oldb','old3d','wiring','fit'],['wrist'],['wristcad'],['s1','legacy','legacy3d']];
const shelf=[
 ['装配检查',[['带齿指体','#finger'],['插头与护罩','#minib'],['软板配合','#flex'],['读板方向','#reader'],['腕板方向','#wrist']]],
 ['接口与记录',[['信号回放','#replay'],['E4-B 系统卡记录','#wrist']]]];
const archive=[['E4-A　旧卡座版，勿下单',[['E4-A 三维原型','#wristcad'],['E4 原理图','E4/docs/E4.pdf'],['E4 针序','E4/pins.csv']]],['E3-D　双口旧版',[['旧板图','E3D/E3_review.html'],['旧装配','E3D/E3_3D.html']]],['F1　退铜前的旧版',[['旧折弯模型','FPC/FPC_3D.html'],['旧版展开','FPC/FPC_review.html']]],['E3-B　JST 旧线束',[['板图','#oldb'],['三维','#old3d'],['线序','#wiring'],['旧指框','#fit'],['原工程','KiCad-S2.zip']]],['S1　结构提案',[['手持与电动版对照','#s1']]],['E3-A　RS-485',[['读板与布线','#legacy'],['早期装配','#legacy3d'],['原理图','E3/docs/E3.pdf'],['旧针表','E3/pinmap.csv']]]];
function list(id,groups){by(id).innerHTML=groups.map(([name,links])=>'<div><b>'+name+'</b><div>'+links.map(([k,u])=>'<a href="'+u+'" '+(u.endsWith('.csv')?'download':u.includes('.pdf')?'target="_blank" rel="noopener"':'')+'>'+k+(u.startsWith('#')?' →':(u.endsWith('.pdf')||u.endsWith('.html'))?' ↗':' ↓')+'</a>').join('')+'</div></div>').join('')}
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
 by('trace').innerHTML=[['E1 采样列','#flex',pin(pins[q.s])],['E2 驱动行','#flex',pin(pins[q.x])],['E3-E 帧','#reader','槽位 '+v+' / 191　·　字节 '+q.offset+'–'+(q.offset+1)+'　·　小端 uint16'],['E4-B 记录','#wrist','序号 '+left[i][2]+'　·　左 '+left[i][1]+' ms　·　右 '+right[i][1]+' ms']].map(([n,u,t])=>'<div><a href="'+u+'">'+n+' ↗</a><span>'+t+'</span></div>').join('');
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