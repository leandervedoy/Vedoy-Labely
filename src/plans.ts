export type Plan="free"|"plus";
export type Assignment={scope:"product"|"collection";targetId:string};
export function canAssign(plan:Plan,existing:Assignment[],next:Assignment):boolean{
 if(!next.targetId.trim())return false;
 if(plan==="plus"||next.scope==="collection")return true;
 return new Set([...existing.filter(x=>x.scope==="product").map(x=>x.targetId),next.targetId]).size<=1;
}
export const plusMonthlyUsdCents=299;
