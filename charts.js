/* 22 figures, sourced from the supplied workbook. All marks use that workbook's values. */
const CHARTS=window.CHART_DATA||[];
const NS='http://www.w3.org/2000/svg';
const C={ink:'#182E3C',muted:'#647987',rule:'#D8E2E5',paper:'#FFFFFF',navy:'#244B6B',teal:'#157A80',cyan:'#65A8B3',gold:'#BD9153',coral:'#C56E59',plum:'#86749B',sage:'#719782',blue:'#5286AE',pale:'#EDF3F4'};
const SERIES=[C.navy,C.teal,C.coral];
const PAL=[C.navy,C.teal,C.gold,C.coral,C.plum,C.sage,C.blue,C.cyan];
const F=[['all','全部 22 张'],['trend','产业链趋势'],['facets','细分节点'],['rank','岗位排名'],['donut','学历环图'],['strip','经验结构'],['column','年度柱图'],['salary','薪资分布'],['ordered','有序条图']];
let active='all';
function e(tag,attrs={},value){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n}
function add(p,tag,a={},v){const n=e(tag,a,v);p.append(n);return n}
function tx(p,x,y,v,size=13,color=C.ink,weight=400,anchor='start'){return add(p,'text',{x,y,fill:color,'font-size':size,'font-weight':weight,'text-anchor':anchor},v)}
function ln(p,x1,y1,x2,y2,color=C.rule,width=1,dash){return add(p,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,...(dash?{'stroke-dasharray':dash}:{})})}
function box(p,x,y,w,h,fill,rx=0,extra={}){return add(p,'rect',{x,y,width:w,height:h,rx,fill,...extra})}
function val(n,u){if(u==='%')return Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})+'%';if(n>=1000000)return (n/10000).toLocaleString('zh-CN',{maximumFractionDigits:1})+'万';if(n>=10000)return (n/10000).toLocaleString('zh-CN',{maximumFractionDigits:2})+'万';return Number(n).toLocaleString('zh-CN')}
function exactVal(r,u){return (r.method?.includes('估读')?'≈':'')+val(r.value,u)}
function short(s,n){return String(s).length>n?String(s).slice(0,n-1)+'…':String(s)}
function status(c){if(c.id===10)return '2 条精确 · 8 条估读';if(c.unit==='%')return '精确占比与源表整理值混合';return '按提供工作簿原值绘制'}
function frame(c,h,deck){const s=e('svg',{viewBox:'0 0 760 '+h,xmlns:NS,role:'img','aria-label':c.title+'：'+c.formName,style:'font-family:Microsoft YaHei,PingFang SC,Noto Sans CJK SC,sans-serif'});box(s,0,0,760,h,C.paper);tx(s,30,36,'FIG. '+String(c.id).padStart(2,'0')+'  /  '+c.formName,11,C.teal,700);tx(s,30,74,c.title,22,C.ink,700);tx(s,30,99,c.scope+'  /  '+c.measure+'  /  单位 '+c.unit,12,C.muted);ln(s,30,118,730,118);tx(s,30,151,deck,13,C.ink,600);ln(s,30,h-56,730,h-56);tx(s,30,h-30,'来源：用户提供的 22 图工作簿  ·  '+status(c),11,C.muted);return s}
function catRows(c){return [...new Set(c.rows.map(r=>r.category))]}
function by(c,cat,year){return c.rows.find(r=>r.category===cat&&r.year===year)}
function tick(s,x,y,year){tx(s,x,y,String(year),12,C.muted,600,'middle')}
function trend(c){
 const s=frame(c,520,'增长指数：2024 = 100；右侧直接标注 2026 年原值');
 const cats=catRows(c),years=[2024,2025,2026],top=200,bottom=389,xs=[77,333,565];
 [100,125,150,175,200].forEach(z=>{const y=bottom-(z-100)*1.71;ln(s,77,y,565,y,z===100?C.navy:C.rule,z===100?1.3:1);tx(s,64,y+4,String(z),11,C.muted,400,'end')});
 years.forEach((yr,i)=>tick(s,xs[i],411,yr));
 const labels=[];
 cats.forEach((cat,i)=>{const color=SERIES[i],base=by(c,cat,2024).value,points=years.map((yr,j)=>{const v=by(c,cat,yr).value;return [xs[j],bottom-((v/base*100)-100)*1.71]});
  add(s,'path',{d:'M'+points.map(p=>p.join(',')).join(' L'),fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});
  points.forEach(([x,y],j)=>{add(s,'circle',{cx:x,cy:y,r:j===2?5:4,fill:C.paper,stroke:color,'stroke-width':2.5})});
  labels.push({cat,color,end:points[2],value:by(c,cat,2026).value,index:by(c,cat,2026).value/base});
 });
 labels.sort((a,b)=>b.index-a.index).forEach((item,i)=>{const yy=243+i*61;ln(s,item.end[0]+6,item.end[1],579,yy+2,item.color,1.2);tx(s,585,yy,short(item.cat,11),11,item.color,700);tx(s,585,yy+19,val(item.value,c.unit),13,item.color,700)});
 tx(s,30,440,'注：线高表示相对增幅；规模比较请读取右侧 2026 原值。',11,C.muted);return s
}
function industry(name){const m=String(name).match(/（(.+)）/);return m?m[1]:'细分节点'}
function node(name){return String(name).replace(/（.+）/,'')}
function facets(c){
 const groups=[];catRows(c).forEach(cat=>{const g=industry(cat);let group=groups.find(x=>x.name===g);if(!group){group={name:g,cats:[]};groups.push(group)}group.cats.push(cat)});
 const h=232+groups.length*206,s=frame(c,h,'按产业链分为 3 个面板；各面板独立刻度，只在面板内比较柱高');
 groups.forEach((group,k)=>{const top=175+k*206,bottom=top+163,max=Math.max(...c.rows.filter(r=>group.cats.includes(r.category)).map(r=>r.value))*1.15;
  box(s,30,top,700,176,k%2?'#F5F8F8':'#F1F6F6',3);box(s,30,top,4,176,PAL[k],2);
  tx(s,49,top+30,group.name,14,C.ink,700);
  group.cats.forEach((cat,j)=>{const color=j===0?PAL[k]:C.coral;box(s,347+j*166,top+17,8,8,color,1);tx(s,361+j*166,top+25,short(node(cat),11),11,C.muted,600)});
  ln(s,62,bottom,694,bottom,'#AFC3C8',1.3);
  [2024,2025,2026].forEach((yr,yi)=>{const cx=166+yi*215;group.cats.forEach((cat,j)=>{const r=by(c,cat,yr),bh=Math.max(2,r.value/max*105),bx=cx+(j?14:-22);box(s,bx,bottom-bh,34,bh,j?C.coral:PAL[k],2);if(yi===2)tx(s,bx+17,bottom-bh-7,val(r.value,c.unit),11,j?C.coral:PAL[k],700,'middle')});tick(s,cx+10,bottom+22,yr)});
 });
 return s
}
function rank(c){
 const rows=[...c.rows].sort((a,b)=>b.value-a.value),rh=c.id===9?36:46,h=232+rows.length*rh,s=frame(c,h,c.id===9?'按岗位群占比降序；长尾类别也完整保留':'按招聘人数降序；≈ 表示像素刻度估读');
 const max=Math.max(...rows.map(r=>r.value)),x=290,w=321;rows.forEach((r,i)=>{const y=190+i*rh,color=i<3?[C.navy,C.teal,C.gold][i]:C.blue;tx(s,30,y+4,short(r.category,20),12,C.ink,i<3?700:400);box(s,x,y-10,w,15,C.pale,1);box(s,x,y-10,Math.max(2,w*r.value/max),15,color,1);tx(s,627,y+3,exactVal(r,c.unit),12,color,700);ln(s,30,y+rh-15,730,y+rh-15,'#ECF1F1')});return s
}
function donut(c){
 const rows=c.rows,sum=rows.reduce((a,r)=>a+r.value,0),s=frame(c,565,'构成占比 · 环图展示整体，右侧保留全部类别与原值'),cx=224,cy=318,R=112,r=67;let a=-Math.PI/2;
 rows.forEach((row,i)=>{const span=row.value/sum*Math.PI*2,b=a+span,col=PAL[i%PAL.length];if(span>0){const pt=(rr,ang)=>[cx+rr*Math.cos(ang),cy+rr*Math.sin(ang)],p1=pt(R,a),p2=pt(R,b),p3=pt(r,b),p4=pt(r,a);add(s,'path',{d:'M'+p1.join(' ')+' A'+R+' '+R+' 0 '+(span>Math.PI?1:0)+' 1 '+p2.join(' ')+' L'+p3.join(' ')+' A'+r+' '+r+' 0 '+(span>Math.PI?1:0)+' 0 '+p4.join(' ')+' Z',fill:col,stroke:'#fff','stroke-width':2})}a=b;
  const yy=217+i*42;box(s,423,yy-10,11,11,col,1);tx(s,447,yy,row.category,13,C.ink,500);tx(s,709,yy,val(row.value,'%'),14,col,700,'end');ln(s,423,yy+14,711,yy+14,'#EEF2F3')});
 const top=rows.reduce((a,b)=>a.value>b.value?a:b);tx(s,cx,316,top.category,16,C.muted,600,'middle');tx(s,cx,348,val(top.value,'%'),28,C.ink,700,'middle');tx(s,30,475,'注：原占比合计 '+val(sum,'%')+'；扇区仅按原占比合计作绘图归一，标注未改。',11,C.muted);return s
}
function strip(c){
 const rows=c.rows,sum=rows.reduce((a,r)=>a+r.value,0),h=455+rows.length*22,s=frame(c,h,'经验要求构成 · 主体类别强调，所有类别保留原占比');
 const left=36,top=217,w=680,barH=55;let pos=left;rows.forEach((r,i)=>{const bw=w*r.value/sum;if(bw>0){box(s,pos,top,bw,barH,PAL[i%PAL.length],0,{stroke:'#fff','stroke-width':2});if(bw>65)tx(s,pos+bw/2,top+33,val(r.value,'%'),13,'#fff',700,'middle')}pos+=bw});
 rows.forEach((r,i)=>{const col=i%2,row=Math.floor(i/2),x=40+col*338,y=314+row*45,color=PAL[i%PAL.length];box(s,x,y-11,11,11,color,1);tx(s,x+19,y,r.category,13,C.ink,500);tx(s,x+292,y,val(r.value,'%'),13,color,700,'end')});
 tx(s,30,h-83,'注：原占比合计 '+val(sum,'%')+'；仅绘图分段按合计归一，文字显示源表原值。',11,C.muted);return s
}
function column(c){
 const s=frame(c,490,'年度岗位需求 · 2026 年为 2025 年的 3.93 倍'),rows=[...c.rows].sort((a,b)=>a.year-b.year),max=16000,base=405;
 [0,4000,8000,12000,16000].forEach(n=>{const y=base-(n/max)*205;ln(s,85,y,695,y,n===0?C.navy:C.rule,n===0?1.2:1);tx(s,73,y+4,n?val(n,'人'):'0',11,C.muted,400,'end')});
 rows.forEach((r,i)=>{const x=159+i*205,bh=r.value/max*205,color=i===2?C.coral:i===1?C.teal:C.navy;box(s,x,base-bh,88,bh,color,2);tx(s,x+44,base-bh-12,val(r.value,'人'),15,color,700,'middle');tick(s,x+44,432,r.year)});
 return s
}
const salaryOrder=['3千元以下/月','3千-5千元/月','5千-8千元/月','8千-1万元/月','1万-1.5万元/月','1.5万-2万元/月','2万-3万元/月'];
function salShort(t){return t.replace('元以下/月','以下').replace('元/月','').replace('万元/月','万').replace('千-','千–').replace('万-','万–')}
function salary(c){
 const rows=[...c.rows].sort((a,b)=>salaryOrder.indexOf(a.category)-salaryOrder.indexOf(b.category)),s=frame(c,550,'薪资区间依金额排序；暖色突出需求最集中的区间'),base=409,max=60,slot=640/rows.length;
 [0,20,40,60].forEach(n=>{const y=base-n/max*192;ln(s,63,y,713,y,n?C.rule:C.navy,n?1:1.2);tx(s,52,y+4,n+'%',11,C.muted,400,'end')});
 rows.forEach((r,i)=>{const x=78+slot*i,bw=Math.min(67,slot*.62),bh=r.value/max*192,color=r.value===Math.max(...rows.map(x=>x.value))?C.coral:i%2?C.teal:C.navy;box(s,x,base-bh,bw,bh,color,2);tx(s,x+bw/2,base-bh-9,val(r.value,'%'),12,color,700,'middle');tx(s,x+bw/2,base+23,short(salShort(r.category),8),10,C.ink,600,'middle')});
 tx(s,30,471,'三张岗位薪资图保持相同纵轴上限 60%，便于跨岗位比较柱高。',11,C.muted);return s
}
const educationOrder=['初中','高中及以下','中专','专科','本科','硕士','博士'];
const experienceOrder=['在校','应届','不限','1-3年','3-5年','5-10年','10年以上'];
function ordered(c){
 const order=c.measure.includes('学历')?educationOrder:experienceOrder,rows=[...c.rows].sort((a,b)=>order.indexOf(a.category)-order.indexOf(b.category)),rh=48,h=238+rows.length*rh,s=frame(c,h,c.measure.includes('学历')?'按学历层次排列；比较相邻层次的需求差异':'按经验要求排列；重点看不限、应届和 1–3 年');
 const max=60,x=202,w=440;rows.forEach((r,i)=>{const y=188+i*rh,color=r.value===Math.max(...rows.map(x=>x.value))?C.coral:r.category==='专科'||r.category==='不限'?C.teal:C.navy;tx(s,30,y+4,r.category,13,C.ink,r.value===Math.max(...rows.map(x=>x.value))?700:500);box(s,x,y-12,w,19,C.pale,2);box(s,x,y-12,Math.max(2,w*r.value/max),19,color,2);tx(s,655,y+4,val(r.value,'%'),13,color,700);ln(s,30,y+rh-17,730,y+rh-17,'#EEF2F3')});tx(s,30,h-81,'统一刻度：0–60%；数值标签保留源表精度。',11,C.muted);return s
}
function draw(c){switch(c.chartType){case 'trend':return trend(c);case 'facets':return facets(c);case 'rank':return rank(c);case 'donut':return donut(c);case 'strip':return strip(c);case 'column':return column(c);case 'salary':return salary(c);case 'ordered':return ordered(c);default:return frame(c,300,'数据待核对')}}
function download(svg,c){const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='图'+c.id+'-优化.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function preview(svg,c){const d=document.querySelector('#chart-preview');d.querySelector('h2').textContent=c.title;d.querySelector('.preview-graphic').replaceChildren(svg.cloneNode(true));d.showModal()}
function render(){
 const holder=document.querySelector('#comparisons');holder.replaceChildren();
 CHARTS.filter(c=>active==='all'||c.chartType===active).forEach(c=>{
  const section=document.createElement('section');section.className='comparison';
  const head=document.createElement('div');head.className='comparison-head';const h=document.createElement('div');const no=document.createElement('span');no.className='chart-no';no.textContent='FIGURE '+String(c.id).padStart(2,'0')+' / 22';const title=document.createElement('h3');title.textContent=c.title;const sub=document.createElement('p');sub.textContent='原报告第 '+c.page+' 页 · '+c.scope+' · '+c.measure;h.append(no,title,sub);head.append(h);const badge=document.createElement('span');badge.className='badge';badge.textContent=status(c);head.append(badge);section.append(head);
  const table=document.createElement('table');table.className='compare-table';table.innerHTML='<thead><tr><th scope="col">原报告图表</th><th scope="col">重新设计的图表</th></tr></thead>';
  const tr=document.createElement('tr'),old=document.createElement('td'),newer=document.createElement('td');old.innerHTML='<div class="original-wrap"><img loading="lazy"></div><div class="chart-footer"><span>原报告截取 · 用于视觉对照</span></div>';const img=old.querySelector('img');img.src=c.original;img.alt='原报告图 '+c.id+'：'+c.title;newer.className='optimized';const svg=draw(c);newer.append(svg);const foot=document.createElement('div');foot.className='chart-footer';const label=document.createElement('span');label.textContent=c.formName;const zoom=document.createElement('button');zoom.textContent='放大查看';zoom.onclick=()=>preview(svg,c);const save=document.createElement('button');save.textContent='下载 SVG';save.onclick=()=>download(svg,c);foot.append(label,zoom,save);newer.append(foot);tr.append(old,newer);const tbody=document.createElement('tbody');tbody.append(tr);table.append(tbody);section.append(table);
  const explanation=document.createElement('div');explanation.className='explain';const b=document.createElement('strong');b.textContent='设计说明　';explanation.append(b,document.createTextNode(c.design));const source=document.createElement('div');source.className='source-method';source.textContent='源表主推：'+c.recommendation+' · '+(c.sourceNote||'完整三年序列；数值见工作簿');explanation.append(source);section.append(explanation);holder.append(section)
 });
}
const filters=document.querySelector('#filters');F.forEach(([key,label])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{active=key;[...filters.children].forEach(x=>x.classList.toggle('active',x===b));render()};if(key==='all')b.classList.add('active');filters.append(b)});
document.querySelector('#preview-close').onclick=()=>document.querySelector('#chart-preview').close();
render();
