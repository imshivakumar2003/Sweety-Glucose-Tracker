import "dotenv/config";
import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFile} from "node:fs/promises";
import {today} from "../src/rules.js";

test("registration, login, user isolation, duplicate slots, CRUD and reports against PostgreSQL",
  {skip:!process.env.TEST_DATABASE_URL && "Set TEST_DATABASE_URL to a dedicated test database."},
  async()=>{
    const {default:pg}=await import("pg");
    const {createApp}=await import("../src/app.js");
    const pool=new pg.Pool({connectionString:process.env.TEST_DATABASE_URL});
    const emails=[randomUUID()+"@example.com",randomUUID()+"@example.com"];
    let server;
    try {
      await pool.query(await readFile(new URL("../schema.sql",import.meta.url),"utf8"));
      server=createApp(pool,"test-secret-not-for-production-123").listen(0);
      const base="http://127.0.0.1:"+server.address().port+"/api";
      async function req(path,method="GET",body,token){
        const res=await fetch(base+path,{method,headers:{...(body===undefined?{}:{"Content-Type":"application/json"}),...(token?{Authorization:"Bearer "+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
        return {status:res.status,data:res.status===204?null:await res.json()};
      }
      const alice=(await req("/auth/register","POST",{name:"Alice",age:32,gender:"Woman",city:"Pune",email:emails[0],password:"TestPass123!"})).data;
      const bob=(await req("/auth/register","POST",{name:"Bob",email:emails[1],password:"TestPass123!"})).data;
      assert.ok(alice.token);assert.ok(bob.token);
      assert.equal((await req("/profile")).status,401);
      const get=async token=>(await req("/profile","GET",undefined,token)).data;
      assert.deepEqual(await get(alice.token),{age:32,gender:"Woman",city:"Pune"});
      assert.equal((await req("/auth/register","POST",{name:"X",email:emails[1],password:"TestPass123!",age:-1})).status,400);
      for(const body of [{age:121},{age:1.5},{age:"30"},{city:"21 Main St"},{gender:"invalid"}])
        assert.equal((await req("/profile","PUT",body,bob.token)).status,400);
      assert.equal((await req("/profile","PUT",{userId:alice.user.id,age:55,gender:"Prefer not to say"},bob.token)).status,200);
      assert.equal((await get(alice.token)).age,32);
      assert.equal((await get(bob.token)).age,55);
      await req("/profile","PUT",{},bob.token);
      assert.deepEqual(await get(bob.token),{age:null,gender:null,city:null});
      assert.equal((await req("/auth/login","POST",{email:emails[0],password:"wrong"})).status,401);
      assert.equal((await req("/auth/login","POST",{email:emails[0],password:"TestPass123!"})).status,200);
      assert.equal((await req("/readings")).status,401);
      const reading={date:today(),slot:"morning",value:100};
      const created=await req("/readings","POST",reading,alice.token);
      assert.equal(created.status,201);
      assert.equal((await req("/readings","POST",reading,alice.token)).status,409);
      assert.deepEqual((await req("/readings","GET",undefined,bob.token)).data,[]);
      assert.equal((await req("/readings/"+created.data.id,"PUT",{...reading,value:140},bob.token)).status,404);
      assert.equal((await req("/readings/"+created.data.id,"DELETE",undefined,bob.token)).status,404);
      assert.equal((await req("/readings/"+created.data.id,"PUT",{...reading,value:140},alice.token)).status,200);
      const report=(await req("/reports/daily?date="+today(),"GET",undefined,alice.token)).data;
      assert.equal(report.count,1);assert.equal(report.average,140);
      assert.equal((await req("/readings/"+created.data.id,"DELETE",undefined,alice.token)).status,204);
      assert.equal((await req("/reports/daily?date="+today(),"GET",undefined,alice.token)).data.count,0);
    }finally{
      if(server) await new Promise(resolve=>server.close(resolve));
      await pool.query("DELETE FROM users WHERE email=ANY($1::text[])",[emails]).catch(()=>{});
      await pool.end();
    }
  });
