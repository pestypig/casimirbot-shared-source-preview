import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";

/** JSON-only deterministic identity. No unit conversion, physical equivalence or source authentication. */
export function canonicalScientificHash(value:unknown):string {
  const ancestors=new Set<object>();
  const canonical=(v:unknown,depth:number):string=>{
    if(depth>64)throw new Error("scientific_identity_depth_limit");
    if(v===null||typeof v==="boolean"||typeof v==="string")return JSON.stringify(v);
    if(typeof v==="number"){if(!Number.isFinite(v))throw new Error("scientific_identity_nonfinite");return JSON.stringify(v);}
    if(typeof v!=="object"||!v)throw new Error("scientific_identity_requires_json");
    if(ancestors.has(v))throw new Error("scientific_identity_cycle");
    const proto=Object.getPrototypeOf(v);if(!Array.isArray(v)&&proto!==Object.prototype&&proto!==null)throw new Error("scientific_identity_requires_plain_json");
    if(Array.isArray(v)&&(Object.keys(v).length!==v.length||Array.from({length:v.length},(_,i)=>i).some(i=>!Object.prototype.hasOwnProperty.call(v,i))))throw new Error("scientific_identity_requires_dense_json_array");
    ancestors.add(v);
    const result=Array.isArray(v)?`[${v.map(x=>canonical(x,depth+1)).join(",")}]`:`{${Object.keys(v).sort().map(key=>`${JSON.stringify(key)}:${canonical((v as Record<string,unknown>)[key],depth+1)}`).join(",")}}`;
    ancestors.delete(v);return result;
  };
  const content=canonical(value,0);if(content.length>1048576)throw new Error("scientific_identity_size_limit");
  return bytesToHex(sha256(new TextEncoder().encode(content)));
}
