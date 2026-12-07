"""A self-contained page for checking one recording by eye and ear: waveform, the words lit in time, click to seek.
Words the two models disagree about are marked. The audio is read from where it is; nothing is copied."""
import html
import json
from pathlib import Path

import numpy as np

PAGE = """<!doctype html><meta charset="utf-8"><title>__TITLE__</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;background:#F5EFE4;color:#12303F;margin:0;padding:16px}
#top{position:sticky;top:0;background:#F5EFE4;padding-bottom:8px;border-bottom:1px solid #12303F}
audio{width:100%}canvas{width:100%;height:90px;display:block;cursor:pointer}
.l{font-size:24px;line-height:2;margin:4px 0}.w{cursor:pointer;padding:0 3px;border-radius:4px}
.on{background:#F2B134}.off{text-decoration:underline wavy #a4282b}.mute{opacity:.45}
.t{font-size:12px;opacity:.7;margin-right:8px}pre{white-space:pre-wrap;font-size:13px}
</style>
<div id="top"><h2>__TITLE__</h2><div>__SUMMARY__</div><canvas id="c" width="1600" height="90"></canvas>
<audio id="a" controls preload="auto" src="__SRC__"></audio>
<div>Time <b id="now">0.0</b> s. Click a word or the waveform to jump there. Wavy underline: the two models disagree.</div></div>
<div id="text"></div><h3>Checks (automatic; nobody has listened)</h3><pre>__QA__</pre>
<script>
const D=__DATA__,P=__PEAKS__,a=document.getElementById('a'),c=document.getElementById('c'),g=c.getContext('2d');
const box=document.getElementById('text'),W=[];
for(const l of D.lines){const p=document.createElement('div');p.className='l';const t=document.createElement('span');t.className='t';
t.textContent=l.start.toFixed(1);p.appendChild(t);for(const w of l.words){const s=document.createElement('span');
s.className='w'+(w[3]===0?' off':'')+(w[1]===null?' mute':'');s.textContent=w[0];if(w[1]!==null){s.onclick=()=>{a.currentTime=w[1];a.play()};W.push([w[1],w[2],s])}
p.appendChild(s);p.appendChild(document.createTextNode(' '))}box.appendChild(p)}
const dur=()=>a.duration||D.duration;
c.onclick=e=>{a.currentTime=(e.offsetX/c.clientWidth)*dur();a.play()};
let cur=null;
function find(t){let lo=0,hi=W.length-1,k=-1;while(lo<=hi){const m=(lo+hi)>>1;if(W[m][0]<=t){k=m;lo=m+1}else hi=m-1}return k>=0&&t<W[k][1]+1.2?W[k][2]:null}
function draw(){const t=a.currentTime;g.clearRect(0,0,1600,90);g.fillStyle='#12303F';P.forEach((v,i)=>g.fillRect(i,45-v*44,1,Math.max(1,v*88)));
g.fillStyle='rgba(242,177,52,.5)';for(const w of W)g.fillRect(w[0]/dur()*1600,80,Math.max(1,(w[1]-w[0])/dur()*1600),10);
g.fillStyle='#a4282b';g.fillRect(t/dur()*1600,0,2,90);document.getElementById('now').textContent=t.toFixed(1);
const el=find(t);if(el!==cur){cur&&cur.classList.remove('on');cur=el;if(el){el.classList.add('on');const r=el.getBoundingClientRect();
if(r.top<260||r.bottom>innerHeight)el.scrollIntoView({block:'center'})}}requestAnimationFrame(draw)}
draw();
</script>
"""


def peaks(pcm, n=1600):
    step = max(1, len(pcm) // n)
    p = np.array([np.abs(pcm[i:i + step]).max() if i < len(pcm) else 0 for i in range(0, step * n, step)], np.float32)
    return [round(float(v), 2) for v in p / max(1e-6, p.max())]


def write(path, audio_path, title, summary, lines, qa, pcm, duration):
    """lines: [{start, words: [[text, start|None, end|None, agreed 0/1]]}]"""
    safe = lambda o: json.dumps(o, ensure_ascii=False).replace('<', '\\u003c')
    page = (PAGE.replace('__TITLE__', html.escape(title)).replace('__SUMMARY__', html.escape(summary))
            .replace('__SRC__', Path(audio_path).resolve().as_uri()).replace('__QA__', html.escape(json.dumps(qa, ensure_ascii=False, indent=1)))
            .replace('__DATA__', safe(dict(lines=lines, duration=duration))).replace('__PEAKS__', safe(peaks(pcm))))
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(page, encoding='utf-8')
