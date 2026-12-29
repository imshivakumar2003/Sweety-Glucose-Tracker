import {InputError} from "./rules.js";
export function profile(body){
  if(!body || typeof body!=="object" || Array.isArray(body)) throw new InputError("Enter profile details.");
  let {age=null,gender=null,city=null}=body;
  if(age!==null && (!Number.isInteger(age)||age<1||age>120)) throw new InputError("Enter a whole age from 1 to 120 or leave it blank.");
  if(gender!==null && !["Woman","Man","Nonbinary","Another gender","Prefer not to say"].includes(gender)) throw new InputError("Choose a listed gender or leave it blank.");
  if(city!==null && (typeof city!=="string"||city.length>60||!/^(\p{L}[\p{L}\p{M} .'’-]*)?$/u.test(city.trim()))) throw new InputError("Enter just a city or region, up to 60 characters.");
  return [age,gender,city?.trim()||null];
}
