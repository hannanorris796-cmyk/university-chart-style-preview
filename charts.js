/* Report figures: direct labels, truthful scales, and a restrained multicolour palette. */
const CHARTS = window.CHART_DATA || [];
const NS = 'http://www.w3.org/2000/svg';
const P = {
  ink:'#203748', muted:'#657785', rule:'#DCE5E9', paper:'#FFFFFF',
  navy:'#244F72', blue:'#4E83AE', teal:'#2B8988', coral:'#C86E56',
  gold:'#C39A43', violet:'#8175A6', green:'#6A9A78', rose:'#AA7890'
};
const HUES = [P.navy,P.coral,P.teal,P.gold,P.violet,P.green,P.rose];
const YEARS = [P.blue,P.teal,P.coral];
const FILTERS = [['all','全部 23 张'],['smallCards','年度分面'],['reportTable','年度并排横条'],['latestRank','节点排名'],['grouped','年度分组柱'],['rankColumns','岗位结构'],['rank','分类排名'],['composition','学历构成'],['dot','经验构成'],['salary','薪资区间'],['single','单项趋势']];
let active = 'all';

function el(tag,attrs={},content) {
  const node=document.createElementNS(NS,tag);
  Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));
  if(content!==undefined) node.textContent=String(content);
  return node;
}
function add(root,tag,attrs={},content){const node=el(tag,attrs,content);root.append(node);return node}
function text(root,x,y,value,size=13,color=P.ink,weight=400,anchor='start'){
  return add(root,'text',{x,y,fill:color,'font-size':size,'font-weight':weight,'text-anchor':anchor},value);
}
function line(root,x1,y1,x2,y2,color=P.rule,width=1){
  return add(root,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width});
}
function rect(root,x,y,w,h,color,rx=0,extra={}){
  return add(root,'rect',{x,y,width:w,height:h,fill:color,rx,...extra});
}
function fmt(value,unit){
  if(value===null||value===undefined||value==='')return '未提供';
  const n=Number(value);
  if(unit==='%')return n.toLocaleString('zh-CN',{maximumFractionDigits:1})+'%';
  if(Math.abs(n)>=10000)return (n/10000).toLocaleString('zh-CN',{maximumFractionDigits:1})+'万';
  return n.toLocaleString('zh-CN',{maximumFractionDigits:1});
}
function status(c){
  const s=String(c.dataStatus);
  if(s.includes('估读'))return '原图估读 · 样式试验';
  if(s.includes('约数'))return '正文约数';
  if(c.unit==='%')return '图例读取 · 样本量缺失';
  return '图中标签读取';
}
function short(s,n=18){return String(s).length>n?String(s).slice(0,n-1)+'…':String(s)}
function ordered(c){
  const rows=[...c.rows];
  if(c.sort==='descending')rows.sort((a,b)=>Number(b.value)-Number(a.value));
  if(c.sort==='configured')rows.sort((a,b)=>c.categoryOrder.indexOf(a.category)-c.categoryOrder.indexOf(b.category));
  return rows;
}
function years(c){return [...new Set(c.rows.map(r=>r.year))].sort()}
function categories(c){return [...new Set(c.rows.map(r=>r.category))]}
function value(c,cat,year){return c.rows.find(r=>r.category===cat&&r.year===year)?.value}
function chart(c,h,deck){
  const svg=el('svg',{viewBox:'0 0 760 '+h,xmlns:NS,role:'img','aria-label':c.title+'优化图',style:'font-family:Noto Sans CJK SC,Microsoft YaHei,PingFang SC,sans-serif'});
  rect(svg,0,0,760,h,P.paper);
  rect(svg,30,27,5,60,HUES[(c.id-1)%HUES.length],2);
  text(svg,48,42,'FIG. '+String(c.id).padStart(2,'0')+' / RESEARCH GRAPHIC',11,P.muted,700);
  text(svg,48,75,c.title,23,P.ink,700);
  text(svg,48,100,c.scope+'  ·  '+c.measure+'  ·  单位：'+c.unit,12,P.muted);
  line(svg,30,118,730,118);
  text(svg,30,148,deck,14,P.ink,600);
  line(svg,30,h-51,730,h-51);
  text(svg,30,h-29,'数据：示例项目数据整理表   /   '+status(c),11,P.muted);
  return svg;
}
function yearLegend(svg,ys,y=171){
  ys.forEach((yr,i)=>{rect(svg,30+i*112,y-9,12,12,YEARS[i],2);text(svg,49+i*112,y+2,yr,12,P.muted,600)});
}
function grid(svg,top,bottom,max,left=52,right=711,steps=4,unit=''){
  for(let i=0;i<=steps;i++){
    const y=bottom-(bottom-top)*i/steps;
    line(svg,left,y,right,y,i===0?'#B8C8CF':'#E9EFF1',i===0?1.3:1);
    if(unit==='%')text(svg,left-7,y+4,String(Math.round(max*i/steps)),11,P.muted,400,'end');
  }
}
function annualPanels(c,cols){
  const cats=categories(c),ys=years(c),rows=Math.ceil(cats.length/cols);
  const panelH=cols===3?292:205,top=184,h=top+rows*panelH+72;
  const svg=chart(c,h,'每个分面使用独立刻度；跨类别请按标注数值比较');
  const gap=13,panelW=(700-gap*(cols-1))/cols;
  cats.forEach((cat,i)=>{
    const col=i%cols,row=Math.floor(i/cols),x=30+col*(panelW+gap),y=top+row*panelH;
    const color=HUES[i%HUES.length],values=ys.map(yr=>Number(value(c,cat,yr))||0);
    const max=Math.max(...values)*1.16||1;
    rect(svg,x,y,panelW,panelH-13,'#F5F8F9',4);
    rect(svg,x,y,4,panelH-13,color,2);
    text(svg,x+16,y+27,short(cat,cols===3?13:20),cols===3?12:13,P.ink,700);
    const base=y+panelH-49,barTop=y+63,barH=base-barTop;
    values.forEach((v,j)=>{
      const bw=cols===3?39:44,bx=x+34+j*((panelW-68)/3),bh=barH*v/max;
      rect(svg,bx,base-bh,bw,bh,color,2,{opacity:[0.34,0.62,1][j]});
      text(svg,bx+bw/2,base-bh-8,fmt(v,c.unit),cols===3?11:12,color,j===2?700:500,'middle');
      text(svg,bx+bw/2,base+21,String(ys[j]),11,P.muted,500,'middle');
    });
    line(svg,x+16,base,x+panelW-16,base,'#C6D3D9');
  });
  return svg;
}
function annualRows(c){
  const cats=categories(c),ys=years(c),rh=97,h=216+cats.length*rh,svg=chart(c,h,'三年并排横条 · 全部类别共用同一数值刻度');
  yearLegend(svg,ys,174);
  const max=Math.max(...c.rows.map(r=>Number(r.value)||0))||1,x0=274,w=365;
  cats.forEach((cat,i)=>{
    const y=205+i*rh;
    text(svg,30,y+27,short(cat,20),12,P.ink,600);
    ys.forEach((yr,j)=>{
      const v=value(c,cat,yr),n=Number(v)||0,yy=y+j*23;
      rect(svg,x0,yy-11,w,14,'#F0F4F5',2);
      if(v!==null&&v!==undefined)rect(svg,x0,yy-11,Math.max(2,w*n/max),14,YEARS[j],2);
      text(svg,648,yy+1,fmt(v,c.unit),11,YEARS[j],700);
    });
    line(svg,30,y+rh-15,730,y+rh-15,'#E8EFF1');
  });
  return svg;
}
function grouped(c){
  const cats=categories(c),ys=years(c),n=cats.length,h=n>3?646:508;
  const svg=chart(c,h,'同一类别并列比较三个年份的原始数值');
  yearLegend(svg,ys,177);
  const top=210,bottom=h-126,left=52,right=718,max=Math.max(...c.rows.map(r=>Number(r.value)||0))*1.14||1;
  grid(svg,top,bottom,max,left,right);
  const groupW=(right-left)/n,barW=n>3?22:42;
  cats.forEach((cat,i)=>{
    const gx=left+i*groupW,center=gx+groupW/2;
    ys.forEach((yr,j)=>{
      const v=Number(value(c,cat,yr))||0,bh=(bottom-top)*v/max,bx=center+(j-1)*(barW+3)-barW/2;
      rect(svg,bx,bottom-bh,barW,bh,YEARS[j],2);
      if(n<=3||j===2)text(svg,bx+barW/2,bottom-bh-9,fmt(v,c.unit),11,YEARS[j],700,'middle');
    });
    const label=short(cat,n>3?8:13);
    text(svg,center,bottom+25,label,n>3?10:12,P.ink,600,'middle');
  });
  if(n>3)text(svg,30,h-79,'注：2024、2025 数值以柱高比较；2026 数值直接标注。',11,P.muted);
  return svg;
}
function latestRank(c){
  const ys=years(c),last=ys.at(-1),cats=categories(c).sort((a,b)=>Number(value(c,b,last)||0)-Number(value(c,a,last)||0));
  const rh=61,h=222+cats.length*rh,svg=chart(c,h,last+' 年细分节点招聘规模排名');
  const max=Math.max(...cats.map(cat=>Number(value(c,cat,last))||0))||1;
  cats.forEach((cat,i)=>{
    const y=188+i*rh,color=HUES[i%HUES.length],v=Number(value(c,cat,last))||0;
    text(svg,30,y+4,short(cat,18),12,P.ink,i===0?700:500);
    const old=Number(value(c,cat,ys[0]))||0;
    text(svg,30,y+24,ys[0]+' '+fmt(old,c.unit),11,P.muted);
    rect(svg,276,y-11,348,20,'#EFF3F5',2);
    rect(svg,276,y-11,Math.max(3,348*v/max),20,color,2);
    text(svg,639,y+5,fmt(v,c.unit),13,color,700);
    line(svg,30,y+rh-15,730,y+rh-15,'#EDF1F2');
  });
  return svg;
}
function rankColumns(c){
  const rows=ordered(c),other=rows.find(r=>r.category==='其他'),named=rows.filter(r=>r.category!=='其他');
  const per=Math.ceil(named.length/2),rh=49,h=222+per*rh+56,svg=chart(c,h,'岗位结构按原图占比排序；“其他”单独列示');
  const max=Math.max(...named.map(r=>Number(r.value)||0))||1;
  named.forEach((r,i)=>{
    const col=Math.floor(i/per),row=i%per,x=30+col*356,y=185+row*rh,v=Number(r.value)||0;
    const color=i===0?P.coral:(col===0?P.navy:P.teal);
    text(svg,x,y,short(r.category,15),11,P.ink,i===0?700:500);
    rect(svg,x,y+10,292,10,'#EDF2F3',2);
    rect(svg,x,y+10,Math.max(2,292*v/max),10,color,2);
    text(svg,x+318,y+20,fmt(v,'%'),12,color,700,'end');
  });
  if(other)text(svg,30,h-78,'其他岗位  '+fmt(other.value,'%')+'  ·  未将四舍五入后的比例重新归一化',11,P.muted);
  return svg;
}
function rank(c){
  const rows=ordered(c),rh=44,h=220+rows.length*rh,svg=chart(c,h,'岗位招聘量按规模由高到低排列');
  const max=Math.max(...rows.map(r=>Number(r.value)||0))||1;
  rows.forEach((r,i)=>{
    const y=187+i*rh,v=r.value===null?null:Number(r.value),color=i<3?HUES[i]:P.blue;
    text(svg,30,y+4,short(r.category,20),12,P.ink,i<3?700:400);
    rect(svg,282,y-10,335,19,'#EFF3F5',2);
    if(v!==null)rect(svg,282,y-10,Math.max(2,335*v/max),19,color,2);
    text(svg,628,y+5,fmt(v,c.unit),12,color,700);
    line(svg,30,y+rh-17,730,y+rh-17,'#EDF1F2');
  });
  return svg;
}
function composition(c){
  const rows=ordered(c),h=516,svg=chart(c,h,'学历要求占比 · 环图展示整体构成，右侧保留精确原值');
  const lead=rows.reduce((a,b)=>Number(b.value)>Number(a.value)?b:a,rows[0]);
  const sum=rows.reduce((a,r)=>a+(Number(r.value)||0),0),cx=242,cy=314,outer=126,inner=77;
  let angle=-Math.PI/2;
  const point=(radius,a)=>[cx+radius*Math.cos(a),cy+radius*Math.sin(a)];
  rows.forEach((r,i)=>{
    const v=Number(r.value)||0,span=v/sum*Math.PI*2,end=angle+span;
    if(span>0){
      const [x1,y1]=point(outer,angle),[x2,y2]=point(outer,end);
      const [x3,y3]=point(inner,end),[x4,y4]=point(inner,angle);
      const d=['M',x1,y1,'A',outer,outer,0,span>Math.PI?1:0,1,x2,y2,'L',x3,y3,'A',inner,inner,0,span>Math.PI?1:0,0,x4,y4,'Z'].join(' ');
      add(svg,'path',{d,fill:HUES[i%HUES.length],stroke:P.paper,'stroke-width':2});
    }
    angle=end;
  });
  text(svg,cx,304,lead.category,17,P.muted,600,'middle');
  text(svg,cx,340,fmt(lead.value,'%'),31,P.ink,700,'middle');
  rows.forEach((r,i)=>{
    const y=221+i*40,color=HUES[i%HUES.length];
    rect(svg,431,y-11,15,15,color,2);
    text(svg,459,y+2,r.category,14,P.ink,500);
    text(svg,708,y+2,fmt(r.value,'%'),15,color,700,'end');
    line(svg,431,y+13,711,y+13,'#EEF2F3');
  });
  text(svg,30,458,'原图分类合计 '+fmt(sum,'%')+'；扇区面积按分类合计绘制，标签保持原值。',11,P.muted);
  return svg;
}
function dot(c){
  const rows=ordered(c),h=590,svg=chart(c,h,'经验要求占比 · 百分格展示结构，旁列精确原值');
  const counts=rows.map(r=>Math.max(0,Math.floor(Number(r.value)||0)));
  const cells=[];
  counts.forEach((count,i)=>{for(let j=0;j<count&&cells.length<100;j++)cells.push(i)});
  while(cells.length<100)cells.push(-1);
  const size=20,gap=5,x0=77,y0=205;
  cells.forEach((index,k)=>{
    const col=k%10,row=Math.floor(k/10),color=index<0?'#E6ECEE':HUES[index%HUES.length];
    rect(svg,x0+col*(size+gap),y0+row*(size+gap),size,size,color,2);
  });
  rows.forEach((r,i)=>{
    const y=213+i*43,color=HUES[i%HUES.length];
    rect(svg,421,y-11,15,15,color,2);
    text(svg,449,y+2,r.category,14,P.ink,500);
    text(svg,711,y+2,fmt(r.value,'%'),15,color,700,'end');
    line(svg,421,y+14,711,y+14,'#EEF2F3');
  });
  const sum=rows.reduce((a,r)=>a+(Number(r.value)||0),0);
  text(svg,30,530,'每格代表 1%；不足 1% 仅在右侧列值。原图分类合计 '+fmt(sum,'%')+'。',11,P.muted);
  return svg;
}
function salaryLabel(s){
  return s.replace('千元以下/月','千以下').replace('千-','–').replace('千元/月','千').replace('万元/月','万').replace('万-','万–').replace('元/月','');
}
function salary(c){
  const rows=ordered(c),n=rows.length,h=522,svg=chart(c,h,'薪资区间按金额从低到高，突出需求最集中的区间');
  const modal=Math.max(...rows.map(r=>Number(r.value)||0)),max=Math.max(40,modal)*1.16,top=207,bottom=408;
  grid(svg,top,bottom,max,50,718,4,'%');
  const slot=650/n,bw=Math.min(63,slot*.64);
  rows.forEach((r,i)=>{
    const v=Number(r.value)||0,cx=63+slot*(i+.5),bh=(bottom-top)*v/max,color=v===modal?P.coral:[P.blue,P.navy,P.teal,P.green,P.gold,P.violet,P.rose][i%7];
    rect(svg,cx-bw/2,bottom-bh,bw,bh,color,3);
    text(svg,cx,bottom-bh-10,fmt(v,'%'),13,color,700,'middle');
    text(svg,cx,bottom+28,short(salaryLabel(r.category),9),10,P.ink,600,'middle');
  });
  text(svg,30,470,'薪资单位：元 / 月   ·   分类沿用原报告口径，样本量未提供',11,P.muted);
  return svg;
}
function single(c){
  const rows=[...c.rows].sort((a,b)=>a.year-b.year),h=454,svg=chart(c,h,'三个年份的岗位需求量变化；数值为正文约数');
  const values=rows.map(r=>Number(r.value)||0),max=Math.max(...values)*1.18,top=190,bottom=365,left=120,right=645;
  grid(svg,top,bottom,max,left,right,3);
  const points=rows.map((r,i)=>[left+i*(right-left)/2,bottom-(bottom-top)*values[i]/max]);
  add(svg,'path',{d:'M '+points.map(p=>p.join(' ')).join(' L '),fill:'none',stroke:P.navy,'stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round'});
  points.forEach(([x,y],i)=>{
    add(svg,'circle',{cx:x,cy:y,r:8,fill:i===2?P.coral:P.paper,stroke:i===2?P.coral:P.navy,'stroke-width':4});
    text(svg,x,y-19,'约 '+fmt(rows[i].value,c.unit),15,i===2?P.coral:P.navy,700,'middle');
    text(svg,x,bottom+33,rows[i].year,12,P.ink,600,'middle');
  });
  return svg;
}
function chartSvg(c){
  switch(c.chartType){
    case 'smallCards':return annualPanels(c,3);
    case 'reportTable':return annualRows(c);
    case 'grouped':return grouped(c);
    case 'latestRank':return latestRank(c);
    case 'rankColumns':return rankColumns(c);
    case 'rank':return rank(c);
    case 'composition':return composition(c);
    case 'dot':return dot(c);
    case 'salary':return salary(c);
    case 'single':return single(c);
    default:return grouped(c);
  }
}
function download(svg,c){
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='chart-'+String(c.id).padStart(2,'0')+'-optimized.svg';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function designNote(c){
  switch(c.chartType){
    case 'smallCards':return '用独立分面的年度柱图显示类别内部变化；分面刻度独立，跨类别比较请直接读取数值。';
    case 'reportTable':return '三年数据在同一类别内并排，所有横条共用数值刻度，便于同时看年份变化与类别差异。';
    case 'grouped':return '按类别并列放置三个年度，柱形从零基线开始，直接标注最新年份数值。';
    case 'latestRank':return '按最新年份招聘规模排序，并在同一行保留早期年份数值，方便核对变化。';
    case 'rankColumns':
    case 'rank':return '按规模排序并直接标出原值；长岗位名称采用横向布局。';
    case 'composition':return '学历类别构成适合环图；扇区显示整体结构，旁列保留每类精确占比，小占比不会因扇区窄而消失。';
    case 'dot':return '经验类别构成采用百分格，每格代表 1%；不足 1% 的类别只在右侧精确数值中体现，不作虚假的整格。';
    case 'salary':return '按薪资区间由低到高排列柱形，突出需求最集中的区间，同时保留低占比区间的直接标签。';
    case 'single':return '用单条时间线呈现三个年份，并将正文约数直接标在点位旁。';
    default:return '保留原始数值和统计口径，使用直接标注降低读图负担。';
  }
}
function render(){
  const target=document.getElementById('comparisons');target.replaceChildren();
  CHARTS.filter(c=>active==='all'||c.chartType===active).forEach(c=>{
    const section=document.createElement('section');section.className='comparison';
    const head=document.createElement('div');head.className='comparison-head';
    const title=document.createElement('div');
    title.innerHTML='<span class="chart-no">FIGURE '+String(c.id).padStart(2,'0')+' / 23</span><h3></h3><p></p>';
    title.querySelector('h3').textContent=c.title;
    title.querySelector('p').textContent='原报告第 '+c.page+' 页 · '+c.scope+' · '+c.measure;
    head.append(title);
    const badge=document.createElement('span');badge.className='badge';badge.textContent=status(c);head.append(badge);section.append(head);
    const table=document.createElement('table');table.className='compare-table';
    table.innerHTML='<thead><tr><th scope="col">优化之前的图表样式</th><th scope="col">优化之后的图表样式</th></tr></thead>';
    const tr=document.createElement('tr'),old=document.createElement('td'),newer=document.createElement('td');
    old.innerHTML='<div class="original-wrap"><img loading="lazy"></div><div class="chart-footer"><span>原报告图表 · 保留原图</span></div>';
    old.querySelector('img').src=c.original;old.querySelector('img').alt='原报告图 '+c.id+'：'+c.title;
    newer.className='optimized';const svg=chartSvg(c);newer.append(svg);
    const foot=document.createElement('div');foot.className='chart-footer';
    const note=document.createElement('span');note.textContent='高校研究报告主题 · 可下载矢量图';
    const zoom=document.createElement('button');zoom.textContent='放大查看';zoom.onclick=()=>openPreview(svg,c);
    const button=document.createElement('button');button.textContent='下载 SVG';button.onclick=()=>download(svg,c);
    foot.append(note,zoom,button);newer.append(foot);
    tr.append(old,newer);const tbody=document.createElement('tbody');tbody.append(tr);table.append(tbody);section.append(table);
    const explanation=document.createElement('div');explanation.className='explain';
    const strong=document.createElement('strong');strong.textContent='设计说明　';explanation.append(strong,document.createTextNode(designNote(c)));
    if(c.reference){
      const ref=document.createElement('div');ref.className='reference-link';
      const a=document.createElement('a');a.href=c.reference.image;a.target='_blank';a.rel='noopener';
      const referenceLabel=c.chartType==='smallCards'?'年度比较案例（改为分面）':c.chartType==='reportTable'?'年度比较案例（改为横向）':'图形形式参考';
      a.textContent=referenceLabel+'：'+c.reference.chart+' · PDF 第 '+c.reference.pdfPage+' 页';
      ref.append(a,document.createTextNode('  ·  '+c.reference.match+'；'+c.reference.adaptation));
      explanation.append(ref);
    }else if(c.chartType==='dot'){
      const ref=document.createElement('div');ref.className='reference-link';
      const a=document.createElement('a');a.href='https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md#part-to-whole';
      a.target='_blank';a.rel='noopener';a.textContent='图形选型参考：Financial Times Visual Vocabulary · Gridplot';
      ref.append(a,document.createTextNode('  ·  暂未找到同型高校商业报告案例，不作虚假对应。'));
      explanation.append(ref);
    }
    section.append(explanation);target.append(section);
  });
}
function openPreview(svg,c){
  const dialog=document.getElementById('chart-preview');
  dialog.querySelector('h2').textContent=c.title;
  const holder=dialog.querySelector('.preview-graphic');holder.replaceChildren(svg.cloneNode(true));
  dialog.showModal();
}
const filters=document.getElementById('filters');
FILTERS.forEach(([key,label])=>{
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>{active=key;[...filters.children].forEach(x=>x.classList.toggle('active',x===b));render()};
  if(key==='all')b.classList.add('active');filters.append(b);
});
document.getElementById('preview-close').onclick=()=>document.getElementById('chart-preview').close();
render();
