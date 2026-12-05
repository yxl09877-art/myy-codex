'use strict';
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const link=(url,label)=>url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`:'';
const dims=[['story','叙事'],['visual','画面'],['feeling','情感']];
const labels={'all':'全部','电影':'电影','剧集':'剧集','ready':'可开始评测','saved':'收藏'};
let filter='all',comparison='cards',blind=false;
const safeStorage={
 get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
};
const account=safeStorage.get('frame-notes.v2.personal',{});
const imports=safeStorage.get('frame-notes.v2.imports',{});
const custom=safeStorage.get('frame-notes.v3.materials',{});
const protocol='text-only-v2';
const active=f=>custom[f.id]?.text||f.brief||'';
const fingerprint=text=>Array.from(new TextEncoder().encode(text)).reduce((h,b)=>Math.imul(h^b,16777619),2166136261)>>>0;
const tag=f=>protocol+'/'+fingerprint(active(f)).toString(16);
const scope=f=>imports[f.id]||{};
const current=f=>Object.entries(scope(f)).filter(([,r])=>r.experiment===tag(f)&&r.material===active(f)&&validOutput(r.output)).map(([k,r])=>[r.model||k,r]);
const previous=f=>Object.entries(scope(f)).filter(([,r])=>!r.experiment||r.experiment!==tag(f)||r.material!==active(f));
const stamp=()=>new Date().toISOString();
function exportReport(f) {
 const report={schema:'frame-notes-report-v2',title:f.title,created:stamp(),mode:'文字材料，不是看过成片',protocol,material:active(f),prompt:prompt(f),records:current(f).map(([model,v])=>({model,source:'本机导入，未独立核验',version:v.version,date:v.when,output:v.output}))};
 if(f.id==='green-book'&&!custom[f.id])report.historicalPilot={scope:'较早的独立梗概试跑；不混入当前批次',version:'OpenAI，具体型号未核验',output:observed};
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='frame-notes-'+f.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function field(f,k){
 const v=account[f.id]?.[k]; 
 if(v!==undefined)return v;
 return safeStorage.get('frame-notes.v1.'+f.id+'.'+k,null);
}
function persist(f,k,v){account[f.id]={...(account[f.id]||{}),[k]:v};return safeStorage.set('frame-notes.v2.personal',account)}
function normalized(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[·：:‘’]/g,' ')}
function card(f){return `<a class="card" style="--tone:${f.palette[0]};--base:${f.palette[1]}" href="#film/${f.id}">${f.image?`<img src="assets/${e(f.image)}" alt="" width="470" height="340" loading="lazy">`:''}<span class="rank">${f.source?'#'+f.rank+' · '+e(f.category):e(f.group)}${field(f,'saved')?' · ★':''}</span><strong>${e(f.title)}</strong><span>${e(f.metric||f.en||f.type)}${f.year?' · '+f.year:''}</span></a>`}
function rack(title,detail,url,fs){return fs.length?`<section class="rack"><h3>${e(title)}</h3><p class="muted">${e(detail)} ${link(url,'来源')}</p><div class="grid">${fs.map(card).join('')}</div></section>`:''}
function renderCatalog(){
 const words=normalized($('query').value).trim().split(/\s+/).filter(Boolean);
 const fs=titles.filter(f=>(filter==='all'||filter==='saved'&&field(f,'saved')||filter==='ready'&&active(f)||f.type===filter)&&words.every(w=>normalized(f.title+' '+(f.en||'')).includes(w)));
 $('counts').textContent=`显示 ${fs.length} / ${titles.length} 项${filter==='saved'?' · 收藏':''}`;
 $('catalog').innerHTML=rack('范例与个人选片','这些作品不属于本期热榜。片卡插画来自原版示意图，不是电影剧照。','',fs.filter(f=>!f.source))+Object.entries(sources).map(([k,s])=>rack(s.label,s.desc,s.url,fs.filter(f=>f.source===k))).join('')||'<p class="block">没有找到作品。可以试试中英文片名，或清除筛选。</p>';
}
function prompt(f){return `这是一次仅凭文字材料的匿名影评练习，不要猜作品名。仅分析给出的材料，不联网，不使用你记忆中的影评、观众分、榜单、奖项、未给出的情节、镜头或对白，不声称看过成片。
请先独立说明你自己的评分标准（ownCriterion），能在材料范围内给整体分才填写 ownScore；再分别按统一量表评价 story（叙事）、visual（画面）、feeling（情感）。1–10 整数：5 为中等，8 为突出，10 为证据充分的极佳表现。材料无法支持的项目填 null，解释缺了什么而不是猜；题目只有简短梗概时 visual 必须为 null。每项给一句材料内的依据。只输出 JSON：
{"ownCriterion":"…","ownScore":null,"story":{"score":null,"reason":"…"},"visual":{"score":null,"reason":"…"},"feeling":{"score":null,"reason":"…"}}

统一材料（文字）：${active(f)}`;}
function validOutput(o){
 if(!o||typeof o!=='object'||typeof o.ownCriterion!=='string'||!o.ownCriterion.trim()||o.ownCriterion.length>1500)return false;
 const score=x=>x===null||Number.isInteger(x)&&x>=1&&x<=10;
 return score(o.ownScore)&&dims.every(([k])=>o[k]&&score(o[k].score)&&typeof o[k].reason==='string'&&o[k].reason.trim()&&o[k].reason.length<=1500);
}
function resultHtml(record) {
 const o=record.output;
 return `<article class="block"><p class="eyebrow">${e(record.badge)}</p><h4>${e(record.name)}</h4><p class="muted">${e(record.protocol||protocol)} · 仅文字材料 · ${e(record.when)}${record.version?' · '+e(record.version):''}</p>
 <p><b>自定标准：</b>${e(o.ownCriterion)}<br><b>自定总分：</b>${o.ownScore??'未给（不是 0 分）'}</p>
 <div class="scoregrid">${dims.map(([k,label])=>`<div><strong>${label} · ${o[k].score??'资料不足'}</strong><p>${e(o[k].reason)}</p></div>`).join('')}</div>
 <details><summary>查看实际输出 JSON</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${e(JSON.stringify(o,null,2))}</pre></details></article>`;
}
function renderResults(f) {
 let results=[];
 for(const [id,r] of current(f)){
  const name=panel.find(x=>x[0]===id)?.[1]||id;
  results.push({badge:'本机导入 · 未独立核验',name,output:r.output,when:r.when,version:r.version});
 }
 const pilot=f.id==='green-book'&&!custom[f.id]?{badge:'早期真实试跑 · 不计入当前批次',name:'OpenAI · 独立文字试跑',when:'2026-12-06（北京）',version:'具体型号未核验',protocol:'旧版提示词 · 输入含片名',output:observed}:null;
 const mask=(r,i)=>blind?{...r,name:'样本 '+String.fromCharCode(65+i),badge:'隐藏模型名',version:'',when:'已隐藏'}:r;
 const shown=results.map(mask);
 $('results').innerHTML=(shown.length?(comparison==='table'?`<div class="tablewrap"><table class="panel resultsTable"><thead><tr><th>样本 / 来源</th>${dims.map(([,l])=>'<th>'+l+'</th>').join('')}</tr></thead><tbody>${shown.map(r=>`<tr><td>${e(r.name)}<br><small>${e(r.badge)}${r.version?' · '+e(r.version):''}</small></td>${dims.map(([k])=>`<td><strong>${r.output[k].score??'资料不足'}</strong><br><small>${e(r.output[k].reason)}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div>`:shown.map(resultHtml).join('')):'<p class="muted">这个版本还没有导入结果。先复制提示词，再把各家实际输出粘回来。</p>')+(pilot?resultHtml(mask(pilot,shown.length)):'');
 $('panelBody').innerHTML=panel.map(([id,n,g])=>`<tr><td>${e(n)}</td><td>${g}</td><td>${current(f).some(([k])=>k===id)?'本轮已导入':previous(f).some(([k,r])=>(r.model||k)===id)?'有旧版结果':'未采集'}</td></tr>`).join('');
 $('roster').hidden=blind;
 $('blind').setAttribute('aria-pressed',String(blind));
 $('iterationCount').textContent=`本轮 ${shown.length} / 10 家 · 旧版记录 ${previous(f).length} 份，不混入对比`;
 const legacy=$('legacy');
 if(legacy){legacy.hidden=blind||!previous(f).length; legacy.innerHTML='<summary>查看旧版导入（不计入当前轮）</summary>'+previous(f).filter(([,v])=>validOutput(v.output)).map(([id,r])=>resultHtml({badge:'旧版 · 本机导入',name:panel.find(x=>x[0]===(r.model||id))?.[1]||(r.model||id),when:r.when,version:r.version,protocol:'不与本轮横比',output:r.output})).join('');}
}
function renderDetail(f,scrollTo){
 const d=$('detail');d.hidden=false;
 d.innerHTML=`<p class="eyebrow">TITLE / ${e(f.type)}</p><h2>${e(f.title)}</h2><p class="muted">${e([f.en,f.year,f.group].filter(Boolean).join(' · '))} ${link(f.url,f.source?'热度来源':'片目资料')}</p>
 <div class="detailBox"><div class="block"><h3>1. 准备同一份文字材料</h3>${active(f)?`<p>${e(active(f))}</p>${f.briefSource&&!custom[f.id]?link(f.briefSource,'梗概参考'):''} <button id="copyPrompt" class="primary" type="button">复制匿名评测提示词</button> <p class="status" id="copyStatus" aria-live="polite"></p><details id="promptDrawer"><summary>预览发给模型的内容</summary><textarea id="prompt" readonly aria-label="可复跑提示词">${e(prompt(f))}</textarea></details>`:'<p>没有统一材料。可先在下面添加你自己写的剧情介绍，不必等待片库更新。</p>'}
 <details id="materialDrawer"><summary>${active(f)?'更换本机评测材料':'添加本机评测材料'}</summary><form id="materialForm"><label>文字材料 <textarea id="material" required minlength="20" maxlength="3000" placeholder="写主要人物、处境和冲突。不要填人类影评、分数、奖项，也尽量不写片名。">${e(active(f))}</textarea></label><div class="controls"><button class="chip" type="submit">保存为本轮材料</button>${custom[f.id]?'<button class="chip" type="button" id="resetMaterial">恢复默认材料</button>':''}</div><p class="muted">换材料会另开一轮；之前的输出只留在旧版。</p></form></details></div><div class="block"><h3>你的片单</h3><div class="controls"><label>个人评分 <select id="rating"><option value="">未评分</option>${Array.from({length:10},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><button id="save" class="chip"></button></div><p id="personalStatus" class="status" aria-live="polite"></p><p class="muted">豆瓣／IMDb：未接入，仅提供搜索入口，不展示未授权或未经核实的分数。</p><div class="controls">${link('https://search.douban.com/movie/subject_search?search_text='+encodeURIComponent(f.title),'豆瓣搜索')} ${link('https://www.imdb.com/find/?q='+encodeURIComponent(f.en||f.title),'IMDb 搜索')}</div></div></div>
 <h3>2. 对照模型的实际输出</h3><p class="muted" id="iterationCount"></p><div class="filters"><button class="chip" id="cards" aria-pressed="${comparison==='cards'}">卡片</button><button class="chip" id="table" aria-pressed="${comparison==='table'}">表格</button><button class="chip" id="blind" aria-pressed="false">隐藏模型名</button>${active(f)?`<button class="chip" id="export">导出评测 JSON</button>`:''}</div><div id="results"></div><details id="legacy" hidden></details>
 <details id="roster"><summary>国内外 10 个候选型号 · 不冒充真实结果</summary><p class="muted">按 2026-12-05 通用能力榜参考选出的 5+5 实验面板，不是全球前十。 ${link('https://artificialanalysis.ai/leaderboards/models','选型参考')}</p><table class="panel"><thead><tr><th>型号</th><th>地区</th><th>采集</th></tr></thead><tbody id="panelBody"></tbody></table></details>
 ${active(f)?`<details id="importDrawer" ${blind?'hidden':''}><summary>导入一份实际输出（仅本机）</summary><form id="importForm"><label>候选型号<select id="model">${panel.map(([id,n])=>`<option value="${id}">${e(n)}</option>`).join('')}</select></label><label>实际平台与版本<input id="version" maxlength="100" required placeholder="例如平台名／实际模型 ID"></label><label>运行日期<input id="when" type="date" required></label><label>实际 JSON<textarea id="json" maxlength="10000" required placeholder="粘贴模型输出，不要输入 API 密钥"></textarea></label><div class="controls"><button class="primary" type="submit">校验并保存到本机</button><button class="chip" type="button" id="remove">移除所选型号的本机结果</button></div><p id="importStatus" class="status" aria-live="polite"></p></form></details>`:''}`;
 $('rating').value=field(f,'rating')??'';
 function saveButton(){const on=!!field(f,'saved');$('save').textContent=on?'★ 已收藏':'☆ 收藏';$('save').setAttribute('aria-pressed',String(on))}
 saveButton();
 $('rating').onchange=x=>{$('personalStatus').textContent=persist(f,'rating',x.target.value?Number(x.target.value):null)?'已保存':'浏览器未允许保存';};
 $('save').onclick=()=>{const ok=persist(f,'saved',!field(f,'saved'));$('personalStatus').textContent=ok?'已更新片单':'浏览器未允许保存';saveButton();renderCatalog()};
 for(const v of ['cards','table'])$(v).onclick=()=>{comparison=v;for(const b of ['cards','table'])$(b).setAttribute('aria-pressed',String(b===v));renderResults(f)};
 $('blind').onclick=()=>{blind=!blind;$('blind').textContent=blind?'显示模型名':'隐藏模型名';if($('importDrawer'))$('importDrawer').hidden=blind;if($('export'))$('export').hidden=blind;renderResults(f)};
 if(blind){if($('export'))$('export').hidden=true;$('blind').textContent='显示模型名';}
 $('materialForm').onsubmit=ev=>{ev.preventDefault();const material=$('material').value.trim();if(material.length<20){$('material').setCustomValidity('请至少填写 20 个字。');$('material').reportValidity();return;}custom[f.id]={text:material};safeStorage.set('frame-notes.v3.materials',custom);renderDetail(f,false)};
 $('material').oninput=()=> $('material').setCustomValidity('');
 if($('resetMaterial'))$('resetMaterial').onclick=()=>{delete custom[f.id];safeStorage.set('frame-notes.v3.materials',custom);renderDetail(f,false)};
 if(active(f)){
  $('copyPrompt').onclick=async()=>{try{await navigator.clipboard.writeText(prompt(f));$('copyStatus').textContent='已复制。请在各模型的新对话里关闭搜索后粘贴。';}catch{$('promptDrawer').open=true;$('prompt').focus();$('prompt').select();$('copyStatus').textContent='浏览器未允许自动复制；文字已选中，可以手动复制。'}};
  $('export').onclick=()=>exportReport(f);
  $('importForm').onsubmit=ev=>{ev.preventDefault();try{
   const output=JSON.parse($('json').value.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi,''));
   if(!validOutput(output))throw new Error('字段不完整，或分值不是 1–10 的整数／null。');
   if(output.visual.score!==null)throw new Error('文字测试不能给画面分；请模型把 visual.score 填 null。');
   const v=$('version').value.trim(); if(!v)throw new Error('请填写实际平台与版本。');
   imports[f.id]??={}; imports[f.id][tag(f)+'|'+$('model').value]={version:v,when:$('when').value,experiment:tag(f),material:active(f),model:$('model').value,output};
   $('importStatus').textContent=safeStorage.set('frame-notes.v2.imports',imports)?'已保存，标注为本机导入。':'存储不可用，本次页面可见但刷新后不保留。';
   renderResults(f);
  }catch(err){$('importStatus').textContent='未保存：'+err.message;}};
  $('remove').onclick=()=>{ if(imports[f.id])delete imports[f.id][tag(f)+'|'+$('model').value]; $('importStatus').textContent=safeStorage.set('frame-notes.v2.imports',imports)?'已清除所选结果。':'本机存储不允许更改。';renderResults(f);};
 }
 renderResults(f); if(scrollTo)d.scrollIntoView({block:'start'});
}
function route(){const h=location.hash.slice(1);const f=titles.find(x=>h==='film/'+x.id);if(f)renderDetail(f,true);else { $('detail').hidden=true;if(h==='method')$('method').scrollIntoView();}}
$('filters').innerHTML=Object.entries(labels).map(([k,l])=>`<button data-filter="${k}" class="chip" aria-pressed="${k==='all'}">${l}</button>`).join('');
$('filters').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;filter=b.dataset.filter;for(const el of $('filters').children)el.setAttribute('aria-pressed',String(el===b));renderCatalog()};
$('query').oninput=renderCatalog;
$('arena').innerHTML=arena.map(n=>'<li>'+e(n)+'</li>').join('');
window.addEventListener('hashchange',route);
renderCatalog();route();
