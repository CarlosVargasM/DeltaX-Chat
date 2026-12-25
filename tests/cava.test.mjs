import { test } from "node:test";
import assert from "node:assert/strict";
import { respond } from "../knowledge-engine.mjs";
import { SOURCES,loadSources,validateMaster } from "../chat-engine.mjs";
const rows=Array.from({length:25},(_,i)=>({id:"SV-"+String(i+1).padStart(2,"0"),country:"SV",name:i===4?"San Carlos Dos":"Cooperativa "+(i+1)}));
const master=validateMaster(rows);
const cava={schema_version:1,model:"cava-python",model_commit:"1556c61c62e839a571bb03b4399126469451c30e",status:"native_archive_analysis",territory:"SV-05",country:"SV",period_kind:"historical_reference_cells",execution:{verified_means:16},records:["A","B"].map(cell=>({cell,years:{"2025":{days:365,coverage:"full_year",native_means:{T2M:{value:20,unit:"degC"},PRECTOTCORR:{value:2,unit:"mm/day"}}},"2026":{days:120,coverage:"partial_year",native_means:{T2M:{value:21,unit:"degC"},PRECTOTCORR:{value:3,unit:"mm/day"}}}}}))};
test("subject to published CAVA source and coverage",()=>{
 const result=respond("¿Cuál fue la temperatura de San Carlos Dos en 2026?",{master,cava});
 assert.match(result.text,/2026 \(120 días, parcial\)/);
 assert.match(result.text,/21 °C/);
 assert.match(result.text,/no mediciones de toda la finca/);
 assert.equal(result.sources[0].url,SOURCES.cava);
 assert.doesNotMatch(result.text,/2025/);
});
test("missing/mismatched data is not imputed",()=>{
 const a=respond("clima San Carlos Dos 2025",{master,cava:{...cava,territory:"SV-01"}});
 assert.match(a.text,/No hay un resultado anual/);
});
test("loads native result only from central repository",async()=>{
 const d=await loadSources(async url=>({ok:true,json:async()=>url===SOURCES.master?rows:url===SOURCES.cava?cava:null}));
 assert.equal(d.cava,cava);
 assert.match(SOURCES.cava,/DeltaX-ImpactModels\/main\/results\/cava-sv05.json$/);
});
