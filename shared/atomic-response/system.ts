import { z } from "zod";
import { ELEMENT_SYMBOLS } from "../atomic-emission/contracts";

const quantum=z.number().int().min(0).max(99).nullable();
export const HYDROGEN_GROUND_MASS_MODEL="Pinned CODATA proton mass; reduced electron-proton mass";
/** Identity and state description, independent of any emission request or detector. */
export const atomicSystemSchema=z.object({
  schema:z.literal("super-model.atomic-system.v1"),atomicNumber:z.number().int().min(1).max(118),ionCharge:z.number().int().min(-8).max(118),electronCount:z.number().int().min(0).max(126),
  isotope:z.object({symbol:z.string().min(1).max(2),massNumber:z.number().int().min(1).max(400),nuclearMassKg:z.number().finite().min(1e-28).max(1e-23).nullable(),sourceRef:z.string().min(1).max(500).nullable()}).strict().nullable(),
  state:z.object({kind:z.enum(["ground","excited","unknown"]),configuration:z.string().min(1).max(160).nullable(),n:z.number().int().min(1).max(100).nullable(),l:quantum,m:z.number().int().min(-99).max(99).nullable(),spinPreparation:z.enum(["unpolarized","projection","unknown"]),spinProjection:z.union([z.literal(-.5),z.literal(.5)]).nullable(),totalJ:z.number().finite().min(0).max(100).nullable(),mJ:z.number().finite().min(-100).max(100).nullable()}).strict(),
  environment:z.enum(["isolated-atom","dilute-atomic-gas","bonded-material"]),
}).strict().superRefine((s,c)=>{
  const issue=(message:string)=>c.addIssue({code:"custom",message});
  if(s.atomicNumber-s.ionCharge!==s.electronCount)issue("atomic_charge_electron_mismatch");
  if(s.isotope&&(s.isotope.symbol!==ELEMENT_SYMBOLS[s.atomicNumber-1]||s.isotope.massNumber<s.atomicNumber))issue("isotope_element_or_mass_number_mismatch");
  const q=s.state;
  if(q.n!==null&&q.l!==null&&q.l>=q.n||q.m!==null&&q.l!==null&&Math.abs(q.m)>q.l)issue("invalid_orbital_quantum_numbers");
  if((q.spinPreparation==="projection")!==(q.spinProjection!==null))issue("spin_preparation_projection_mismatch");
  if(q.spinPreparation==="unpolarized"&&q.mJ!==null)issue("unpolarized_state_has_no_fixed_total_projection");
  if(q.totalJ!==null&&(!Number.isInteger(2*q.totalJ)||q.mJ!==null&&(Math.abs(q.mJ)>q.totalJ||!Number.isInteger(q.totalJ-q.mJ))))issue("invalid_total_angular_momentum");
  if(q.mJ!==null&&q.totalJ===null)issue("total_projection_requires_total_J");
  if(s.electronCount===0&&[q.n,q.l,q.m,q.totalJ,q.mJ,q.spinProjection].some(x=>x!==null))issue("bare_nucleus_has_no_electronic_orbitals");
  if(s.electronCount===1&&q.l!==null&&q.totalJ!==null&&![Math.abs(q.l-.5),q.l+.5].includes(q.totalJ))issue("single_electron_total_J_incompatible");
  // Simultaneous orbital m and spin projection describe an uncoupled product.
  // Only stretched products (including l=0) are also eigenstates of total J.
  if(s.electronCount===1&&q.spinProjection!==null){
    const m=q.m??(q.l===0?0:null);
    if(m!==null&&q.mJ!==null&&q.mJ!==m+q.spinProjection)issue("single_electron_total_projection_incompatible");
    if(q.totalJ!==null&&!(q.l!==null&&m!==null&&q.totalJ===q.l+.5&&(q.l===0||(m===q.l&&q.spinProjection===.5)||(m===-q.l&&q.spinProjection===-.5))))issue("uncoupled_product_is_not_definite_total_J");
  }
  if(s.electronCount===1&&q.spinPreparation==="unpolarized"&&q.l!==null&&q.l>0&&q.m!==null&&q.totalJ!==null)issue("unpolarized_orbital_product_is_not_definite_total_J");
  if(s.electronCount===1&&q.l!==null&&q.l>0&&q.m!==null&&q.totalJ!==null){
    const stretched=q.totalJ===q.l+.5&&((q.m===q.l&&(q.spinProjection===.5||q.mJ===q.totalJ))||(q.m===-q.l&&(q.spinProjection===-.5||q.mJ===-q.totalJ)));
    if(!stretched)issue("fixed_orbital_projection_requires_stretched_state_for_definite_J");
  }
});
export type AtomicSystem=z.infer<typeof atomicSystemSchema>;
export function assessAtomicSystem(input:unknown){
  const p=atomicSystemSchema.safeParse(input);
  if(!p.success)return {identity:"invalid" as const,state:"unknown" as const,response:"unsupported" as const,issues:p.error.issues.map(i=>i.message)};
  const s=p.data,q=s.state;
  const hydrogenGround=s.atomicNumber===1&&s.ionCharge===0&&s.electronCount===1&&s.isotope?.symbol==="H"&&s.isotope.massNumber===1&&q.kind==="ground"&&q.configuration==="1s"&&q.n===1&&q.l===0&&q.m===0&&q.spinPreparation==="unpolarized";
  return {identity:"consistent" as const,state:s.electronCount===0?"bare-nucleus" as const:hydrogenGround?"model-qualified-ground-state" as const:"unknown" as const,
    response:hydrogenGround&&s.environment==="dilute-atomic-gas"?"hydrogen-gas-provider-candidate" as const:"unsupported" as const,
    issues:hydrogenGround?[]:["Identity arithmetic does not establish binding, lifetime, nuclear stability or optical-response coverage; an applicable state provider is required."]};
}
export function hydrogenGroundSystem():AtomicSystem{return {schema:"super-model.atomic-system.v1",atomicNumber:1,ionCharge:0,electronCount:1,isotope:{symbol:"H",massNumber:1,nuclearMassKg:null,sourceRef:null},state:{kind:"ground",configuration:"1s",n:1,l:0,m:0,spinPreparation:"unpolarized",spinProjection:null,totalJ:.5,mJ:null},environment:"dilute-atomic-gas"};}
