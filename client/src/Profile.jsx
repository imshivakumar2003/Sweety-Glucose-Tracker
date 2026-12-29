import React,{useState,useEffect} from "react";
export function fields(form){
  const {age,gender,city}=Object.fromEntries(new FormData(form));
  return {age:age?Number(age):null,gender:gender||null,city:city||null};
}
export function Fields({data={}}){
  return <fieldset className="details"><legend>About you · optional</legend>
    <small>Only your account can view these details in Sweety. This local demo stores them on this PC. Use fictional details only.</small>
    <label>Age in years (optional)<input name="age" type="number" min="1" max="120" defaultValue={data.age??""}/></label>
    <label>Gender (optional)<select name="gender" defaultValue={data.gender??""}><option value="">Leave blank</option>
      {["Woman","Man","Nonbinary","Another gender","Prefer not to say"].map(g=><option key={g}>{g}</option>)}</select></label>
    <label>City or region (optional)<input name="city" maxLength={60} autoComplete="off" placeholder="No street address" defaultValue={data.city??""}/></label>
  </fieldset>
}
export function Profile({api,token,onLogout}){
  const [data,set]=useState(null),[message,say]=useState(""),[busy,lock]=useState(false);
  useEffect(()=>{api("/profile",{token}).then(set).catch(e=>e.status===401?onLogout():say(e.message))},[token,onLogout]);
  async function save(e){
    e.preventDefault(); lock(true);say("");
    try{set(await api("/profile",{token,method:"PUT",body:fields(e.currentTarget)}));say("Profile saved.")}
    catch(e){if(e.status===401)onLogout();else say(e.message)}
    finally{lock(false)}
  }
  return <details className="card private"><summary>My private profile</summary>
    {data?<form onSubmit={save} onChange={()=>say("")}><Fields data={data}/><button disabled={busy}>Save profile</button></form>:!message&&"Loading…"}
    <div role="status">{message}</div></details>
}
