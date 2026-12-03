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
  const graphicText = (x,y,text,size=12,color=T.ink,weight=400,align='left') => ({
    type:'text',silent:true,style:{x,y,text:String(text),fill:color,fontFamily:T.font,
      fontSize:size,fontWeight:weight,textAlign:align,textVerticalAlign:'middle'}
  });
  const graphicRect = (x,y,width,height,fill,stroke='none',radius=0) => ({
    type:'rect',silent:true,shape:{x,y,width,height,r:radius},style:{fill,stroke,lineWidth:stroke==='none'?0:1}
  });
  const graphicLine = (x1,y1,x2,y2,color=T.grid,width=1) => ({
    type:'line',silent:true,shape:{x1,y1,x2,y2},style:{stroke:color,lineWidth:width}
  });
  const graphicCircle = (x,y,r,fill,stroke='#fff',lineWidth=2) => ({
    type:'circle',silent:true,shape:{cx:x,cy:y,r},style:{fill,stroke,lineWidth}
  });
  const graphicPolyline = (points,color,width=2) => ({
    type:'polyline',silent:true,shape:{points},style:{stroke:color,lineWidth:width,fill:'none',lineJoin:'round'}
  });
  const reportCanvas = (family,unit) => ({...base(family,unit),tooltip:{show:false},legend:{show:false},
    grid:undefined,xAxis:undefined,yAxis:undefined,series:[],graphic:[]});
  const chartWidth = size => Math.max(320,Number(size?.width)||720);
  const preciseCompact = value => Number(value)>=10000
    ? `${(Number(value)/10000).toLocaleString('zh-CN',{maximumFractionDigits:2})}万`
    : fmt(value,'家');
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
  function sectorCards(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),colors=palette(family);
    const cats=categories(c),x=[w*.42,w*.65,w*.87],g=o.graphic;
    if(w<550){
      cats.forEach((cat,i)=>{
        const y=15+i*124,first=valueAt(c,cat,2024),last=valueAt(c,cat,2026);
        const growth=(last/first-1)*100;
        g.push(graphicRect(12,y,w-24,112,'#F8FAFB',T.grid,3));
        g.push(graphicRect(12,y,4,112,colors[i]));
        g.push(graphicText(26,y+22,short(cat),14,T.ink,700));
        g.push(graphicText(w-24,y+22,`两年增长 +${growth.toFixed(1)}%`,10,colors[i],700,'right'));
        years.forEach((year,j)=>{
          const xx=26+j*(w-52)/3,v=valueAt(c,cat,year);
          g.push(graphicText(xx,y+59,`${year} 年`,10,T.muted,600));
          g.push(graphicText(xx,y+84,preciseCompact(v),j===2?17:14,j===2?colors[i]:T.ink,700));
        });
      });
      return o;
    }
    g.push(graphicText(24,25,'产业链',12,T.muted,600));
    years.forEach((year,i)=>g.push(graphicText(x[i],25,`${year} 年`,12,T.muted,600,'center')));
    cats.forEach((cat,i)=>{
      const y=46+i*115,first=valueAt(c,cat,2024),last=valueAt(c,cat,2026);
      const growth=(last/first-1)*100;
      g.push(graphicRect(18,y,w-36,102,'#F8FAFB',T.grid,3));
      g.push(graphicRect(18,y,5,102,colors[i]));
      g.push(graphicText(33,y+31,short(cat),15,T.ink,700));
      g.push(graphicText(33,y+71,`两年增长  +${growth.toFixed(1)}%`,11,colors[i],700));
      years.forEach((year,j)=>{
        const v=valueAt(c,cat,year);
        g.push(graphicText(x[j],y+55,preciseCompact(v),j===2?20:15,j===2?colors[i]:T.ink,j===2?700:600,'center'));
        if(j<2)g.push(graphicText((x[j]+x[j+1])/2,y+55,'→',16,'#A5B8C1',400,'center'));
      });
    });
    return o;
  }
  function industryGroups(c) {
    const list=[];
    const order=['智能网联新能源汽车','机器人','人工智能产业'];
    categories(c).forEach(cat=>{
      const industry=(String(cat).match(/（(.+)）/)||[])[1]||'细分节点';
      let group=list.find(g=>g.name===industry);
      if(!group){group={name:industry,cats:[]};list.push(group)}
      group.cats.push(cat);
    });
    return list.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name));
  }
  function pairedNodes(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),g=o.graphic,colors=palette(family);
    industryGroups(c).forEach((group,gi)=>{
      const y=13+gi*167,barX=168,barW=w-310,peak=Math.max(...group.cats.map(cat=>valueAt(c,cat,2026)));
      g.push(graphicRect(18,y,w-36,153,'#FBFCFD',T.grid,3));
      g.push(graphicRect(18,y,5,153,colors[gi]));
      g.push(graphicText(33,y+22,short(group.name),15,T.ink,700));
      g.push(graphicText(w-31,y+22,'2026 年规模',11,T.muted,600,'right'));
      group.cats.forEach((cat,ci)=>{
        const rowY=y+61+ci*58,v=valueAt(c,cat,2026),prior=valueAt(c,cat,2024),middle=valueAt(c,cat,2025);
        g.push(graphicText(33,rowY,short(cat),11,T.ink,600));
        g.push(graphicRect(barX,rowY-8,barW,16,'#E8F0F3'));
        g.push(graphicRect(barX,rowY-8,Math.max(3,barW*v/peak),16,colors[gi]));
        g.push(graphicText(w-28,rowY,preciseCompact(v),12,colors[gi],700,'right'));
        g.push(graphicText(barX,rowY+22,`2024  ${preciseCompact(prior)}    2025  ${preciseCompact(middle)}`,10,T.muted,400));
      });
    });
    return o;
  }
  function nodeTrends(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),g=o.graphic,colors=palette(family);
    const inner=(w-54)/2;
    industryGroups(c).forEach((group,gi)=>{
      const y=12+gi*185,peak=Math.max(...group.cats.flatMap(cat=>years.map(year=>valueAt(c,cat,year))));
      g.push(graphicText(20,y+9,short(group.name),14,T.ink,700));
      g.push(graphicLine(20,y+25,w-20,y+25,T.grid));
      group.cats.forEach((cat,ci)=>{
        const x=20+ci*(inner+14),top=y+34,values=years.map(year=>valueAt(c,cat,year));
        const growth=(values[2]/values[0]-1)*100;
        const plotLeft=x+22,plotRight=x+inner-22,plotTop=top+45,plotBottom=top+93;
        const points=values.map((v,i)=>[plotLeft+i*(plotRight-plotLeft)/2,plotBottom-(v/peak)*(plotBottom-plotTop)]);
        g.push(graphicRect(x,top,inner,139,'#F9FBFC',T.grid,3));
        g.push(graphicText(x+13,top+19,short(cat),11,T.ink,700));
        g.push(graphicText(x+inner-13,top+19,`两年 +${growth.toFixed(1)}%`,10,colors[gi],700,'right'));
        g.push(graphicLine(plotLeft,plotBottom,plotRight,plotBottom,'#D6E4EA'));
        g.push(graphicPolyline(points,colors[gi],3));
        points.forEach((p,i)=>{
          const align=i===0?'left':i===2?'right':'center';
          g.push(graphicCircle(p[0],p[1],i===2?5:4,colors[gi]));
          g.push(graphicText(p[0],top+101,String(years[i]),9,T.muted,600,align));
          g.push(graphicText(p[0],top+121,preciseCompact(values[i]),i===2?12:10,i===2?colors[gi]:T.ink,700,align));
        });
      });
    });
    return o;
  }
  function milestones(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),g=o.graphic,colors=palette(family);
    const rows=[...c.rows].sort((a,b)=>a.year-b.year),gap=22,slotW=(w-46-gap*2)/3;
    const peak=Math.max(...rows.map(r=>r.value)),baseline=266,maxH=174;
    g.push(graphicText(22,27,'京津冀专业岗位需求量  /  条',13,T.muted,600));
    g.push(graphicLine(22,baseline,w-22,baseline,'#A9BECA'));
    rows.forEach((r,i)=>{
      const cx=23+i*(slotW+gap)+slotW/2,last=i===2,barW=Math.min(104,slotW*.57);
      const h=maxH*r.value/peak;
      g.push(graphicRect(cx-barW/2,baseline-h,barW,h,last?colors[0]:colors[i+1],'none',2));
      g.push(graphicText(cx,baseline-h-22,fmt(r.value,c.unit),last?23:17,last?colors[0]:T.ink,700,'center'));
      g.push(graphicText(cx,baseline+24,`${r.year} 年`,12,T.ink,700,'center'));
    });
    const ratio=rows[2].value/rows[1].value;
    g.push(graphicText(w-23,328,`2026 年约为 2025 年的 ${ratio.toFixed(2)} 倍`,13,colors[0],700,'right'));
    return o;
  }
  function topThree(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),g=o.graphic,rows=[...c.rows].sort((a,b)=>b.value-a.value),colors=palette(family);
    const gap=13,cardW=(w-40-gap*2)/3;
    g.push(graphicText(20,29,'占比最高的三个经验要求',13,T.muted,600));
    rows.slice(0,3).forEach((r,i)=>{
      const x=20+i*(cardW+gap),y=65;
      g.push(graphicRect(x,y,cardW,161,i===0?'#E9F3F8':'#F7FAFB',T.grid,3));
      g.push(graphicRect(x,y,cardW,5,colors[i]));
      g.push(graphicText(x+15,y+35,r.category,13,T.ink,700));
      g.push(graphicText(x+15,y+89,fmt(r.value,'%'),29,colors[i],700));
      g.push(graphicText(x+15,y+134,`第 ${i+1} 位`,11,T.muted,600));
    });
    g.push(graphicText(20,260,'其他经验要求',12,T.muted,700));
    g.push(graphicLine(20,279,w-20,279,T.grid));
    rows.slice(3).forEach((r,i)=>{
      const x=22+i*(w-44)/3;
      g.push(graphicText(x,309,r.category,12,T.ink,600));
      g.push(graphicText(x,338,fmt(r.value,'%'),17,colors[2+i],700));
    });
    g.push(graphicText(20,363,`前三类合计 ${fmt(rows.slice(0,3).reduce((sum,r)=>sum+r.value,0),'%')}`,11,colors[0],700));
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
    const o=base(family,c.unit),rows=[...c.rows].sort((a,b)=>b.value-a.value);
    o.legend={show:false};o.grid={left:195,right:77,top:58,bottom:27};
    o.graphic=[graphicText(195,23,'浅色轨道 = 全部岗位的 100% ；深色长度 = 该岗位群占比',11,T.muted,600)];
    o.xAxis={type:'value',min:0,max:100,interval:25,...axis,
      axisLabel:{...axis.axisLabel,formatter:v=>`${v}%`}};
    o.yAxis={type:'category',data:rows.map(r=>r.category),inverse:true,...axis,
      axisLabel:{color:T.ink,fontSize:11,width:178,overflow:'truncate'},splitLine:{show:false}};
    o.series=[{type:'bar',barMaxWidth:19,showBackground:true,backgroundStyle:{color:'#F3F7F9'},
      data:rows.map((r,i)=>({value:r.value,itemStyle:{color:i<3?palette(family)[0]:palette(family)[2]}})),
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
  function darken(hex,factor=.67) {
    const parts=[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*factor));
    return '#'+parts.map(n=>n.toString(16).padStart(2,'0')).join('');
  }
  function focusPie(c,family,size) {
    const o=base(family,c.unit),w=chartWidth(size),colors=palette(family),g=[];
    o.legend={show:false};o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}：<b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'pie',radius:'61%',center:['34%','50%'],startAngle:90,
      avoidLabelOverlap:true,padAngle:0.6,
      itemStyle:{borderColor:'#fff',borderWidth:3,borderRadius:3},
      label:{show:false},labelLine:{show:false},
      data:c.rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]},
        label:i===0?{show:true,position:'inside',formatter:`${r.category}\n${fmt(r.value,'%')}`,
          color:'#fff',fontSize:18,fontWeight:700,lineHeight:26}:undefined}))}];
    const x=Math.round(w*.64);
    g.push(graphicText(x,54,'其余学历层次',12,T.muted,700));
    c.rows.slice(1).forEach((r,i)=>{
      const y=99+i*51;
      g.push(graphicRect(x,y-8,10,10,colors[(i+1)%colors.length]));
      g.push(graphicText(x+19,y,r.category,12,T.ink,500));
      g.push(graphicText(w-22,y,fmt(r.value,'%'),14,T.ink,700,'right'));
      if(i<4)g.push(graphicLine(x,y+22,w-22,y+22,'#E8EFF2'));
    });
    o.graphic=g;
    return o;
  }
  function halfDonut(c,family,size) {
    const o=base(family,c.unit),w=chartWidth(size),colors=palette(family),g=[];
    const lead=[...c.rows].sort((a,b)=>b.value-a.value)[0];
    o.legend={show:false};o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}：<b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'pie',radius:['43%','69%'],center:['31%','76%'],startAngle:180,endAngle:0,
      avoidLabelOverlap:true,padAngle:1.4,itemStyle:{borderColor:'#fff',borderWidth:2,borderRadius:3},
      label:{show:false},labelLine:{show:false},
      data:c.rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]}}))}];
    g.push(graphicText(w*.31,241,fmt(lead.value,'%'),30,colors[0],700,'center'));
    g.push(graphicText(w*.31,275,`${lead.category}占比最高`,11,T.muted,600,'center'));
    const x=Math.round(w*.59);
    g.push(graphicText(x,58,'学历要求分布',12,T.muted,700));
    c.rows.forEach((r,i)=>{
      const y=103+i*49;
      g.push(graphicRect(x,y-8,10,10,colors[i%colors.length]));
      g.push(graphicText(x+19,y,r.category,12,T.ink,i===0?700:500));
      g.push(graphicText(w-22,y,fmt(r.value,'%'),14,i===0?colors[0]:T.ink,700,'right'));
    });
    o.graphic=g;
    return o;
  }
  function editorialPie(c,family,size) {
    const o=base(family,c.unit),w=chartWidth(size),colors=palette(family),g=[];
    o.legend={show:false};o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}：<b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'pie',radius:'51%',center:['30%','51%'],avoidLabelOverlap:true,
      label:{show:true,position:'outside',fontSize:10,color:T.ink,
        formatter:p=>`${p.name} ${fmt(p.value,'%')}`},
      labelLine:{show:true,length:7,length2:7,lineStyle:{color:'#9BABB4'}},
      labelLayout:{hideOverlap:false,moveOverlap:'shiftY'},
      itemStyle:{borderColor:'#fff',borderWidth:2},
      data:c.rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]}}))}];
    const x=Math.round(w*.59);
    g.push(graphicText(x,55,'学历要求结构',12,T.muted,700));
    c.rows.forEach((r,i)=>{
      const y=100+i*51;
      g.push(graphicRect(x,y-9,10,10,colors[i%colors.length]));
      g.push(graphicText(x+19,y,r.category,12,T.ink,i===0?700:500));
      g.push(graphicText(w-25,y,fmt(r.value,'%'),14,i===0?colors[0]:T.ink,i===0?700:600,'right'));
      if(i<c.rows.length-1)g.push(graphicLine(x,y+22,w-25,y+22,'#E8EFF2'));
    });
    o.graphic=g;
    return o;
  }
  function editorialDonut(c,family,size) {
    const o=base(family,c.unit),w=chartWidth(size),colors=palette(family),g=[];
    const lead=[...c.rows].sort((a,b)=>b.value-a.value)[0];
    o.legend={show:false};o.tooltip={...o.tooltip,trigger:'item',formatter:p=>`${p.name}：<b>${fmt(p.value,'%')}</b>`};
    o.series=[{type:'pie',radius:['44%','68%'],center:['31%','51%'],avoidLabelOverlap:true,
      label:{show:false},labelLine:{show:false},itemStyle:{borderColor:'#fff',borderWidth:2},
      data:c.rows.map((r,i)=>({name:r.category,value:r.value,itemStyle:{color:colors[i%colors.length]}}))}];
    g.push(graphicText(w*.31,187,'最高占比',11,T.muted,600,'center'));
    g.push(graphicText(w*.31,217,fmt(lead.value,'%'),25,colors[0],700,'center'));
    const x=Math.round(w*.59);
    g.push(graphicText(x,54,'各学历层次',12,T.muted,700));
    c.rows.forEach((r,i)=>{
      const y=99+i*51;
      g.push(graphicRect(x,y-9,10,10,colors[i%colors.length]));
      g.push(graphicText(x+19,y,r.category,12,T.ink,i===0?700:500));
      g.push(graphicText(w-25,y,fmt(r.value,'%'),14,i===0?colors[0]:T.ink,i===0?700:600,'right'));
      if(i<c.rows.length-1)g.push(graphicLine(x,y+22,w-25,y+22,'#E8EFF2'));
    });
    const second=[...c.rows].sort((a,b)=>b.value-a.value)[1];
    g.push(graphicText(x,355,`${lead.category}高于${second.category} ${(lead.value-second.value).toFixed(2)} 个百分点`,11,colors[0],700));
    o.graphic=g;
    return o;
  }
  function experienceBand(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),g=o.graphic,colors=palette(family);
    const rows=[...c.rows].sort((a,b)=>experienceOrder.indexOf(a.category)-experienceOrder.indexOf(b.category));
    const sum=rows.reduce((a,r)=>a+r.value,0),lead=[...rows].sort((a,b)=>b.value-a.value)[0];
    g.push(graphicText(24,34,`${lead.category}占比最高`,16,T.ink,700));
    g.push(graphicText(w-24,34,fmt(lead.value,'%'),24,colors[0],700,'right'));
    let x=24;const bandW=w-48;
    rows.forEach((r,i)=>{
      const bw=bandW*r.value/sum;
      g.push(graphicRect(x,76,bw,72,colors[i%colors.length]));
      if(bw>56)g.push(graphicText(x+bw/2,112,fmt(r.value,'%'),12,i<=1?'#fff':T.ink,700,'center'));
      x+=bw;
    });
    g.push(graphicText(24,181,'经验要求构成',12,T.muted,700));
    rows.forEach((r,i)=>{
      const col=i%2,row=Math.floor(i/2),xx=24+col*(w-48)/2,yy=219+row*53;
      g.push(graphicRect(xx,yy-7,11,11,colors[i%colors.length]));
      g.push(graphicText(xx+20,yy,r.category,12,T.ink,500));
      g.push(graphicText(xx+(w-48)/2-18,yy,fmt(r.value,'%'),14,T.ink,700,'right'));
      g.push(graphicLine(xx,yy+18,xx+(w-48)/2-18,yy+18,'#E8EFF2'));
    });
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
  function salaryBand(c,family,size) {
    const o=reportCanvas(family,c.unit),w=chartWidth(size),g=o.graphic,colors=palette(family);
    const rows=[...c.rows].sort((a,b)=>salaryOrder.indexOf(a.category)-salaryOrder.indexOf(b.category));
    const sum=rows.reduce((a,r)=>a+Number(r.value),0),peak=[...rows].sort((a,b)=>b.value-a.value)[0];
    const bandX=22,bandW=w-44;
    g.push(graphicText(22,33,'岗位薪资结构',13,T.muted,700));
    g.push(graphicText(w-22,33,`${peak.category.replace('元/月','')}  ${fmt(peak.value,'%')}`,17,colors[0],700,'right'));
    g.push(graphicText(22,76,'各薪资区间占所列岗位的比例',11,T.muted,500));
    let x=bandX;
    rows.forEach((r,i)=>{
      const bw=bandW*r.value/sum,color=r===peak?colors[0]:colors[Math.min(i+1,colors.length-1)];
      g.push(graphicRect(x,99,bw,75,color,'#fff'));
      if(bw>=54)g.push(graphicText(x+bw/2,136,fmt(r.value,'%'),11,'#fff',700,'center'));
      x+=bw;
    });
    g.push(graphicText(22,202,'从低薪资到高薪资依次排列',11,T.muted,600));
    rows.forEach((r,i)=>{
      const col=i%2,row=Math.floor(i/2),xx=22+col*(w-44)/2,yy=242+row*51;
      const color=r===peak?colors[0]:colors[Math.min(i+1,colors.length-1)];
      g.push(graphicRect(xx,yy-8,10,10,color));
      g.push(graphicText(xx+18,yy,r.category.replace('元/月',''),11,T.ink,500));
      g.push(graphicText(xx+(w-44)/2-12,yy,fmt(r.value,'%'),13,r===peak?colors[0]:T.ink,700,'right'));
      g.push(graphicLine(xx,yy+19,xx+(w-44)/2-12,yy+19,'#E8EFF2'));
    });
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
    1:'sectorCards',2:'sectorCards',3:'pairedNodes',4:'pairedNodes',5:'grouped',6:'nodeTrends',7:'grouped',8:'nodeTrends',
    9:'ranking',10:'dotRank',11:'focusPie',12:'treemap',14:'milestones',15:'salary',16:'halfDonut',
    17:'topThree',18:'salaryBand',19:'editorialPie',20:'stacked',21:'salaryBand',22:'editorialDonut',23:'experienceBand'
  };
  const families={1:'mycos',2:'mycos',3:'mycos',4:'mycos',5:'mycos',6:'mycos',7:'mycos',8:'mycos',
    9:'newJincheng',10:'newJincheng',11:'newJincheng',12:'newJincheng',14:'mycos',15:'newJincheng',
    16:'mycos',17:'newJincheng',18:'newJincheng',19:'mycos',20:'newJincheng',21:'newJincheng',
    22:'mycos',23:'newJincheng'};
  // A null reference means the supplied commercial screenshots have no matching chart form.
  const refs={
    grouped:['麦可思','图1-1 / 图1-2 · 年度并列柱','sheet_maikesi.jpg'],
    ranking:['新锦程','图7-1 / 图7-2 · 岗位排名','sheet_xinjincheng_3.jpg'],
    pie:['新锦程','图1-1 / 图1-2 · 构成饼图','sheet_xinjincheng_1.jpg'],
    donut:['麦可思','图5-2 / 图5-3 · 构成环图','sheet_maikesi.jpg'],
    stacked:['新锦程','图1-6 · 分段构成','sheet_xinjincheng_1.jpg'],
    salary:['新锦程','图6-5 / 图7-6 · 有序柱图','sheet_xinjincheng_2.jpg'],
    editorialPie:['新锦程','图1-1 / 图1-2 · 构成饼图','sheet_xinjincheng_1.jpg'],
    editorialDonut:['麦可思','图5-2 / 图5-3 · 构成环图','sheet_maikesi.jpg'],
    experienceBand:['新锦程','图1-6 · 分段构成','sheet_xinjincheng_1.jpg'],
    sectorCards:null,pairedNodes:null,nodeCards:null,dotRank:null,treemap:null,
    focusPie:null,halfDonut:null,salaryBand:null,nodeTrends:null,milestones:null,topThree:null
  };
  function optionFor(c,size) {
    const mode=modes[c.id],family=families[c.id];
    switch(mode) {
      case 'sectorCards':return sectorCards(c,family,size);
      case 'pairedNodes':return pairedNodes(c,family,size);
      case 'nodeTrends':return nodeTrends(c,family,size);
      case 'grouped':return grouped(c,family);
      case 'ranking':return ranking(c,family);
      case 'dotRank':return dots(c,family,true);
      case 'pie':return composition(c,family,false);
      case 'donut':return composition(c,family,true);
      case 'focusPie':return focusPie(c,family,size);
      case 'halfDonut':return halfDonut(c,family,size);
      case 'editorialPie':return editorialPie(c,family,size);
      case 'editorialDonut':return editorialDonut(c,family,size);
      case 'treemap':return treemap(c,family);
      case 'stacked':return stacked(c,family);
      case 'salary':return salary(c,family);
      case 'salaryBand':return salaryBand(c,family,size);
      case 'milestones':return milestones(c,family,size);
      case 'topThree':return topThree(c,family,size);
      case 'experienceBand':return experienceBand(c,family,size);
      default:throw Error(`No chart template for figure ${c.id}`);
    }
  }
  window.CHART_TEMPLATES={modes,families,refs,optionFor,fmt,palette};
})();
