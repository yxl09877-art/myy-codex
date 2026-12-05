'use strict';
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const link=(url,label)=>url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`:'';
const dims=[['story','叙事'],['visual','画面'],['feeling','情感']];
const labels={'all':'全部','电影':'电影','剧集':'剧集','saved':'收藏'};
let filter='all',comparison='cards';
const safeStorage={
 get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
};
const account=safeStorage.get('frame-notes.v2.personal',{});
const imports=safeStorage.get('frame-notes.v2.imports',{});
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
 const fs=titles.filter(f=>(filter==='all'||filter==='saved'&&field(f,'saved')||f.type===filter)&&words.every(w=>normalized(f.title+' '+(f.en||'')).includes(w)));
 $('counts').textContent=`显示 ${fs.length} / ${titles.length} 项${filter==='saved'?' · 收藏':''}`;
 $('catalog').innerHTML=rack('范例与个人选片','这些作品不属于本期热榜。片卡插画来自原版示意图，不是电影剧照。','',fs.filter(f=>!f.source))+Object.entries(sources).map(([k,s])=>rack(s.label,s.desc,s.url,fs.filter(f=>f.source===k))).join('')||'<p class="block">没有找到作品。可以试试中英文片名，或清除筛选。</p>';
}
function prompt(f){return `仅凭以下自写剧情材料评价，不搜索、也不要借用人类评分、影评、榜单、奖项及已有印象。不要声称看过未提供的片段或影片。以中文输出一个 JSON 对象：ownCriterion（自定评分标准），ownScore（1–10 整数或 null，不强求总分），story（叙事）、visual（画面）、feeling（情感）三项各含 score（1–10 整数或 null）及 reason（一句基于材料的理由）。固定量表 5 表示中等、8 表示突出、10 表示有充分证据支持的极佳表现。文字没有提供画面或声音时不要猜，相关分数填 null。主题解读说成可能性；不添加情节或剧透。
资料 a1：《${f.title}》
${f.brief}`;}
function validOutput(o){
 if(!o||typeof o!=='object'||typeof o.ownCriterion!=='string'||!o.ownCriterion.trim()||o.ownCriterion.length>1500)return false;
 const score=x=>x===null||Number.isInteger(x)&&x>=1&&x<=10;
 return score(o.ownScore)&&dims.every(([k])=>o[k]&&score(o[k].score)&&typeof o[k].reason==='string'&&o[k].reason.trim()&&o[k].reason.length<=1500);
}
function resultHtml(record) {
 const o=record.output;
 return `<article class="block"><p class="eyebrow">${e(record.badge)}</p><h4>${e(record.name)}</h4><p class="muted">资料 a1 · 提示词 v1 · 仅文字梗概 · ${e(record.when)}${record.version?' · '+e(record.version):''}</p>
 <p><b>自定标准：</b>${e(o.ownCriterion)}<br><b>自定总分：</b>${o.ownScore??'未给（不是 0 分）'}</p>
 <div class="scoregrid">${dims.map(([k,label])=>`<div><strong>${label} · ${o[k].score??'资料不足'}</strong><p>${e(o[k].reason)}</p></div>`).join('')}</div>
 <details><summary>查看实际输出 JSON</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${e(JSON.stringify(o,null,2))}</pre></details></article>`;
}
function renderResults(f) {
 let results=[];
 if(f.id==='green-book') results.push({badge:'真实试跑 · 非十家面板结果',name:'OpenAI · 本次开发中的独立文本试跑',when:'2026-12-06（北京时间）',version:'具体产品／版本未公开核验，不是已确认的 Codex 型号',output:observed});
 const items=imports[f.id]||{};
 for(const [id,name] of panel){const r=items[id];if(r&&validOutput(r.output))results.push({badge:'本机导入 · 未独立核验',name,output:r.output,when:r.when,version:r.version});}
 $('results').innerHTML=results.length?(comparison==='table'?`<div class="tablewrap"><table class="panel"><thead><tr><th>样本 / 来源</th>${dims.map(([,l])=>'<th>'+l+'</th>').join('')}</tr></thead><tbody>${results.map(r=>`<tr><td>${e(r.name)}<br><small>${e(r.badge)}</small></td>${dims.map(([k])=>`<td title="${e(r.output[k].reason)}">${r.output[k].score??'资料不足'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:results.map(resultHtml).join('')):'<p class="muted">未采集。没有模型结果时不会显示假评分。</p>';
 $('panelBody').innerHTML=panel.map(([id,n,g])=>`<tr><td>${e(n)}</td><td>${g}</td><td>${items[id]&&validOutput(items[id].output)?'本机导入':'未采集'}</td></tr>`).join('');
}
function renderDetail(f,scrollTo){
 const d=$('detail');d.hidden=false;
 d.innerHTML=`<p class="eyebrow">TITLE / ${e(f.type)}</p><h2>${e(f.title)}</h2><p class="muted">${e([f.en,f.year,f.group].filter(Boolean).join(' · '))} ${link(f.url,f.source?'热度来源':'片目资料')}</p>
 <div class="detailBox"><div class="block"><h3>评测输入</h3>${f.brief?`<p>${e(f.brief)}</p><details><summary>查看可复跑提示词</summary><textarea id="prompt" readonly aria-label="可复跑提示词">${e(prompt(f))}</textarea></details>`:'<p>尚未整理统一素材。这条目前只作为片目或热度样本，暂不接受模型分数。</p>'}</div><div class="block"><h3>你的片单</h3><div class="controls"><label>个人评分 <select id="rating"><option value="">未评分</option>${Array.from({length:10},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><button id="save" class="chip"></button></div><p id="personalStatus" class="status" aria-live="polite"></p><p class="muted">豆瓣／IMDb：未接入，仅提供搜索入口，不展示未授权或未经核实的分数。</p><div class="controls">${link('https://search.douban.com/movie/subject_search?search_text='+encodeURIComponent(f.title),'豆瓣搜索')} ${link('https://www.imdb.com/find/?q='+encodeURIComponent(f.en||f.title),'IMDb 搜索')}</div></div></div>
 <h3>AI 评价对比</h3><div class="filters"><button class="chip" id="cards" aria-pressed="${comparison==='cards'}">卡片</button><button class="chip" id="table" aria-pressed="${comparison==='table'}">表格</button></div><div id="results"></div>
 <details ${f.id==='green-book'?'open':''}><summary>国内外 10 个候选型号 · 不冒充真实结果</summary><p class="muted">按 2026-12-05 通用能力榜参考选出的 5+5 实验面板，不是全球前十。 ${link('https://artificialanalysis.ai/leaderboards/models','选型参考')}</p><table class="panel"><thead><tr><th>型号</th><th>地区</th><th>采集</th></tr></thead><tbody id="panelBody"></tbody></table></details>
 ${f.brief?`<details><summary>导入一份实际输出（仅本机）</summary><form id="importForm"><label>候选型号<select id="model">${panel.map(([id,n])=>`<option value="${id}">${e(n)}</option>`).join('')}</select></label><label>实际平台与版本<input id="version" maxlength="100" required placeholder="例如平台名／实际模型 ID"></label><label>运行日期<input id="when" type="date" required></label><label>实际 JSON<textarea id="json" maxlength="10000" required placeholder="粘贴模型输出，不要输入 API 密钥"></textarea></label><div class="controls"><button class="primary" type="submit">校验并保存到本机</button><button class="chip" type="button" id="remove">移除所选型号的本机结果</button></div><p id="importStatus" class="status" aria-live="polite"></p></form></details>`:''}`;
 $('rating').value=field(f,'rating')??'';
 function saveButton(){const on=!!field(f,'saved');$('save').textContent=on?'★ 已收藏':'☆ 收藏';$('save').setAttribute('aria-pressed',String(on))}
 saveButton();
 $('rating').onchange=x=>{$('personalStatus').textContent=persist(f,'rating',x.target.value?Number(x.target.value):null)?'已保存':'浏览器未允许保存';};
 $('save').onclick=()=>{const ok=persist(f,'saved',!field(f,'saved'));$('personalStatus').textContent=ok?'已更新片单':'浏览器未允许保存';saveButton();renderCatalog()};
 for(const v of ['cards','table'])$(v).onclick=()=>{comparison=v;for(const b of ['cards','table'])$(b).setAttribute('aria-pressed',String(b===v));renderResults(f)};
 if(f.brief){
  $('importForm').onsubmit=ev=>{ev.preventDefault();try{
   const output=JSON.parse($('json').value.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi,''));
   if(!validOutput(output))throw new Error('字段不完整，或分值不是 1–10 的整数／null。');
   const v=$('version').value.trim(); if(!v)throw new Error('请填写实际平台与版本。');
   imports[f.id]??={}; imports[f.id][$('model').value]={version:v,when:$('when').value,output};
   $('importStatus').textContent=safeStorage.set('frame-notes.v2.imports',imports)?'已保存，标注为本机导入。':'存储不可用，本次页面可见但刷新后不保留。';
   renderResults(f);
  }catch(err){$('importStatus').textContent='未保存：'+err.message;}};
  $('remove').onclick=()=>{ if(imports[f.id])delete imports[f.id][$('model').value]; $('importStatus').textContent=safeStorage.set('frame-notes.v2.imports',imports)?'已清除所选结果。':'本机存储不允许更改。';renderResults(f);};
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
