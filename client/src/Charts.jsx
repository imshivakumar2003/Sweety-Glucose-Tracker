import React from "react";
import {averages} from "./stats.js";
export function Charts({rows,slots}){
 if(!rows.length)return null;
 const days=averages(rows,"date"), groups=averages(rows,"slot");
 const first=days[0],last=days.at(-1);
 const low=Math.floor(Math.min(...days.map(d=>d.value))/10)*10-10;
 const high=Math.ceil(Math.max(...days.map(d=>d.value))/10)*10+10;
 const points=days.map(d=>({...d,x:days.length===1?260:48+438*(Date.parse(d.k)-Date.parse(first.k))/(Date.parse(last.k)-Date.parse(first.k)),y:158-136*(d.value-low)/(high-low)}));
 return <div className="plots"><section><h3>Daily average · mg/dL</h3>
 <svg viewBox="0 0 510 194" role="img" aria-label="Daily average glucose by date in milligrams per deciliter. Values listed below.">
 {[high,(high+low)/2,low].map((v,i)=><g key={v}><text x="0" y={28+i*68}>{v}</text><path d={"M44 "+(22+i*68)+"h450"} stroke="#dcd9ee"/></g>)}
 <polyline points={points.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke="#6552b9" strokeWidth="3"/>
 {points.map(p=><circle key={p.k} cx={p.x} cy={p.y} r="5" fill="#6552b9"><title>{p.k} · {p.value.toFixed(1)} mg/dL</title></circle>)}
 <text x="44" y="186">{first.k}</text>{days.length>1&&<text x="494" y="186" textAnchor="end">{last.k}</text>}
 </svg>
 <p>{days.length===1?"One recorded day. Add another day to see a trend.":"Line connects recorded days only. Missing days are excluded."}</p>
 <details><summary>Daily values ({days.length})</summary>{days.map(d=><div key={d.k}>{d.k} · {d.value.toFixed(1)} mg/dL ({d.n})</div>)}</details></section>
 <section><h3>Average by slot · mg/dL</h3>{Object.entries(slots).map(([k,label])=>{
 const g=groups.find(d=>d.k===k);
 return <div className="slotbar" key={k}>{label} <strong>{g?g.value.toFixed(1)+" ("+g.n+")":"—"}</strong>
 <div><i style={{width:(g?g.value/Math.max(...groups.map(x=>x.value))*100:0)+"%"}}/></div></div>})}
 <small>Counts in parentheses. Bars compare recorded averages. A dash means no readings.</small></section></div>
}
export function Care(){
 return <section className="card history care"><p className="eyebrow">GENERAL EDUCATION</p><h2>Everyday glucose care</h2>
 <ul><li>Keep a log on the schedule your care team recommends. Bring it to appointments to discuss patterns.</li>
 <li>Ask your care team about your personal targets, balanced meals and a physical activity plan that fits your routine.</li>
 <li>Take medicines as prescribed. Discuss questions with your prescriber.</li></ul>
 <p>This demo is for learning only. It does not provide medical advice. Seek medical guidance for unusual readings or symptoms.</p>
 <a href="https://www.cdc.gov/diabetes/treatment/">CDC · Diabetes care</a> · <a href="https://www.cdc.gov/diabetes/diabetes-testing/monitoring-blood-sugar.html">CDC · Monitoring</a> · <a href="https://www.niddk.nih.gov/health-information/diabetes/overview/managing-diabetes">NIDDK · Managing diabetes</a></section>
}
