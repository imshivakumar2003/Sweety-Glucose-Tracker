import {profile} from "./profile.js";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {InputError,validateReading,reportRange,summarize,SLOTS,today} from "./rules.js";

export function createApp(pool, secret) {
  if(!secret || secret.length<24) throw new Error("Set a JWT_SECRET of at least 24 characters.");
  const app=express();
  app.use(cors({origin:process.env.CLIENT_ORIGIN || "http://localhost:5173"}));
  app.use(express.json({limit:"20kb"}));
  const route=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
  const issue=user=>jwt.sign({sub:String(user.id)},secret,{expiresIn:"8h",algorithm:"HS256"});
  function auth(req,res,next){
    try {
      const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
      const claims=jwt.verify(token,secret,{algorithms:["HS256"]});
      const id=Number(claims.sub);
      if(!Number.isSafeInteger(id) || id<1) throw Error("bad subject");
      req.userId=id;
      next();
    } catch {next(new InputError("Please log in first.",401));}
  }
  app.get("/api/health",(_req,res)=>res.json({ok:true}));
  app.post("/api/auth/register",route(async(req,res)=>{
    const {name,email,password}=req.body||{};
    if(typeof name!=="string" || !name.trim() || name.length>100) throw new InputError("Enter your name (up to 100 characters).");
    if(typeof email!=="string" || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new InputError("Enter a valid email.");
    if(typeof password!=="string" || password.length<8 || Buffer.byteLength(password)>72) throw new InputError("Password must be 8–72 bytes.");
    const fields=profile(req.body);
    const hash=await bcrypt.hash(password,12);
    try {
      const {rows}=await pool.query("INSERT INTO users(name,email,password_hash,age,gender,city) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,name,email",[name.trim(),email.trim().toLowerCase(),hash,...fields]);
      res.status(201).json({user:rows[0],token:issue(rows[0])});
    } catch(e) {if(e.code==="23505") throw new InputError("An account with this email already exists.",409); throw e;}
  }));
  app.post("/api/auth/login",route(async(req,res)=>{
    const {email,password}=req.body||{};
    if(typeof email!=="string" || typeof password!=="string") throw new InputError("Enter email and password.");
    const {rows}=await pool.query("SELECT id,name,email,password_hash FROM users WHERE email=$1",[email.trim().toLowerCase()]);
    const user=rows[0];
    if(!user || !(await bcrypt.compare(password,user.password_hash))) throw new InputError("Invalid email or password.",401);
    const {password_hash,...safe}=user;
    res.json({user:safe,token:issue(safe)});
  }));
  app.get("/api/profile",auth,route(async(req,res)=>{
    const {rows}=await pool.query("SELECT age,gender,city FROM users WHERE id=$1",[req.userId]);
    if(!rows.length) throw new InputError("Please sign in again.",401);
    res.set("Cache-Control","no-store").json(rows[0]);
  }));
  app.put("/api/profile",auth,route(async(req,res)=>{
    const {rows}=await pool.query("UPDATE users SET age=$1,gender=$2,city=$3 WHERE id=$4 RETURNING age,gender,city",[...profile(req.body),req.userId]);
    if(!rows.length) throw new InputError("Please sign in again.",401);
    res.set("Cache-Control","no-store").json(rows[0]);
  }));
  app.use("/api/readings",auth);
  app.use("/api/reports",auth);
  const columns="id,to_char(reading_date,'YYYY-MM-DD') AS date,slot,value";
  const ordered="ORDER BY reading_date DESC, CASE slot WHEN 'morning' THEN 1 WHEN 'breakfast' THEN 2 WHEN 'lunch' THEN 3 ELSE 4 END";
  app.get("/api/readings",route(async(req,res)=>{
    const {rows}=await pool.query("SELECT "+columns+" FROM readings WHERE user_id=$1 "+ordered,[req.userId]);
    res.json(rows);
  }));
  function checkId(raw) {const id=Number(raw);if(!Number.isSafeInteger(id)||id<1||id>2147483647) throw new InputError("Invalid reading ID.");return id;}
  function duplicate(e,slot) {if(e.code==="23505") throw new InputError("You already have an "+SLOTS[slot]+" reading for this date. Only four slots are available per day.",409);throw e;}
  app.post("/api/readings",route(async(req,res)=>{
    const {date,slot,value}=validateReading(req.body);
    try{
      const {rows}=await pool.query("INSERT INTO readings(user_id,reading_date,slot,value) VALUES($1,$2,$3,$4) RETURNING "+columns,[req.userId,date,slot,value]);
      res.status(201).json(rows[0]);
    }catch(e){duplicate(e,slot);}
  }));
  app.put("/api/readings/:id",route(async(req,res)=>{
    const id=checkId(req.params.id),{date,slot,value}=validateReading(req.body);
    try {
      const {rows}=await pool.query("UPDATE readings SET reading_date=$1,slot=$2,value=$3 WHERE id=$4 AND user_id=$5 RETURNING "+columns,[date,slot,value,id,req.userId]);
      if(!rows.length) throw new InputError("Reading not found.",404);
      res.json(rows[0]);
    }catch(e){duplicate(e,slot);}
  }));
  app.delete("/api/readings/:id",route(async(req,res)=>{
    const result=await pool.query("DELETE FROM readings WHERE id=$1 AND user_id=$2",[checkId(req.params.id),req.userId]);
    if(!result.rowCount) throw new InputError("Reading not found.",404);
    res.status(204).end();
  }));
  app.get("/api/reports/:type",route(async(req,res)=>{
    const {type}=req.params, date=req.query.date||today();
    const {from,to}=reportRange(type,date);
    const {rows}=await pool.query("SELECT "+columns+" FROM readings WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3 "+ordered,[req.userId,from,to]);
    res.json({from,to,...summarize(rows),readings:type==="daily"?rows:[]});
  }));
  app.use((_req,res)=>res.status(404).json({error:"Not found."}));
  app.use((err,_req,res,_next)=>{
    if(err.status && err.status<500) return res.status(err.status).json({error:err instanceof InputError?err.message:"Invalid request."});
    console.error(err.message);
    res.status(500).json({error:"Something went wrong. Try again."});
  });
  return app;
}
