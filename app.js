(function(){
  const originals=window.CHART_DATA||[];
  const C=window.CHART_TEMPLATES;
  const theme=window.REPORT_THEME;
  const charts=new Map();
  const storageKey='university-chart-report-edits-v1';
  let saved={};try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch(_){saved={}}
  const data=originals.map(c=>({...c,rows:Array.isArray(saved[c.id])?saved[c.id]:structuredClone(c.rows)}));
  const groups=[['all','全部 22 张'],['scale','产业规模与招聘'],['rank','岗位与排名'],['share','学历与经验'],['salary','薪资']];
  const ids={scale:[1,2,3,4,5,6,7,8,14],rank:[9,10],share:[11,12,16,17,19,20,22,23],salary:[15,18,21]};
  const $=s=>document.querySelector(s);
  const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
  const file=(name,content,type)=>{const url=URL.createObjectURL(new Blob([content],{type}));const a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
  const value=(v,u)=>C.fmt(v,u);
  function height(c){const m=C.modes[c.id];return m==='facets'?theme.heights.facets:m==='ranking'?(c.rows.length>12?theme.heights.rankLong:theme.heights.rank):m==='pie'||m==='donut'||m==='stacked'?theme.heights.composition:theme.heights.default}
  function summary(c){if(c.id===1||c.id===2||c.id===5||c.id===7)return '三个年度采用并列柱，直接比较产业链规模与变化。';
    if([3,4,6,8].includes(c.id))return '按产业链拆成三个小图，避免不同量级的节点互相淹没。';
    if([9,10].includes(c.id))return '按数值排序并保留完整数值，便于教师快速识别重点岗位。';
    if(['pie','donut'].includes(C.modes[c.id]))return '用扇区表达构成关系，类别与原占比直接标注。';
    if(C.modes[c.id]==='stacked')return '用一根分段条说明整体构成，各类别保留原值。';
    if(C.modes[c.id]==='salary')return '薪资区间依自然顺序排列，最高占比区间加深显示。';
    if(C.modes[c.id]==='single')return '三个年度以独立柱子比较，零基线保留。';
    return '按学历或经验的自然顺序比较各类别，不改变源表排序含义。'}
  function table(c){const d=el('details','data-details');const s=el('summary',null,`查看 ${c.rows.length} 条源数据`);d.append(s);const wrap=el('div','source-table-wrap');const t=el('table','source-table');const head=el('tr');['分类','年份','数值','取值说明'].forEach(x=>head.append(el('th',null,x)));t.append(head);c.rows.forEach(r=>{const tr=el('tr');[r.category,r.year||'—',value(r.value,c.unit),r.method||'见原表'].forEach(x=>tr.append(el('td',null,x)));t.append(tr)});wrap.append(t);d.append(wrap);return d}
  function valueKey(c){const key=el('div','value-key');const colors=C.palette(C.families[c.id]);c.rows.forEach((r,i)=>{const item=el('span');const sw=el('i');sw.style.background=colors[i%colors.length];item.append(sw,document.createTextNode(`${r.category} ${value(r.value,c.unit)}`));key.append(item)});return key}
  function renderFigure(c){const node=document.getElementById(`figure-${c.id}`);if(!node)return;let inst=charts.get(c.id);if(inst)inst.dispose();inst=echarts.init(node,null,{renderer:'svg'});inst.setOption(C.optionFor(c),true);charts.set(c.id,inst)}
  function create(c){const mode=C.modes[c.id],family=C.families[c.id],ref=C.refs[mode],card=el('article','comparison');card.dataset.id=String(c.id);card.dataset.group=Object.entries(ids).find(([,list])=>list.includes(c.id))?.[0]||'all';
    const top=el('header','comparison-head');const num=el('div','figure-index',`图 ${String(c.id).padStart(2,'0')} / ${String(c.page||'').padStart(2,'0')} 页`);const title=el('h3',null,c.title);const subtitle=el('p','subtitle',`${c.scope} · ${c.measure} · 单位：${c.unit}`);const left=el('div');left.append(num,title,subtitle);const tag=el('span',`family ${family}`,family==='mycos'?'麦可思样式':'新锦程样式');top.append(left,tag);card.append(top);
    const compare=el('div','compare-grid');const before=el('section','before');before.append(el('h4',null,'优化前 · 原报告图'));const original=el('div','original-wrap');const img=el('img');img.src=c.original;img.alt=`图${c.id}原报告图：${c.title}`;img.loading='eager';original.append(img);before.append(original);
    const after=el('section','after');const ah=el('div','after-head');ah.append(el('h4',null,'优化后 · 可编辑图表'));const actions=el('div','figure-actions');const edit=el('button',null,'编辑数据');edit.type='button';edit.addEventListener('click',()=>openEditor(c.id));const svg=el('button',null,'下载 SVG');svg.type='button';svg.addEventListener('click',()=>downloadSvg(c));actions.append(edit,svg);ah.append(actions);after.append(ah);const chart=el('div','chart');chart.id=`figure-${c.id}`;chart.style.height=`${height(c)}px`;chart.setAttribute('role','img');chart.setAttribute('aria-label',`${c.title}，${summary(c)}`);after.append(chart);if(['pie','donut','stacked'].includes(mode))after.append(valueKey(c));const insight=el('p','chart-insight',summary(c));after.append(insight);compare.append(before,after);card.append(compare);
    const foot=el('footer','figure-foot');const meta=el('div','foot-meta');const refLink=el('a',null,`${ref[0]} · ${ref[1]} ↗`);refLink.href=`references/${ref[2]}`;refLink.target='_blank';refLink.rel='noopener';meta.append(el('strong',null,'样式参考：'),refLink,el('span','reference-only','（仅借鉴图形与色彩；统计对象不同）'));foot.append(meta);
    const source=el('p',null,`数据来源：用户提供的《22 张图表数据整理》图 ${c.id}；原报告第 ${c.page} 页。${c.sourceNote||''}`);foot.append(source);
    const total=c.unit==='%'?c.rows.reduce((a,r)=>a+Number(r.value),0):null;if(total!=null&&['pie','donut','stacked'].includes(mode)&&Math.abs(total-100)>.05)foot.append(el('p','sum-note',`源表占比合计 ${value(total,'%')}；图形按该合计绘制，文字仍显示源值。`));
    foot.append(table(c));card.append(foot);return card}
  function downloadSvg(c){const chart=charts.get(c.id);if(!chart){renderFigure(c)}const url=charts.get(c.id).getDataURL({type:'svg',backgroundColor:'#fff'});const a=el('a');a.href=url;a.download=`图${c.id}-${c.title.replace(/[\\/:*?"<>|]/g,'')}.svg`;a.click()}
  function saveStore(){try{localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(data.map(c=>[c.id,c.rows]))))}catch(_){}}
  let editing=null;
  function editorRow(r={category:'',year:'',value:'',method:''}){const tr=el('tr');[['category','text'],['year','number'],['value','number'],['method','text']].forEach(([key,type])=>{const td=el('td');const input=el('input');input.type=type;input.value=r[key]??'';input.dataset.field=key;if(key==='value')input.step='any';if(key==='year')input.step='1';td.append(input);tr.append(td)});$('#editor-table tbody').append(tr)}
  function fillEditor(c){$('#editor-title').textContent=`图 ${c.id} · ${c.title}`;$('#editor-table tbody').replaceChildren();c.rows.forEach(editorRow);$('#editor-error').textContent=''}
  function openEditor(id){editing=data.find(c=>c.id===id);fillEditor(editing);$('#editor').showModal()}
  function readEditor(){const rows=[...$('#editor-table tbody').rows].map(tr=>Object.fromEntries([...tr.querySelectorAll('input')].map(input=>[input.dataset.field,input.value.trim()]))).filter(r=>r.category||r.value);if(!rows.length)throw Error('请至少保留一条数据。');const needsYear=[1,2,3,4,5,6,7,8,14].includes(editing.id);return rows.map(r=>{if(!r.category||r.value===''||!Number.isFinite(Number(r.value))||Number(r.value)<0)throw Error('分类不能为空，数值必须是非负数字。');if(needsYear&&(!Number.isInteger(Number(r.year))||!r.year))throw Error('此图需要完整年份。');return {category:r.category,year:needsYear?Number(r.year):undefined,value:Number(r.value),method:r.method||'本地编辑'}})}
  function refresh(c){const old=document.querySelector(`.comparison[data-id="${c.id}"]`);const replacement=create(c);old.replaceWith(replacement);renderFigure(c)}
  $('#editor-add').addEventListener('click',()=>editorRow({year:[1,2,3,4,5,6,7,8,14].includes(editing.id)?2026:''}));
  $('#editor-reset').addEventListener('click',()=>{editing.rows=structuredClone(originals.find(x=>x.id===editing.id).rows);fillEditor(editing);saveStore();refresh(editing)});
  $('#editor-save').addEventListener('click',()=>{try{editing.rows=readEditor();saveStore();refresh(editing);$('#editor').close()}catch(err){$('#editor-error').textContent=err.message}});
  $('#editor-export').addEventListener('click',()=>{try{const rows=readEditor();file(`图${editing.id}-可编辑数据.json`,JSON.stringify({...editing,rows},null,2),'application/json;charset=utf-8')}catch(err){$('#editor-error').textContent=err.message}});
  function filter(name){document.querySelectorAll('#filters button').forEach(b=>{b.classList.toggle('active',b.dataset.filter===name);b.setAttribute('aria-pressed',String(b.dataset.filter===name))});document.querySelectorAll('.comparison').forEach(card=>{const show=name==='all'||card.dataset.group===name;card.hidden=!show;if(show)charts.get(Number(card.dataset.id))?.resize()});const url=new URL(location.href);if(name==='all')url.searchParams.delete('group');else url.searchParams.set('group',name);history.replaceState(null,'',url)}
  const holder=$('#comparisons');data.forEach(c=>holder.append(create(c)));
  groups.forEach(([id,label])=>{const b=el('button',null,label);b.type='button';b.dataset.filter=id;b.addEventListener('click',()=>filter(id));$('#filters').append(b)});
  data.forEach(renderFigure);
  const initial=new URL(location.href).searchParams.get('group');filter(groups.some(x=>x[0]===initial)?initial:'all');
  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>charts.forEach(ch=>ch.resize()),150)});
  window.__REPORT_QA={data,charts,templates:C};
})();
