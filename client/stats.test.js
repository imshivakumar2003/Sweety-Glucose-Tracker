import test from "node:test";
import assert from "node:assert/strict";
import {history,averages} from "./src/stats.js";
test("inclusive filters and averages by date and slot",()=>{
 const rows=[{date:"2026-02-02",slot:"morning",value:130},{date:"2026-02-01",slot:"morning",value:100},{date:"2026-02-01",slot:"lunch",value:120}];
 assert.deepEqual(averages(rows,"date"),[{k:"2026-02-01",value:110,n:2},{k:"2026-02-02",value:130,n:1}]);
 assert.equal(averages(rows,"slot").find(g=>g.k==="morning").value,115);
 assert.deepEqual(history(rows,{from:"2026-02-01",to:"2026-02-01",slot:"morning"}),[rows[1]]);
 assert.deepEqual(averages([],"date"),[]);
});
