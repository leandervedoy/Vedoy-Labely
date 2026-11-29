export type VerificationStatus="submitted"|"needs_information"|"approved"|"rejected"|"revoked";
export type Actor="merchant"|"reviewer";
export type Decision="request_information"|"approve"|"reject"|"revoke";
const transitions:Record<Decision,{from:VerificationStatus[];to:VerificationStatus}>={
 request_information:{from:["submitted","needs_information"],to:"needs_information"},
 approve:{from:["submitted","needs_information"],to:"approved"},
 reject:{from:["submitted","needs_information"],to:"rejected"},
 revoke:{from:["approved"],to:"revoked"}
};
/** A merchant can apply; only an independently authenticated Vedoy reviewer can decide. */
export function transition(status:VerificationStatus,decision:Decision,actor:Actor,reason:string,documented:boolean):VerificationStatus {
 if(actor!=="reviewer")throw Error("Independent reviewer required");
 if(!transitions[decision].from.includes(status))throw Error("Invalid transition");
 if(!reason.trim())throw Error("Reason required for audit");
 if(decision==="approve" && !documented)throw Error("Evidence has not been checked");
 return transitions[decision].to;
}
export function publicClaim(status:VerificationStatus,code:string|null) {
 return status==="approved" && !!code ? {verified:true,code,status} : {verified:false,code:null,status};
}
