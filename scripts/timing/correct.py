"""The correction mode of the review pages and of the listening sheet: play, see the words lit, move a word's start or
mark it wrong, and export what was heard as JSON (format "timing-corrections"). One self-contained page; it uses no
network and sends nothing anywhere. Edits are kept in the browser until exported.

An item is one recording or one short clip of it:
  dict(item, track, kind: 'kirtan'|'paath'|'nitnem', title, offset, duration, audio: URL or data URI,
       lines: [[[word, start|None, end|None, agreed 0/1], ...], ...])     times are the recording's own, in seconds
  optionally peaks: [0..1] for a clickable waveform
"""
import html
import json
from pathlib import Path

PAGE = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>__TITLE__</title>
<style>
body{font:17px/1.5 system-ui,sans-serif;background:#F5EFE4;color:#12303F;margin:0 auto;max-width:1000px;padding:0 16px 200px}
section{border:2px solid #12303F;border-radius:8px;padding:12px;margin:16px 0}
section.done{border-color:#2f7d4f;border-width:4px}
button,select,.tick{min-height:48px;min-width:48px;font:inherit;border:2px solid #12303F;border-radius:8px;background:#fff;color:#12303F;padding:0 12px;cursor:pointer}
button.main,.tick.on{background:#F2B134}
audio{width:100%;margin:8px 0}
.l{font-family:'Noto Sans Gurmukhi',system-ui,sans-serif;font-size:26px;line-height:2.2;margin:4px 0}
.w{display:inline-block;padding:0 6px;border-radius:6px;cursor:pointer;border:2px solid transparent}
.w.off{text-decoration:underline wavy #a4282b}.w.mute{opacity:.4;cursor:default}
.w.on{background:#F2B134}.w.sel{border-color:#12303F}
.w.moved{background:#bfe3cc}.w.wrong{background:#f3c1c1;text-decoration:line-through}
#bar{position:fixed;left:0;right:0;bottom:0;background:#12303F;color:#F5EFE4;padding:10px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#bar button{border-color:#F5EFE4}
textarea{width:100%;font:inherit;border:2px solid #12303F;border-radius:8px}
.t{font-size:13px;opacity:.7}pre{white-space:pre-wrap;font-size:13px}
</style>
<body>
<h1>__TITLE__</h1>
<div>__INTRO__</div>
<p><button class="main" id="export">Export corrections</button>
<label class="tick">Load an earlier export <input type="file" id="import" accept=".json"></label>
<span id="progress"></span></p>
<div id="items"></div>
<div id="bar">
 <span id="info">Click a word to hear it from its start.</span>
 <button data-do="play">Play / pause (space)</button>
 <button data-do="again">Hear word again (g)</button>
 <button data-do="-0.25">-0.25 s (A)</button><button data-do="-0.05">-0.05 s (a)</button>
 <button data-do="0.05">+0.05 s (d)</button><button data-do="0.25">+0.25 s (D)</button>
 <button data-do="now">Starts here (s)</button>
 <button data-do="wrong">Wrong (x)</button><button data-do="reset">Undo word (r)</button>
 <button data-do="next">Next word (right arrow)</button>
</div>
<script>
const ITEMS=__DATA__;
const KEY='timing-corrections:'+__KEY__;
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const st=id=>saved[id]||(saved[id]={checked:false,until:0,note:'',words:{}});
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}count()};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const views=[];let sel=null,active=null;
const clock=(v,t)=>t-v.item.offset;
const startOf=(v,w)=>{const c=st(v.item.item).words[w.k];return c&&c.start!==undefined?c.start:w.start};
function paint(v,w){const c=st(v.item.item).words[w.k];w.el.classList.toggle('moved',!!c&&c.verdict==='moved');w.el.classList.toggle('wrong',!!c&&c.verdict==='wrong')}
function show(){if(!sel)return;const[v,w]=sel;const c=st(v.item.item).words[w.k];
 document.getElementById('info').textContent=w.text+'  start '+startOf(v,w).toFixed(2)+' s'+(c?' ('+c.verdict+')':'')}
function select(v,w,play){if(sel)sel[1].el.classList.remove('sel');sel=[v,w];active=v;w.el.classList.add('sel');show();
 if(play){v.audio.currentTime=Math.max(0,clock(v,startOf(v,w)));v.audio.play()}}
function set(v,w,change){const s=st(v.item.item).words;if(change===null)delete s[w.k];else s[w.k]=Object.assign(s[w.k]||{},change);paint(v,w);show();keep()}
function move(v,w,t){const lo=v.item.offset,hi=lo+v.item.duration;set(v,w,{verdict:'moved',start:Math.round(Math.min(hi,Math.max(lo,t))*100)/100})}
function act(d){
 if(d==='play'){const a=(active||views[0]).audio;a.paused?a.play():a.pause();return}
 if(!sel)return;const[v,w]=sel;
 if(d==='again')select(v,w,true);
 else if(d==='now')move(v,w,v.item.offset+v.audio.currentTime);
 else if(d==='wrong')set(v,w,{verdict:'wrong',start:w.start});
 else if(d==='reset')set(v,w,null);
 else if(d==='next'||d==='prev'){const n=v.words[v.words.indexOf(w)+(d==='next'?1:-1)];if(n)select(v,n,true)}
 else{move(v,w,startOf(v,w)+parseFloat(d));select(v,w,true)}
}
for(const item of ITEMS){
 const box=el('section'),v={item,words:[],box};views.push(v);
 box.appendChild(el('h2','',item.title));
 if(item.peaks){const c=el('canvas');c.width=item.peaks.length;c.height=90;c.style.cssText='width:100%;height:90px;cursor:pointer';box.appendChild(c);v.canvas=c;
  c.onclick=e=>{a.currentTime=(e.offsetX/c.clientWidth)*(a.duration||item.duration);a.play()}}
 const a=el('audio');a.controls=true;a.preload='metadata';a.src=item.audio;v.audio=a;box.appendChild(a);
 a.onplay=()=>{active=v;for(const o of views)if(o!==v)o.audio.pause()};
 const speed=el('select');for(const r of [1,0.75,0.5]){const o=el('option','','Speed '+r+'x');o.value=r;speed.appendChild(o)}
 speed.onchange=()=>{a.playbackRate=+speed.value};box.appendChild(speed);
 let k=0;
 item.lines.forEach((line,li)=>{const p=el('div','l');
  const first=line.find(x=>x[1]!==null);p.appendChild(el('span','t',first?first[1].toFixed(1)+'  ':''));
  line.forEach((x,wi)=>{const s=el('span','w'+(x[3]===0?' off':'')+(x[1]===null?' mute':''),x[0]);
   if(x[1]!==null){const w={k:k,line:li,word:wi,text:x[0],start:x[1],end:x[2],el:s};v.words.push(w);s.onclick=()=>select(v,w,true)}
   k++;p.appendChild(s);p.appendChild(document.createTextNode(' '))});
  box.appendChild(p)});
 const row=el('p');
 const done=el('button','tick');
 const label=()=>{const c=st(item.item).checked;done.textContent=c?'Checked: I listened, unmarked words are right':'Mark as checked (after listening)';done.classList.toggle('on',c);box.classList.toggle('done',c)};
 done.onclick=()=>{st(item.item).checked=!st(item.item).checked;keep();label()};
 row.appendChild(done);
 if(item.duration>120){const upto=el('button','','Checked up to here');const said=el('span','t');
  const tell=()=>{said.textContent=st(item.item).until?' checked up to '+st(item.item).until.toFixed(1)+' s':''};
  upto.onclick=()=>{st(item.item).until=Math.round((item.offset+a.currentTime)*10)/10;keep();tell()};
  row.appendChild(upto);row.appendChild(said);v.tell=tell;tell()}
 box.appendChild(row);
 const note=el('textarea');note.rows=2;note.placeholder='Notes: for example another line is sung, or sung words are not shown';
 note.value=st(item.item).note;note.oninput=()=>{st(item.item).note=note.value;keep()};box.appendChild(note);
 v.refresh=()=>{label();note.value=st(item.item).note;v.words.forEach(w=>paint(v,w));v.tell&&v.tell()};
 v.refresh();
 document.getElementById('items').appendChild(box);
}
function count(){document.getElementById('progress').textContent=views.filter(v=>st(v.item.item).checked).length+' of '+views.length+' checked'}
count();
document.querySelectorAll('#bar button').forEach(b=>{b.onclick=()=>act(b.dataset.do)});
document.addEventListener('keydown',e=>{if(/TEXTAREA|SELECT|INPUT/.test(e.target.tagName))return;
 const map={' ':'play',g:'again',a:'-0.05',A:'-0.25',d:'0.05',D:'0.25',s:'now',x:'wrong',r:'reset',ArrowRight:'next',ArrowLeft:'prev'};
 if(map[e.key]){e.preventDefault();act(map[e.key])}});
function loop(){const v=active;if(v){const t=v.item.offset+v.audio.currentTime;let on=null;
  for(const w of v.words){const s=startOf(v,w);if(s<=t&&t<Math.max(w.end,s+0.3))on=w}
  if(v.on!==on){v.on&&v.on.el.classList.remove('on');v.on=on;on&&on.el.classList.add('on')}}
 for(const o of views)if(o.canvas){const g=o.canvas.getContext('2d'),n=o.canvas.width;g.clearRect(0,0,n,90);g.fillStyle='#12303F';
  o.item.peaks.forEach((p,i)=>g.fillRect(i,45-p*44,1,Math.max(1,p*88)));g.fillStyle='#a4282b';g.fillRect(o.audio.currentTime/(o.audio.duration||o.item.duration)*n,0,2,90)}
 requestAnimationFrame(loop)}
loop();
document.getElementById('export').onclick=()=>{
 const out={format:'timing-corrections',version:1,exported:new Date().toISOString(),items:views.map(v=>{const s=st(v.item.item);return{
  item:v.item.item,track:v.item.track,kind:v.item.kind,offset:v.item.offset,duration:v.item.duration,
  checked:s.checked,checked_until:s.until,note:s.note,
  words:v.words.map(w=>{const c=s.words[w.k];return{k:w.k,line:w.line,word:w.word,w:w.text,model_start:w.start,model_end:w.end,
   start:c&&c.start!==undefined?c.start:w.start,verdict:c?c.verdict:'ok'}})}})};
 const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));
 a.download='timing-corrections-'+out.exported.slice(0,16).replace(/[:T]/g,'-')+'.json';document.body.appendChild(a);a.click();a.remove()};
document.getElementById('import').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{
 const j=JSON.parse(t);if(j.format!=='timing-corrections'){alert('That file is not a corrections export.');return}
 for(const it of j.items){const s=st(it.item);s.checked=!!it.checked;s.until=it.checked_until||0;s.note=it.note||'';s.words={};
  for(const w of it.words)if(w.verdict!=='ok')s.words[w.k]={verdict:w.verdict,start:w.start}}
 keep();views.forEach(v=>v.refresh())})};
</script>
__EXTRA__
</body></html>
"""


def safe_json(obj):
    """JSON that cannot end the script element it sits in."""
    return json.dumps(obj, ensure_ascii=False).replace('<', '\\u003c')


def write(path, title, intro, items, key, extra=''):
    """intro and extra are trusted HTML written by us; titles and words are data."""
    page = (PAGE.replace('__TITLE__', html.escape(title)).replace('__INTRO__', intro).replace('__EXTRA__', extra)
            .replace('__KEY__', safe_json(key)).replace('__DATA__', safe_json(items)))
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(page, encoding='utf-8')
