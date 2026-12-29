export const SLOTS = Object.freeze({morning:"Morning (fasting)", breakfast:"After breakfast", lunch:"After lunch", dinner:"After dinner"});
export class InputError extends Error {
  constructor(message, status=400) { super(message); this.status=status; }
}
export function today(timeZone=process.env.APP_TIMEZONE || "Asia/Kolkata") {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const get = name => parts.find(p=>p.type===name).value;
  return get("year")+"-"+get("month")+"-"+get("day");
}
export function validDate(d) {
  if(typeof d!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const parsed=new Date(d+"T00:00:00Z");
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0,10)===d;
}
export function validateReading(body, maxDate=today()) {
  const {date,slot,value}=body || {};
  if(!validDate(date)) throw new InputError("Please enter a valid date.");
  if(date>maxDate) throw new InputError("Date cannot be in the future.");
  if(!Object.hasOwn(SLOTS,slot)) throw new InputError("Please select a time slot.");
  if(value===undefined || value===null || value==="") throw new InputError("Please enter a glucose value.");
  if(typeof value!=="number" || !Number.isInteger(value) || value<40 || value>600) throw new InputError("Value must be a whole number between 40 and 600 mg/dl.");
  return {date,slot,value};
}
export function reportRange(type,date) {
  if(!validDate(date)) throw new InputError("Please enter a valid report date.");
  const [y,m]=date.split("-").map(Number);
  const monthStart=date.slice(0,7)+"-01";
  if(type==="daily") return {from:date,to:date};
  if(type==="mtd") return {from:monthStart,to:date};
  if(type==="monthly"){
    const prev=new Date(Date.UTC(y,m-2,1)), end=new Date(Date.UTC(y,m-1,0));
    return {from:prev.toISOString().slice(0,10),to:end.toISOString().slice(0,10)};
  }
  throw new InputError("Unknown report type.");
}
export function summarize(readings) {
  const values=readings.map(r=>Number(r.value));
  if(!values.length) return {count:0,highest:null,lowest:null,average:null};
  return {count:values.length,highest:Math.max(...values),lowest:Math.min(...values),average:Math.round(values.reduce((a,b)=>a+b,0)/values.length*10)/10};
}
