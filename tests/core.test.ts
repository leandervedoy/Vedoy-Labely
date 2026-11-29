import {test} from "node:test";
import {strict as assert} from "node:assert";
import {plusMonthlyUsdCents,canAssign,ruleAllowed} from "../src/plans.ts";
import {defaults,evaluate,toggle,normalizeSettings} from "../src/automations.ts";
import {transition,publicClaim} from "../src/verification.ts";
test("price and free manual labels",()=>{
 assert.equal(plusMonthlyUsdCents,200);
 assert.equal(canAssign("free",[],{scope:"product",targetId:"gid://shopify/Product/123"}),true);
 assert.equal(canAssign("free",[],{scope:"product",targetId:"  "}),false);
});
test("reviews work free, low stock requires Plus",()=>{
 const p={id:"p",createdAt:0,stock:2,inventoryTracked:true,price:30,compareAtPrice:40,rating:4.9,reviewCount:25};
 const settings={...defaults,"low-stock":true,"on-sale":true,"top-rated":true};
 assert.deepEqual(evaluate(p,settings,"free",Date.now()).map(x=>x.key),["customer-favorite","top-rated"]);
 assert.deepEqual(evaluate(p,settings,"plus",Date.now()).map(x=>x.key),["customer-favorite","top-rated","low-stock","on-sale"]);
 assert.throws(()=>toggle(settings,"low-stock",true,"free"));
});
test("missing or invalid review data never earns a badge",()=>{
 const p={id:"p",createdAt:0,stock:null,inventoryTracked:false,price:30,rating:5,reviewCount:0};
 assert.equal(evaluate(p,defaults,"free").length,0);
 assert.equal(evaluate({...p,rating:8,reviewCount:100},defaults,"free").length,0);
 assert.equal(evaluate({...p,rating:4.9,reviewCount:null},defaults,"free").length,0);
});
test("settings normalization rejects invalid values",()=>{
 assert.equal(normalizeSettings({favoriteMinReviews:-2}).favoriteMinReviews,10);
 assert.equal(normalizeSettings({favoriteMinReviews:12}).favoriteMinReviews,12);
});
test("only reviewer can approve checked evidence",()=>{
 assert.throws(()=>transition("submitted","approve","merchant","looks great",true));
 assert.throws(()=>transition("submitted","approve","reviewer","looks great",false));
 assert.equal(transition("submitted","approve","reviewer","Evidence checked",true),"approved");
 assert.equal(publicClaim("revoked","RV-1").verified,false);
 assert.equal(publicClaim("approved","RV-1").verified,true);
});
test("free rejects conditional marketing rule",()=>{
 const r={id:"r",enabled:true,text:"Only 5",priority:1,style:{color:"#fff",background:"#000",position:"top-left"},productIds:["p"],maxStock:5};
 assert.equal(ruleAllowed("free",r),false);
 assert.equal(ruleAllowed("plus",r),true);
});
