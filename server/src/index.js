import {pool} from "./db.js";
import {createApp} from "./app.js";
const port=Number(process.env.PORT||5000);
await pool.query("SELECT 1");
createApp(pool,process.env.JWT_SECRET).listen(port,()=>console.log("API running on http://localhost:"+port));
