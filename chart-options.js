/* All figures use the same theme; the data is supplied by charts-data.js. */
(function () {
  const T = window.REPORT_THEME;
  const years = [2024, 2025, 2026];
  const salaryOrder = ['3千元以下/月','3千-5千元/月','5千-8千元/月','8千-1万元/月','1万-1.5万元/月','1.5万-2万元/月','2万-3万元/月'];
  const educationOrder = ['初中','高中及以下','中专','专科','本科','博士'];
  const experienceOrder = ['在校','应届','不限','1-3年','3-5年','5-10年','10年以上'];
  const palette = family => family === 'mycos' ? T.mycos : T.newJincheng;
  const fmt = (value, unit) => unit === '%'
    ? `${Number(value).toLocaleString('zh-CN', {maximumFractionDigits:2})}%`
    : Number(value).toLocaleString('zh-CN', {maximumFractionDigits:2});
  const compact = value => Number(value) >= 10000
    ? `${+(Number(value) / 10000).toFixed(1)}万`
    : fmt(value, '家');
  const short = value => String(value).replace(/（.*?）/g, '')
    .replace('智能网联新能源汽车', '新能源汽车').replace('人工智能产业', '人工智能');
  const axis = {
    axisLine:{lineStyle:{color:'#AEBEC8'}}, axisTick:{show:false},
    axisLabel:{color:T.muted,fontSize:11},
    splitLine:{lineStyle:{color:T.grid,type:'solid'}}
  };
  const base = (family, unit) => ({
    backgroundColor:T.paper, animation:false, color:palette(family),
    textStyle:{fontFamily:T.font,color:T.ink,fontSize:12},
    aria:{enabled:true,decals:{show:false}},
    tooltip:{trigger:'axis',axisPointer:{type:'shadow'},backgroundColor:'#fff',borderColor:T.grid,
      textStyle:{color:T.ink,fontFamily:T.font},valueFormatter:v=>fmt(v,unit)},
    legend:{top:7,right:16,itemWidth:11,itemHeight:11,
      textStyle:{color:T.muted,fontSize:11,fontFamily:T.font}},
    grid:{left:60,right:30,top:55,bottom:56,containLabel:true}
  });
  const categories = c => [...new Set(c.rows.map(r=>r.category))];
  const valueAt = (c,category,year) => c.rows.find(r=>r.category===category&&Number(r.year)===year)?.value ?? null;
  function grouped(c,family) {
    const o=base(family,c.unit),cats=categories(c),colors=palette(family);
    o.xAxis={type:'category',data:years.map(String),...axis,splitLine:{show:false}};
    o.yAxis={type:'value',min:0,...axis,axisLabel:{...axis.axisLabel,formatter:compact}};
    o.series=cats.map((cat,i)=>({name:short(cat),type:'bar',barMaxWidth:31,
      itemStyle:{color:colors[i]},data:years.map(y=>valueAt(c,cat,y)),
      label:{show:true,position:'top',color:colors[i],fontSize:10,formatter:p=>p.value==null?'':compact(p.value)}}));
    return o;
  }
  function slope(c,family) {
    const o=base(family,c.unit),cats=categories(c),colors=palette(family);
    const indices=cats.flatMap(cat=>{const first=valueAt(c,cat,2024);return years.map(y=>valueAt(c,cat,y)/first*100)});
    o.legend={show:false};o.grid={left:55,right:170,top:43,bottom:55};
    o.xAxis={type:'category',data:years.map(String),boundaryGap:false,...axis,splitLine:{show:false}};
    o.yAxis={type:'value',min:95,max:Math.ceil(Math.max(...indices)/10)*10+5,...axis,
      axisLabel:{...axis.axisLabel,formatter:v=>String(v)},name:'2024 = 100',nameTextStyle:{color:T.muted,fontSize:11}};
    o.tooltip={...o.tooltip,trigger:'axis',axisPointer:{type:'line'},formatter:params=>{
      const y=years[params[0].dataIndex];return `${y} 年<br>`+params.map(p=>
        `${p.marker}${p.seriesName}：${fmt(valueAt(c,p.seriesName,y),c.unit)} 家（指数 ${Number(p.value).toFixed(1)}）`).join('<br>')
    }};
    o.series=cats.map((cat,i)=>{
      const first=valueAt(c,cat,2024),last=valueAt(c,cat,2026);
      return {name:cat,type:'line',smooth:false,symbol:'circle',symbolSize:8,
        lineStyle:{width:2.6,color:colors[i]},itemStyle:{color:colors[i]},
        data:years.map(y=>+(valueAt(c,cat,y)/first*100).toFixed(3)),
        endLabel:{show:true,formatter:`${short(cat)}  ${compact(last)}`,color:colors[i],fontSize:11,fontWeight:700,distance:9},
        labelLayout:{moveOverlap:'shiftY'}};
    });
    return o;
  }
  function matrix(c,family,focusLastYear) {
    const o=base(family,c.unit),colors=palette(family);
    const industryOrder=['智能网联新能源汽车','机器人','人工智能产业'];
    const industry=cat=>(String(cat).match(/（(.+)）/)||[])[1]||'';
    const cats=categories(c).sort((a,b)=>industryOrder.indexOf(industry(a))-industryOrder.indexOf(industry(b)));
    const max=Math.max(...c.rows.map(r=>r.value));
    o.legend={show:false};o.grid={left:172,right:21,top:30,bottom:55};
    o.xAxis={type:'category',data:years.map(String),position:'top',...axis,
      axisLine:{show:false},splitLine:{show:false},axisLabel:{color:T.ink,fontSize:12,fontWeight:700}};
    o.yAxis={type:'category',data:cats.map(short),inverse:true,...axis,
      axisLine:{show:false},splitLine:{show:false},axisLabel:{color:T.ink,fontSize:11,width:158,overflow:'truncate'}};
    o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${cats[p.value[1]]}<br>${years[p.value[0]]} 年：<b>${fmt(p.value[2],c.unit)} 家</b>`};
    o.series=[{type:'heatmap',progressive:0,
      data:cats.flatMap((cat,ci)=>years.map((year,yi)=>{
        const value=valueAt(c,cat,year),level=Math.max(0,4-Math.floor(value/max*4.99));
        const color=focusLastYear&&yi<2?'#EDF3F6':colors[level];
        const dark=focusLastYear?yi===2&&level<=1:level<=1;
        return {value:[yi,ci,value],itemStyle:{color,borderColor:'#fff',borderWidth:4},
          label:{color:dark?'#fff':T.ink,fontWeight:yi===2?700:500}};
      })),
      label:{show:true,fontSize:11,formatter:p=>fmt(p.value[2],c.unit)},
      emphasis:{itemStyle:{shadowBlur:0,borderColor:T.ink,borderWidth:1}}
    }];
    return o;
  }
  function ranking(c,family) {
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>b.value-a.value),max=Math.max(...rows.map(r=>r.value));
    o.legend={show:false};o.grid={left:195,right:82,top:20,bottom:27};
    o.xAxis={type:'value',min:0,max:Math.ceil(max*1.13),...axis,
      axisLabel:{...axis.axisLabel,formatter:v=>c.unit==='%'?`${v}%`:compact(v)}};
    o.yAxis={type:'category',data:rows.map(r=>r.category),inverse:true,...axis,
      axisLabel:{color:T.ink,fontSize:11,width:178,overflow:'truncate'},splitLine:{show:false}};
    o.series=[{type:'bar',barMaxWidth:19,data:rows.map((r,i)=>({value:r.value,
      itemStyle:{color:i<3?palette(family)[0]:palette(family)[2]}})),
      label:{show:true,position:'right',color:T.ink,fontWeight:600,fontSize:11,
        formatter:p=>fmt(p.value,c.unit)}}];
    return o;
  }
  function dots(c,family,ranked) {
    const o=base(family,c.unit),order=ranked?null:experienceOrder;
    const rows=[...c.rows].sort((a,b)=>ranked?b.value-a.value:order.indexOf(a.category)-order.indexOf(b.category));
    const max=Math.max(...rows.map(r=>r.value));
    o.legend={show:false};o.grid={left:ranked?180:120,right:80,top:24,bottom:35};
    o.xAxis={type:'value',min:0,max:Math.ceil(max*1.18/5)*5,...axis,
      axisLabel:{...axis.axisLabel,formatter:v=>c.unit==='%'?`${v}%`:compact(v)}};
    o.yAxis={type:'category',data:rows.map(r=>r.category),inverse:true,...axis,
      axisLabel:{color:T.ink,fontSize:11,width:ranked?160:105,overflow:'truncate'},splitLine:{show:false}};
    o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.value[1]}：<b>${fmt(p.value[0],c.unit)}</b>`};
    o.series=[{type:'scatter',symbol:'circle',symbolSize:13,
      data:rows.map((r,i)=>({value:[r.value,r.category],itemStyle:{color:i<3?palette(family)[0]:palette(family)[2]}})),
      label:{show:true,position:'right',distance:8,color:T.ink,fontWeight:700,fontSize:11,
        formatter:p=>fmt(p.value[0],c.unit)}}];
    return o;
  }
  function composition(c,family,donut) {
    const o=base(family,c.unit),colors=palette(family);
    o.legend={show:false};o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}<br><b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'pie',radius:donut?['40%','61%']:'61%',center:['50%','51%'],
      avoidLabelOverlap:true,minShowLabelAngle:0,itemStyle:{borderColor:'#fff',borderWidth:2},
      label:{show:true,position:'outside',color:T.ink,fontSize:11,
        formatter:p=>p.value<2?'':`${short(p.name)} ${fmt(p.value,'%')}`},
      labelLine:{length:13,length2:8,lineStyle:{color:'#8B9EAA'}},
      data:c.rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]}}))}];
    return o;
  }
  function treemap(c,family) {
    const o=base(family,c.unit),colors=palette(family);
    o.legend={show:false};o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}<br><b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'treemap',roam:false,nodeClick:false,breadcrumb:{show:false},
      left:15,right:15,top:18,bottom:15,sort:'desc',squareRatio:1.2,
      itemStyle:{borderColor:'#fff',borderWidth:3,gapWidth:2},
      label:{show:true,color:'#fff',fontSize:12,fontWeight:600,
        formatter:p=>p.value<4?'':`${p.name}\n${fmt(p.value,'%')}`},
      data:c.rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]},
        label:{color:i>=3?T.ink:'#fff'}}))}];
    return o;
  }
  function stacked(c,family) {
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>experienceOrder.indexOf(a.category)-experienceOrder.indexOf(b.category));
    const sum=rows.reduce((a,r)=>a+r.value,0);
    o.legend={show:false};o.grid={left:35,right:35,top:92,bottom:55};
    o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.seriesName}<br><b>${fmt(rows.find(r=>r.category===p.seriesName)?.value,'%')}</b>`};
    o.xAxis={type:'value',min:0,max:100,...axis,axisLabel:{...axis.axisLabel,formatter:v=>`${v}%`}};
    o.yAxis={type:'category',data:['招聘岗位'],...axis,axisLabel:{color:T.ink,fontSize:12},splitLine:{show:false}};
    o.series=rows.map((r,i)=>({name:r.category,type:'bar',stack:'total',barWidth:72,
      data:[r.value/sum*100],itemStyle:{color:palette(family)[i%palette(family).length]},
      label:{show:r.value>=8,position:'inside',color:i<2?'#fff':T.ink,
        fontWeight:600,formatter:()=>fmt(r.value,'%')}}));
    return o;
  }
  function salary(c,family) {
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>salaryOrder.indexOf(a.category)-salaryOrder.indexOf(b.category));
    o.legend={show:false};o.grid={left:46,right:27,top:30,bottom:80};
    o.xAxis={type:'category',data:rows.map(r=>r.category.replace('元/月','').replace('万元','万').replace('千元','千').replace('1万-1.5万','1-1.5万')),
      ...axis,axisLabel:{color:T.ink,fontSize:10,interval:0,rotate:rows.length>6?20:0},splitLine:{show:false}};
    o.yAxis={type:'value',min:0,max:Math.max(60,Math.ceil(Math.max(...rows.map(r=>r.value))/10)*10),
      ...axis,axisLabel:{...axis.axisLabel,formatter:v=>`${v}%`}};
    const peak=Math.max(...rows.map(r=>r.value));
    o.series=[{type:'bar',barMaxWidth:51,data:rows.map(r=>({value:r.value,
      itemStyle:{color:r.value===peak?palette(family)[0]:palette(family)[1]}})),
      label:{show:true,position:'top',color:T.ink,fontSize:11,fontWeight:600,
        formatter:p=>fmt(p.value,'%')}}];
    return o;
  }
  function singleLine(c,family) {
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>a.year-b.year);
    o.legend={show:false};o.grid={left:62,right:55,top:28,bottom:55};
    o.xAxis={type:'category',data:rows.map(r=>String(r.year)),boundaryGap:false,...axis,splitLine:{show:false}};
    o.yAxis={type:'value',min:0,...axis,axisLabel:{...axis.axisLabel,formatter:compact}};
    o.series=[{type:'line',data:rows.map(r=>r.value),symbol:'circle',symbolSize:10,
      lineStyle:{color:palette(family)[0],width:3},itemStyle:{color:palette(family)[0]},
      label:{show:true,position:'top',distance:12,color:T.ink,fontSize:12,fontWeight:700,
        formatter:p=>fmt(p.value,c.unit)}}];
    return o;
  }
  const modes={
    1:'slope',2:'slope',3:'heatmap',4:'heatmap',5:'grouped',6:'matrix',7:'grouped',8:'matrix',
    9:'ranking',10:'dotRank',11:'pie',12:'treemap',14:'singleLine',15:'salary',16:'donut',
    17:'dot',18:'salary',19:'pie',20:'stacked',21:'salary',22:'donut',23:'dot'
  };
  const families={1:'mycos',2:'mycos',3:'mycos',4:'mycos',5:'mycos',6:'mycos',7:'mycos',8:'mycos',
    9:'newJincheng',10:'newJincheng',11:'newJincheng',12:'newJincheng',14:'mycos',15:'newJincheng',
    16:'mycos',17:'newJincheng',18:'newJincheng',19:'mycos',20:'newJincheng',21:'newJincheng',
    22:'mycos',23:'newJincheng'};
  // A null reference means the supplied commercial screenshots have no matching chart form.
  const refs={
    slope:['麦可思','图4-2 · 趋势线视觉','sheet_maikesi.jpg'],
    grouped:['麦可思','图1-1 / 图1-2 · 年度并列柱','sheet_maikesi.jpg'],
    ranking:['新锦程','图7-1 / 图7-2 · 岗位排名','sheet_xinjincheng_3.jpg'],
    pie:['新锦程','图1-1 / 图1-2 · 构成饼图','sheet_xinjincheng_1.jpg'],
    donut:['麦可思','图5-2 / 图5-3 · 构成环图','sheet_maikesi.jpg'],
    stacked:['新锦程','图1-6 · 分段构成','sheet_xinjincheng_1.jpg'],
    salary:['新锦程','图6-5 / 图7-6 · 有序柱图','sheet_xinjincheng_2.jpg'],
    singleLine:['麦可思','图4-2 · 年度趋势','sheet_maikesi.jpg'],
    heatmap:null,matrix:null,dotRank:null,dot:null,treemap:null
  };
  function optionFor(c) {
    const mode=modes[c.id],family=families[c.id];
    switch(mode) {
      case 'slope':return slope(c,family);
      case 'heatmap':return matrix(c,family,false);
      case 'matrix':return matrix(c,family,true);
      case 'grouped':return grouped(c,family);
      case 'ranking':return ranking(c,family);
      case 'dotRank':return dots(c,family,true);
      case 'dot':return dots(c,family,false);
      case 'pie':return composition(c,family,false);
      case 'donut':return composition(c,family,true);
      case 'treemap':return treemap(c,family);
      case 'stacked':return stacked(c,family);
      case 'salary':return salary(c,family);
      case 'singleLine':return singleLine(c,family);
      default:throw Error(`No chart template for figure ${c.id}`);
    }
  }
  window.CHART_TEMPLATES={modes,families,refs,optionFor,fmt,palette};
})();
