import {resolve, type Rule, type Product, type Context} from "./engine";
export type Plan = "free" | "plus";
export type Assignment = {scope:"product"|"collection"; targetId:string};
export const plusMonthlyUsdCents = 200;
/** Manual labels and compatible review signals are free with no arbitrary item cap. */
export function canAssign(_plan:Plan, _existing:Assignment[], next:Assignment):boolean {
  return Boolean(next.targetId.trim());
}
export function ruleAllowed(plan:Plan,r:Rule):boolean {
  if(r.startsAt!==undefined && !Number.isFinite(r.startsAt)) return false;
  if(r.endsAt!==undefined && !Number.isFinite(r.endsAt)) return false;
  if(r.startsAt!==undefined && r.endsAt!==undefined && r.startsAt>=r.endsAt) return false;
  if(plan==="plus") return true;
  // Free allows manual assignment by product or collection, not conditional marketing rules.
  return Boolean(r.productIds?.length || r.collectionIds?.length) &&
    !r.tags?.length && !r.excludedTags?.length && !r.vendors?.length &&
    !r.variantIds?.length && !r.countries?.length &&
    r.minPrice===undefined && r.maxPrice===undefined &&
    r.maxStock===undefined && r.onSale===undefined &&
    r.startsAt===undefined && r.endsAt===undefined;
}
export function rulesAllowed(plan:Plan,rules:Rule[]):boolean {
  return rules.every(r=>ruleAllowed(plan,r));
}
export function resolveForPlan(plan:Plan,rules:Rule[],product:Product,context:Context) {
  if(!rulesAllowed(plan,rules)) throw new Error("Rules exceed subscription permissions");
  return resolve(rules,product,context);
}
