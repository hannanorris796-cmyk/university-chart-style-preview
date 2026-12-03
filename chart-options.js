/* Reusable ECharts templates. Data lives in charts-data.js; colors live in theme.js. */
(function () {
  const T = window.REPORT_THEME;
  const years = [2024, 2025, 2026];
  const salaryOrder = ['3千元以下/月','3千-5千元/月','5千-8千元/月','8千-1万元/月','1万-1.5万元/月','1.5万-2万元/月','2万-3万元/月'];
  const educationOrder = ['初中','高中及以下','中专','专科','本科','博士'];
  const experienceOrder = ['在校','应届','不限','1-3年','3-5年','5-10年','10年以上'];
  const palette = family => family === 'mycos' ? T.mycos : T.newJincheng;
  const fmt = (v, unit) => unit === '%' ? `${Number(v).toLocaleString('zh-CN',{maximumFractionDigits:2})}%` : Number(v).toLocaleString('zh-CN',{maximumFractionDigits:2});
  const short = s => String(s).replace(/（.*?）/g,'').replace('智能网联新能源汽车','新能源汽车').replace('人工智能产业','人工智能');
  const axis = {axisLine:{lineStyle:{color:'#AEBEC8'}},axisTick:{show:false},axisLabel:{color:T.muted,fontSize:11},splitLine:{lineStyle:{color:T.grid,type:'solid'}}};
  const base = (family,unit) => ({
    backgroundColor:T.paper, animation:false, color:palette(family),
    textStyle:{fontFamily:T.font,color:T.ink,fontSize:12},
    aria:{enabled:true,decals:{show:false}},
    tooltip:{trigger:'axis',axisPointer:{type:'shadow'},backgroundColor:'#fff',borderColor:T.grid,textStyle:{color:T.ink,fontFamily:T.font},valueFormatter:v=>fmt(v,unit)},
    legend:{top:7,right:16,itemWidth:11,itemHeight:11,textStyle:{color:T.muted,fontSize:11,fontFamily:T.font}},
    grid:{left:60,right:30,top:55,bottom:56,containLabel:true},
  });
  function seriesRows(c){return [...new Set(c.rows.map(r=>r.category))]}
  function at(c,category,year){return c.rows.find(r=>r.category===category&&Number(r.year)===year)?.value ?? null}
  function grouped(c,family){
    const o=base(family,c.unit),cats=seriesRows(c),cols=palette(family);
    o.xAxis={type:'category',data:years.map(String),...axis,splitLine:{show:false}};
    o.yAxis={type:'value',min:0,...axis,axisLabel:{...axis.axisLabel,formatter:v=>v>=10000?`${+(v/10000).toFixed(1)}万`:v}};
    o.series=cats.map((cat,i)=>({name:short(cat),type:'bar',barMaxWidth:31,itemStyle:{color:cols[i%cols.length]},data:years.map(y=>at(c,cat,y)),label:{show:true,position:'top',color:cols[i%cols.length],fontSize:10,formatter:p=>p.data==null?'':p.data>=10000?`${+(p.data/10000).toFixed(1)}万`:fmt(p.data,c.unit)}}));
    return o;
  }
  function facets(c,family){
    const o=base(family,c.unit),groups=[];
    seriesRows(c).forEach(cat=>{let name=(cat.match(/（(.+)）/)||[])[1]||'细分节点';let g=groups.find(x=>x.name===name);if(!g){g={name,cats:[]};groups.push(g)}g.cats.push(cat)});
    o.legend={...o.legend,top:6}; o.grid=[];o.xAxis=[];o.yAxis=[];o.series=[];o.title=[];
    groups.forEach((g,i)=>{
      const top=14+i*28.5;
      o.title.push({text:short(g.name),left:'3%',top:`${top}%`,textStyle:{fontFamily:T.font,fontSize:13,fontWeight:700,color:T.ink}});
      o.grid.push({left:'5%',right:'5%',top:`${top+5}%`,height:'18%',containLabel:true});
      o.xAxis.push({type:'category',gridIndex:i,data:g.cats.map(short),...axis,axisLabel:{...axis.axisLabel,interval:0,width:150,overflow:'truncate'},splitLine:{show:false}});
      o.yAxis.push({type:'value',gridIndex:i,min:0,...axis,axisLabel:{...axis.axisLabel,formatter:v=>v>=10000?`${+(v/10000).toFixed(1)}万`:v}});
      years.forEach((y,j)=>o.series.push({name:String(y),type:'bar',xAxisIndex:i,yAxisIndex:i,barMaxWidth:29,itemStyle:{color:palette(family)[j]},data:g.cats.map(cat=>at(c,cat,y)),label:{show:j===2,position:'top',fontSize:10,color:T.ink,formatter:p=>p.data>=10000?`${+(p.data/10000).toFixed(1)}万`:fmt(p.data,c.unit)}}));
    });
    return o;
  }
  function ranking(c,family){
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>b.value-a.value),max=Math.max(...rows.map(r=>r.value));
    o.legend={show:false};o.grid={left:c.id===9?195:170,right:82,top:20,bottom:27};
    o.xAxis={type:'value',min:0,max:Math.ceil(max*1.13),...axis,axisLabel:{...axis.axisLabel,formatter:v=>c.unit==='%'?`${v}%`:v>=10000?`${+(v/10000).toFixed(1)}万`:v}};
    o.yAxis={type:'category',data:rows.map(r=>r.category).reverse(),...axis,axisLabel:{color:T.ink,fontSize:11,width:c.id===9?178:155,overflow:'truncate'},splitLine:{show:false}};
    o.series=[{type:'bar',barMaxWidth:19,data:rows.slice().reverse().map((r,i)=>({value:r.value,itemStyle:{color:i>=rows.length-3?palette(family)[0]:palette(family)[2]}})),label:{show:true,position:'right',color:T.ink,fontWeight:600,fontSize:11,formatter:p=>fmt(p.value,c.unit)}}];
    return o;
  }
  function composition(c,family,donut){
    const o=base(family,c.unit),colors=palette(family),rows=[...c.rows];o.legend={show:false};
    o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}<br><b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'pie',radius:donut?['40%','61%']:'61%',center:['50%','51%'],avoidLabelOverlap:true,minShowLabelAngle:0,
      itemStyle:{borderColor:'#fff',borderWidth:2},label:{show:true,position:'outside',color:T.ink,fontSize:11,formatter:p=>p.value<2?'':`${short(p.name)} ${fmt(p.value,'%')}`},labelLine:{length:13,length2:8,lineStyle:{color:'#8B9EAA'}},
      data:rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]}}))}];
    return o;
  }
  function ordered(c,family,order){
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>order.indexOf(a.category)-order.indexOf(b.category));
    o.legend={show:false};o.grid={left:105,right:75,top:18,bottom:32};
    o.xAxis={type:'value',min:0,max:Math.max(60,Math.ceil(Math.max(...rows.map(r=>r.value))/10)*10),...axis,axisLabel:{...axis.axisLabel,formatter:v=>`${v}%`}};
    o.yAxis={type:'category',data:rows.map(r=>r.category).reverse(),...axis,axisLabel:{color:T.ink,fontSize:12},splitLine:{show:false}};
    const top=Math.max(...rows.map(r=>r.value));
    o.series=[{type:'bar',barMaxWidth:25,data:rows.slice().reverse().map(r=>({value:r.value,itemStyle:{color:r.value===top?palette(family)[0]:palette(family)[2]}})),label:{show:true,position:'right',color:T.ink,fontWeight:600,formatter:p=>fmt(p.value,'%')}}];
    return o;
  }
  function stacked(c,family){
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>experienceOrder.indexOf(a.category)-experienceOrder.indexOf(b.category)),sum=rows.reduce((a,r)=>a+r.value,0);
    o.legend={show:false};o.grid={left:35,right:35,top:92,bottom:55};
    o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.seriesName}<br><b>${fmt(rows.find(r=>r.category===p.seriesName)?.value,'%')}</b>`};
    o.xAxis={type:'value',min:0,max:100,...axis,axisLabel:{...axis.axisLabel,formatter:v=>`${v}%`}};
    o.yAxis={type:'category',data:['招聘岗位'],...axis,axisLabel:{color:T.ink,fontSize:12},splitLine:{show:false}};
    o.series=rows.map((r,i)=>({name:r.category,type:'bar',stack:'total',barWidth:72,data:[r.value/sum*100],itemStyle:{color:palette(family)[i%palette(family).length]},label:{show:r.value>=8,position:'inside',color:i<2?'#fff':T.ink,fontWeight:600,formatter:()=>fmt(r.value,'%')}}));
    return o;
  }
  function salary(c,family){
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>salaryOrder.indexOf(a.category)-salaryOrder.indexOf(b.category));
    o.legend={show:false};o.grid={left:46,right:27,top:30,bottom:80};
    o.xAxis={type:'category',data:rows.map(r=>r.category.replace('元/月','').replace('万元','万').replace('千元','千').replace('1万-1.5万','1-1.5万')),...axis,axisLabel:{color:T.ink,fontSize:10,interval:0,rotate:rows.length>6?20:0},splitLine:{show:false}};
    o.yAxis={type:'value',min:0,max:Math.max(60,Math.ceil(Math.max(...rows.map(r=>r.value))/10)*10),...axis,axisLabel:{...axis.axisLabel,formatter:v=>`${v}%`}};
    const peak=Math.max(...rows.map(r=>r.value));
    o.series=[{type:'bar',barMaxWidth:51,data:rows.map(r=>({value:r.value,itemStyle:{color:r.value===peak?palette(family)[0]:palette(family)[1]}})),label:{show:true,position:'top',color:T.ink,fontSize:11,fontWeight:600,formatter:p=>fmt(p.value,'%')}}];return o;
  }
  function single(c,family){
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>a.year-b.year);
    o.legend={show:false};o.xAxis={type:'category',data:rows.map(r=>String(r.year)),...axis,splitLine:{show:false}};
    o.yAxis={type:'value',min:0,...axis};
    o.series=[{type:'bar',barMaxWidth:72,data:rows.map((r,i)=>({value:r.value,itemStyle:{color:palette(family)[i]}})),label:{show:true,position:'top',color:T.ink,fontSize:13,fontWeight:700,formatter:p=>fmt(p.value,c.unit)}}];return o;
  }
  const modes={1:'grouped',2:'grouped',3:'facets',4:'facets',5:'grouped',6:'facets',7:'grouped',8:'facets',9:'ranking',10:'ranking',11:'pie',12:'stacked',14:'single',15:'salary',16:'donut',17:'ordered',18:'salary',19:'pie',20:'stacked',21:'salary',22:'donut',23:'ordered'};
  const families={1:'mycos',2:'mycos',3:'mycos',4:'mycos',5:'mycos',6:'mycos',7:'mycos',8:'mycos',9:'newJincheng',10:'newJincheng',11:'newJincheng',12:'newJincheng',14:'mycos',15:'newJincheng',16:'mycos',17:'newJincheng',18:'newJincheng',19:'mycos',20:'newJincheng',21:'newJincheng',22:'mycos',23:'newJincheng'};
  const refs={grouped:['麦可思','图1-1 / 图1-2 / 图3-4','sheet_maikesi.jpg'],facets:['麦可思','图3-4 / 图4-1','sheet_maikesi.jpg'],ranking:['新锦程','图7-1 / 图7-2','sheet_xinjincheng_3.jpg'],pie:['新锦程','图1-1 / 图1-2','sheet_xinjincheng_1.jpg'],donut:['麦可思','图5-2 / 图5-3','sheet_maikesi.jpg'],stacked:['新锦程','图1-6','sheet_xinjincheng_1.jpg'],salary:['新锦程','图6-5 / 图7-6','sheet_xinjincheng_2.jpg'],single:['麦可思','图1-6','sheet_maikesi.jpg'],ordered:['新锦程','图7-1 / 图7-2','sheet_xinjincheng_3.jpg']};
  function optionFor(c){const m=modes[c.id],f=families[c.id];switch(m){case 'grouped':return grouped(c,f);case 'facets':return facets(c,f);case 'ranking':return ranking(c,f);case 'pie':return composition(c,f,false);case 'donut':return composition(c,f,true);case 'stacked':return stacked(c,f);case 'salary':return salary(c,f);case 'single':return single(c,f);default:return ordered(c,f,c.id===17||c.id===23?experienceOrder:educationOrder)}}
  window.CHART_TEMPLATES={modes,families,refs,optionFor,fmt,palette};
})();
