import type {Plan} from "./plans";
export type AutomationKey = "customer-favorite" | "top-rated" | "low-stock" | "new-arrival" | "on-sale";
export type Signals = {
 id:string; createdAt:number; stock:number|null; inventoryTracked:boolean;
 price:number; compareAtPrice?:number|null; rating?:number|null; reviewCount?:number|null;
};
export type Settings = Record<AutomationKey,boolean> & {
 favoriteMinRating:number; favoriteMinReviews:number;
 topMinRating:number; topMinReviews:number;
 lowStockThreshold:number; newArrivalDays:number;
};
export type GeneratedLabel={key:AutomationKey;text:string;source:"review"|"shopify"};
export const defaults:Settings={
 "customer-favorite":true,"top-rated":false,"low-stock":false,"new-arrival":false,"on-sale":false,
 favoriteMinRating:4.5,favoriteMinReviews:10,topMinRating:4.8,topMinReviews:20,
 lowStockThreshold:5,newArrivalDays:14
};
export const freeKeys:ReadonlySet<AutomationKey>=new Set(["customer-favorite","top-rated"]);
export function normalizeSettings(input:Partial<Settings>):Settings {
 const s={...defaults};
 for(const key of Object.keys(defaults) as (keyof Settings)[]) {
   const value=input[key];
   if(typeof defaults[key]==="boolean" && typeof value==="boolean") (s as Record<string,unknown>)[key]=value;
   else if(typeof defaults[key]==="number" && typeof value==="number" && Number.isFinite(value) && value>=0) (s as Record<string,unknown>)[key]=Math.min(value,100000);
 }
 return s;
}
export function evaluate(product:Signals,settings:Settings,plan:Plan,now:number=Date.now()):GeneratedLabel[] {
 const badges:GeneratedLabel[]=[];
 const hasReviews=Number.isFinite(product.rating) && Number.isInteger(product.reviewCount) &&
   (product.rating??0)>=0 && (product.rating??0)<=5 && (product.reviewCount??0)>=0;
 if(hasReviews && settings["customer-favorite"] && (product.rating??0)>=settings.favoriteMinRating &&
   (product.reviewCount??0)>=settings.favoriteMinReviews)
   badges.push({key:"customer-favorite",text:"Customer favorite",source:"review"});
 if(hasReviews && settings["top-rated"] && (product.rating??0)>=settings.topMinRating &&
   (product.reviewCount??0)>=settings.topMinReviews)
   badges.push({key:"top-rated",text:"Top rated",source:"review"});
 if(plan!=="plus") return badges;
 if(settings["low-stock"] && product.inventoryTracked && product.stock!==null &&
   Number.isInteger(product.stock) && product.stock>0 && product.stock<=settings.lowStockThreshold)
   badges.push({key:"low-stock",text:"Almost sold out",source:"shopify"});
 if(settings["new-arrival"] && Number.isFinite(product.createdAt) && Number.isFinite(now) &&
   product.createdAt<=now && now-product.createdAt<settings.newArrivalDays*86400000)
   badges.push({key:"new-arrival",text:"New arrival",source:"shopify"});
 if(settings["on-sale"] && Number.isFinite(product.price) && Number.isFinite(product.compareAtPrice) &&
   (product.compareAtPrice??0)>product.price)
   badges.push({key:"on-sale",text:"On sale",source:"shopify"});
 return badges;
}
export function toggle(settings:Settings,key:AutomationKey,enabled:boolean,plan:Plan):Settings {
 if(plan==="free" && !freeKeys.has(key) && enabled) throw new Error("Requires Plus");
 return {...settings,[key]:enabled};
}
