// math-stage: diagnostic. Independent stationary scalar Coulomb states, not trajectories.
import { z } from "zod";
import { SI,runAtomicOperator } from "../atomic-emission/operator";
import { atomicRequestSchema } from "../atomic-emission/contracts";
import { atomicSystemSchema } from "./system";
import { canonicalScientificHash } from "../physics-glyphs/evidence-hash";

const axis=z.tuple([z.number().finite(),z.number().finite(),z.number().finite()]).refine(v=>Math.abs(Math.hypot(...v)-1)<1e-10,"Unit quantization axis required");
export const coulombSliceRequestSchema=z.object({system:atomicSystemSchema,axis,plane:z.enum(["xy","xz","yz"]),grid:z.number().int().min(9).max(65).default(65),extentBohr:z.number().finite().min(1).max(40).default(10)}).strict();
export const atomicProfileRequestSchema=z.object({atomic:atomicRequestSchema,profile:z.enum(["E1-angular","upper-population"]),samples:z.number().int().min(9).max(513).default(257),lifetimes:z.number().finite().min(.1).max(10).default(10)}).strict();
export const sampleCalculationRequestSchema=z.discriminatedUnion("operatorId",[
  z.object({operatorId:z.literal("physics.atomic.coulomb-state-slice"),operatorVersion:z.literal("1"),request:coulombSliceRequestSchema}).strict(),
  z.object({operatorId:z.literal("physics.atomic.e1-profile"),operatorVersion:z.literal("1"),request:atomicProfileRequestSchema}).strict(),
]);
export const sampledResultSchema=z.object({schema:z.literal("helix.sampled_result.v1"),operatorId:z.string(),operatorVersion:z.literal("1"),inputHash:z.string().length(64),stateId:z.string(),domainId:z.string(),frame:z.string(),behavior:z.literal("calculated-data-playback"),axes:z.array(z.object({name:z.string(),unit:z.string(),values:z.array(z.number().finite()).max(513)}).strict()).max(2),shape:z.array(z.number().int().positive()).max(2),quantities:z.array(z.object({id:z.string(),unit:z.string(),dimensionSignature:z.string(),meaning:z.string(),values:z.array(z.number().finite()).max(4225)}).strict()).max(4),limits:z.array(z.string()).max(12)}).strict();
export type SampledResult=z.infer<typeof sampledResultSchema>;
export const sampledReferenceSchema=z.object({id:z.string().regex(/^[a-z][a-z0-9_.-]{0,79}$/),request:sampleCalculationRequestSchema,sha256:z.string().regex(/^[a-f0-9]{64}$/)}).strict();
export const sampledSidecarsSchema=z.record(z.string().regex(/^[a-f0-9]{64}$/),sampledResultSchema).refine(v=>Object.keys(v).length<=4,"At most four sampled artifacts");
const cross=(a:number[],b:number[])=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a:number[],b:number[])=>a.reduce((s,v,i)=>s+v*b[i],0);
export function orbitalFrame(z:number[]){const raw=cross(Math.abs(z[2])<.9?[0,0,1]:[0,1,0],z),norm=Math.hypot(...raw),x=raw.map(v=>v/norm);return [x,cross(z,x),z];}
export function scalarOrbital(r:number[],a:number,n:number,m:number){
  const radius=Math.hypot(...r),f=Math.exp(-radius/(n*a));
  if(n===1)return [f/Math.sqrt(Math.PI*a**3),0];
  if(m===0)return [r[2]*f/(4*Math.sqrt(2*Math.PI)*a**2.5),0];
  const k=f/(8*Math.sqrt(Math.PI)*a**2.5);return [k*r[0],m*k*r[1]];
}
export function orbitalDensityCurrent(r:number[],a:number,mu:number,n:number,m:number){
  const psi=scalarOrbital(r,a,n,m),density=psi[0]**2+psi[1]**2;
  const k=n===2&&m!==0?SI.hbar/mu*Math.exp(-Math.hypot(...r)/a)/(64*Math.PI*a**5)*m:0;
  return {density,current:[-k*r[1],k*r[0],0]};
}
export function calculateAtomicSamples(input:unknown):{status:"calculated";result:SampledResult}|{status:"unsupported";issues:string[]}{
  const p=sampleCalculationRequestSchema.safeParse(input);if(!p.success)return {status:"unsupported",issues:p.error.issues.map(i=>i.message)};
  const base={schema:"helix.sampled_result.v1" as const,operatorId:p.data.operatorId,operatorVersion:"1" as const,inputHash:canonicalScientificHash(p.data),behavior:"calculated-data-playback" as const};
  if(p.data.operatorId==="physics.atomic.e1-profile"){
    const r=p.data.request,parent=runAtomicOperator(r.atomic);
    if(parent.status!=="calculated"||!parent.values.lifetimeS)return {status:"unsupported",issues:["Complete applicable calculated upper-state decay required; tabulated partial helium A does not supply population decay or angular amplitudes."]};
    if(!("m" in r.atomic.initial))return {status:"unsupported",issues:["Resolved orbital state required"]};
    const angular=r.profile==="E1-angular",tau=parent.values.lifetimeS.value;
    const values=Array.from({length:r.samples},(_,i)=>i/(r.samples-1)*(angular?Math.PI:r.lifetimes*tau));
    const m=r.atomic.initial.m;
    const result:SampledResult={...base,stateId:`sha256:${canonicalScientificHash(r.atomic)}`,domainId:"Coulomb.E1.complete-upper-channel.central-frequency",frame:`Detector angles relative to quantization axis ${r.atomic.preparation.axis}`,axes:[{name:angular?"theta":"time",unit:angular?"rad":"s",values}],shape:[r.samples],quantities:[{id:angular?"radiation.angular_probability_density":"atomic.upper_state_population",unit:angular?"sr^-1":"1",dimensionSignature:"1",meaning:angular?"Probability per steradian, axisymmetric; integrate with 2 pi sin(theta) dtheta":"Single undriven prepared upper population exp(-Gamma t), not a detector count or optical phase",values:values.map(x=>angular?(m===0?3*Math.sin(x)**2/(8*Math.PI):3*(1+Math.cos(x)**2)/(16*Math.PI)):Math.exp(-x/tau))}],limits:[...parent.assumptions.slice(0,8),"Playback of an analytic model; not a new time-dependent quantum simulation."]};
    return {status:"calculated",result:sampledResultSchema.parse(result)};
  }
  const r=p.data.request,s=r.system,q=s.state;
  const mass=s.isotope?.nuclearMassKg??(s.isotope?.symbol==="H"&&s.isotope.massNumber===1?SI.mp:s.isotope?.symbol==="He"&&s.isotope.massNumber===4?SI.alphaMass:null);
  if(q.configuration!==(q.n===1?"1s":"2p")||(q.n===1&&q.kind!=="ground")||(q.n===2&&q.kind!=="excited")||s.electronCount!==1||s.atomicNumber>10||s.atomicNumber*SI.alpha>=.08||s.environment!=="isolated-atom"||!mass||mass<s.atomicNumber*SI.mp*.5||!((q.n===1&&q.l===0&&q.m===0)||(q.n===2&&q.l===1&&q.m!==null&&Math.abs(q.m)<=1)))return {status:"unsupported",issues:["Requires an isolated one-electron 1s or resolved 2p_m state, Z<=10 and admitted declared nuclear mass; identity is not state coverage."]};
  const mu=SI.me*mass/(SI.me+mass),a=4*Math.PI*SI.eps0*SI.hbar**2/(mu*SI.e**2*s.atomicNumber),frame=orbitalFrame(r.axis);
  const coordinates=Array.from({length:r.grid},(_,i)=>(2*i/(r.grid-1)-1)*r.extentBohr*a),density:number[]=[],currents:number[][]=[[],[],[]];
  const indices=r.plane==="xy"?[0,1]:r.plane==="xz"?[0,2]:[1,2];
  for(const y of coordinates)for(const x of coordinates){const xyz=[0,0,0];xyz[indices[0]]=x;xyz[indices[1]]=y;const local=frame.map(v=>dot(v,xyz)),v=orbitalDensityCurrent(local,a,mu,q.n!,q.m!);density.push(v.density);for(let j=0;j<3;j++)currents[j].push(frame.reduce((sum,e,i)=>sum+e[j]*v.current[i],0));}
  const result:SampledResult={...base,stateId:`sha256:${canonicalScientificHash(s)}`,domainId:"stationary.scalar.Coulomb.1s-2p.Z<=10",frame:`Reduced-mass internal position relative to nucleus; lab ${r.plane} slice; quantization axis ${r.axis}`,axes:indices.map(i=>({name:["x","y","z"][i],unit:"m",values:coordinates})),shape:[r.grid,r.grid],quantities:[{id:"atomic.position_probability_density",unit:"m^-3",dimensionSignature:"L^-3",meaning:"Three-dimensional density sampled on a plane, not normalized 2D probability",values:density},...currents.map((values,i)=>({id:`atomic.orbital_probability_current.${["x","y","z"][i]}`,unit:"m^-2 s^-1",dimensionSignature:"L^-2 T^-1",meaning:"Orbital probability-current vector derived from a scalar wavefunction; not trajectories, charge current or spin magnetization current",values}))],limits:["Stationary reduced-mass Coulomb scalar wavefunction; spectator spin preparation does not add magnetization current.","Independent state request; no emission transition or detector is required.","No many-electron, coherent superposition, relativistic, time-evolving transition or vortex mechanism.","Finite spatial slice is not the full normalization volume; rendering arrows are vector samples, not particle paths."]};
  if(JSON.stringify(result).length>1048576)return {status:"unsupported",issues:["Sampled artifact exceeds 1 MiB"]};
  return {status:"calculated",result:sampledResultSchema.parse(result)};
}
export function verifySampledReference(ref:unknown,payload:unknown){const p=sampledReferenceSchema.safeParse(ref),d=sampledResultSchema.safeParse(payload);if(!p.success||!d.success||JSON.stringify(payload).length>1048576)return false;const replay=calculateAtomicSamples(p.data.request);return replay.status==="calculated"&&canonicalScientificHash(d.data)===p.data.sha256&&canonicalScientificHash(replay.result)===p.data.sha256;}

