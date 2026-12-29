export function history(rows,{from,to,slot}){
 return rows.filter(r=>(!from||r.date>=from)&&(!to||r.date<=to)&&(!slot||r.slot===slot));
}
export function averages(rows,key){
 const groups=new Map();
 for(const row of rows){
   const k=row[key], g=groups.get(k)||{sum:0,n:0};
   g.sum+=row.value;g.n++;groups.set(k,g);
 }
 return [...groups.keys()].sort().map(k=>({k,value:groups.get(k).sum/groups.get(k).n,n:groups.get(k).n}));
}
