import bcrypt from "bcrypt";
import {pool} from "./db.js";
import {today} from "./rules.js";
try{
  const hash=await bcrypt.hash("DemoPass123!",12);
  const {rows}=await pool.query("INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash RETURNING id",["Demo Patient","demo@example.com",hash]);
  const id=rows[0].id;
  for(const [slot,value] of [["morning",105],["breakfast",136],["lunch",148],["dinner",121]]){
    await pool.query("INSERT INTO readings(user_id,reading_date,slot,value) VALUES($1,$2,$3,$4) ON CONFLICT(user_id,reading_date,slot) DO NOTHING",[id,today(),slot,value]);
  }
  console.log("Seed ready. Local demo login: demo@example.com / DemoPass123!");
}finally{await pool.end();}
