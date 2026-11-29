export type Product={id:string;collectionIds:string[];tags:string[];vendor:string;price:number;compareAt?:number;stock:number;variantId?:string};
export type Context={country:string;locale:string;now:number};
export type Rule={id:string;enabled:boolean;text:string;translations?:Record<string,string>;productIds?:string[];collectionIds?:string[];tags?:string[];tagMode?:"any"|"all";excludedTags?:string[];vendors?:string[];variantIds?:string[];countries?:string[];minPrice?:number;maxPrice?:number;maxStock?:number;onSale?:boolean;startsAt?:number;endsAt?:number;priority:number;style:{color:string;background:string;position:string;icon?:string;image?:string}};
export function matches(r:Rule,p:Product,c:Context):boolean{
 return r.enabled && Number.isFinite(c.now) && (r.startsAt===undefined||Number.isFinite(r.startsAt)) && (r.endsAt===undefined||Number.isFinite(r.endsAt)) && (r.startsAt===undefined||r.endsAt===undefined||r.startsAt<r.endsAt) && (r.startsAt===undefined||c.now>=r.startsAt)&&(r.endsAt===undefined||c.now<r.endsAt)
 &&(!r.productIds?.length||r.productIds.includes(p.id))
 &&(!r.collectionIds?.length||r.collectionIds.some(x=>p.collectionIds.includes(x)))
 &&(!r.tags?.length||(r.tagMode==="all"?r.tags.every(x=>p.tags.includes(x)):r.tags.some(x=>p.tags.includes(x))))
 &&(!r.excludedTags?.some(x=>p.tags.includes(x)))
 &&(!r.vendors?.length||r.vendors.includes(p.vendor))
 &&(!r.variantIds?.length||!!p.variantId&&r.variantIds.includes(p.variantId))
 &&(!r.countries?.length||r.countries.includes(c.country))
 &&(r.minPrice===undefined||p.price>=r.minPrice)&&(r.maxPrice===undefined||p.price<=r.maxPrice)
 &&(r.maxStock===undefined||p.stock<=r.maxStock)
 &&(!r.onSale||(p.compareAt??0)>p.price);
}
export function resolve(rules:Rule[],p:Product,c:Context){return rules.filter(r=>matches(r,p,c)).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)).map(r=>({id:r.id,text:r.translations?.[c.locale]??r.text,style:r.style}));}
export function partnerDisclosure(seller:string,sponsor:string,paid:boolean,commission:boolean){if(!seller.trim()||!sponsor.trim())throw Error("Missing merchant identity");return {required:true,text:paid||commission?"ANNONSE · PARTNERPRODUKT":"PARTNERPRODUKT",seller,sponsor,paid,commission};}
