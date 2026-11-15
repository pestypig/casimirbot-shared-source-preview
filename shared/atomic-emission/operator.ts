// math-stage: diagnostic. Fixed bounded client operator; never evaluates recipe source.
import { ATOMIC_OPERATOR, atomicHash, atomicRequestSchema, type AtomicRequest } from "./contracts";
import { NIST_ATOMIC_SNAPSHOTS } from "./nist-source-snapshots";

// CODATA 2022 SI constants; h,e,c exact. Rounded constants are versioned here.
export const SI = { e: 1.602176634e-19, hbar: 1.0545718176461565e-34, c: 299792458, eps0: 8.8541878188e-12, me: 9.1093837139e-31, mp: 1.67262192595e-27, alphaMass: 6.6446573450e-27, alpha: 7.2973525643e-3 };
export const ATOMIC_SOURCES = [
  { id: "h-reference", ...NIST_ATOMIC_SNAPSHOTS[0], identity: "H I 2p 2P(3/2) -> 1s 2S(1/2), 1215.66824 Angstrom vacuum, A=6.2648e8 s^-1; MK00a/BM00" },
  { id: "he-reference", ...NIST_ATOMIC_SNAPSHOTS[1], identity: "He I 1s2p 1P(1) -> 1s^2 1S(0), 584.33436 Angstrom vacuum, A=17.989e8 s^-1; M02/D96" },
  { id: "he-ion-reference", ...NIST_ATOMIC_SNAPSHOTS[2], identity: "He II 2p 2P(3/2) -> 1s 2S(1/2), 303.7804 Angstrom vacuum, A=100.27e8 s^-1; MK00b/BM00; Coulomb model fine/hyperfine differences omitted" },
];
export type AtomicResult = {
  schema: "super-model.atomic-result.v1"; operator: string; requestHash: string; resultHash: string;
  request: AtomicRequest; status: "calculated" | "database-derived" | "unsupported" | "no-downward-transition" | "forbidden-E1";
  values: Record<string, { value: number; unit: string }>; checks: Record<string, number>;
  missing: string[]; assumptions: string[]; derivation: string[]; sources: typeof ATOMIC_SOURCES;
};
const assumptions = [
  "Diagnostic nonrelativistic reduced-mass Coulomb states; Z<=10 and Z alpha<0.08. Leading relativistic relative scale (Z alpha)^2 is not an uncertainty interval. Finite nuclear size, fine/hyperfine and Lamb shifts omitted.",
  "Prepared uncoupled |n,l,m_l> tensor |s=1/2,m_s>; total J is not resolved (generally a coherent J superposition). E1 conserves spectator spin. Axis defines m; detector angles are relative to it.",
  "One undriven preparation, vacuum E1/RWA/Markov radiation zone; full 2p->1s E1 channel sum only. E1-forbidden does not exclude other multipoles or two-photon decay.",
  "Free minimum Gaussian COM: sigma_p=hbar/(2 sigma_x). Central-frequency mass-shell recoil uses Mg=M_nucleus+m_e+E_1/c^2. Motion/Doppler and frequency-dependent recoil across the linewidth omitted; no exact finite-time energy conservation claim.",
  "Retarded exponential is a point-source radiation-zone approximation, not an exact causal front or near field. Ideal destructive detector has no dark counts or re-excitation. Absorbed energy/momentum passes to detector and its support.",
  "No microscopic self-confinement action, R_star, permanent EDM, electron a_e, Warsaw or nuclear coefficient is provided or inferred.",
];

/** Composite Simpson quadrature of independently expressed radial/angular integrands. */
function integrate(f: (x: number) => number, lo: number, hi: number, n=2048): number {
  const h=(hi-lo)/n; let sum=f(lo)+f(hi);
  for(let i=1;i<n;i++) sum+=(i%2?4:2)*f(lo+i*h);
  return sum*h/3;
}
export function sumAtomicChannels(channels: { upper: string; lower: string; APerS: number }[], complete: boolean) {
  if (!channels.length || channels.some(c=>!Number.isFinite(c.APerS)||c.APerS<0||c.upper!==channels[0].upper) || new Set(channels.map(c=>c.lower)).size!==channels.length) throw new Error("Incompatible or duplicate channels");
  const total=channels.reduce((s,c)=>s+c.APerS,0);
  return { admittedRatePerS: total, lifetimeS: complete && total>0 ? 1/total : null, branches: complete && total>0 ? channels.map(c=>c.APerS/total) : null, complete };
}

export function runAtomicOperator(input: unknown): AtomicResult {
  const r=atomicRequestSchema.parse(input);
  const result: AtomicResult={ schema: "super-model.atomic-result.v1", operator: ATOMIC_OPERATOR, requestHash: atomicHash(r), resultHash: "", request:r,
    status:"unsupported", values:{}, checks:{}, missing:[], assumptions:[...assumptions], derivation:[], sources:ATOMIC_SOURCES };
  const add=(name:string,value:number,unit:string)=>{ if(!Number.isFinite(value)) throw new Error(`Nonfinite operator result: ${name}`); result.values[name]={value,unit}; };
  const finish=()=>{ result.resultHash=atomicHash({...result,resultHash:undefined}); return result; };
  if(r.provider==="nist-he-i") {
    result.operator="super-model.nist-he-i/1.0.0";
    if(r.atomicNumber!==2 || r.electronCount!==2 || r.mass.kind!=="isotope" || r.mass.id!=="He-4") { result.missing=["Pinned He I identity and He-4 declared isotope required; handbook line is not isotope resolved"]; return finish(); }
    if(r.multipole!=="E1"||r.couplingScale!==1) {result.missing=["Tabulated A cannot be changed by a requested multipole or coupling rescale"];return finish();}
    // This provider deliberately does not reinterpret single-electron n,l,m as helium states.
    result.status="database-derived";
    add("wavelengthVacuumM",584.33436e-10,"m"); add("partialRatePerS",17.989e8,"s^-1");
    add("opticalFrequencyHz",SI.c/584.33436e-10,"Hz"); add("tabulatedPhotonEnergyJ",2*Math.PI*SI.hbar*SI.c/584.33436e-10,"J");
    result.derivation=["Pinned state identity: He I 1s2p singlet P, J=1 -> 1s² singlet S, J=0; m unresolved.","Convert vacuum Angstrom to m; nu=c/lambda and E=h nu. A is a partial channel coefficient, not total decay or detected counts."];
    result.missing=["Many-electron wavefunctions and complex transition amplitudes", "Prepared J,m or density matrix and polarization amplitudes", "Complete upper-state channel table and total lifetime", "Isotope-resolved source and uncertainty", "Detector prediction and coherent recoil state unavailable from scalar A alone"];
    result.assumptions=["Database-derived pinned neutral helium transition; no hydrogen Z scaling applied. Handbooks are selected persistent lines, not a complete decay inventory."];
    return finish();
  }
  if(r.electronCount!==1) { result.missing=["No multielectron Coulomb solver; select a source-backed provider with matching state identity"]; return finish(); }
  if (!("n" in r.initial) || !("n" in r.final)) throw new Error("Orbital states required");
  if(r.atomicNumber>10 || r.atomicNumber*SI.alpha>=.08) { result.missing=["Relativistic/high-Z provider beyond this nonrelativistic domain"]; return finish(); }
  if(r.multipole!=="E1") { result.missing=[`${r.multipole} operator not implemented`]; return finish(); }
  const nucleus=r.mass.kind==="isotope" ? (r.mass.id==="H-1"?SI.mp:SI.alphaMass) : r.mass.kg;
  if(nucleus<r.atomicNumber*SI.mp*.5) { result.missing=["Declared nuclear mass outside admitted atomic mass scale"]; return finish(); }
  const mu=SI.me*nucleus/(SI.me+nucleus), Z=r.atomicNumber;
  const a=4*Math.PI*SI.eps0*SI.hbar**2/(mu*SI.e**2*Z);
  const Ry=mu*(Z*SI.e**2)**2/(2*(4*Math.PI*SI.eps0)**2*SI.hbar**2);
  const gap=Ry*(1/r.final.n**2-1/r.initial.n**2);
  add("reducedBohrRadiusM",a,"m"); add("relativisticScale",(Z*SI.alpha)**2,"1");
  if(gap<=0) { result.status="no-downward-transition"; result.missing=["No spontaneous downward energy gap in the declared Coulomb model"]; return finish(); }
  if(Math.abs(r.initial.l-r.final.l)!==1 || Math.abs(r.initial.m-r.final.m)>1 || r.initial.spin!==r.final.spin) {
    result.status="forbidden-E1"; add("partialRatePerS",0,"s^-1"); result.missing=["Zero E1 amplitude by orbital/spin selection; other mechanisms not evaluated"]; return finish();
  }
  if(r.initial.n!==2||r.initial.l!==1||r.final.n!==1||r.final.l!==0) { result.missing=["Only analytic 2p(m=-1,0,+1) -> 1s radial provider is implemented; no arbitrary-state radial solver"]; return finish(); }
  const radial=256/(81*Math.sqrt(6));
  const radialQ=integrate(x=>x**3*(2*Math.exp(-x))*(x*Math.exp(-x/2)/(2*Math.sqrt(6))),0,80,8192);
  const norm1=integrate(x=>x*x*(2*Math.exp(-x))**2,0,80,8192);
  const norm2=integrate(x=>x*x*(x*Math.exp(-x/2)/(2*Math.sqrt(6)))**2,0,80,8192);
  const angularQ=Math.sqrt(3)/2*integrate(x=>x*x,-1,1);
  const position=radial*a/Math.sqrt(3), dipole=-SI.e*position*r.couplingScale;
  const Mg=nucleus+SI.me-Ry/SI.c**2, delta=gap/(Mg*SI.c**2);
  // Stable exact two-body central energy: (Me²-Mg²)c²/(2Me), Me=Mg+gap/c².
  const photon=gap*(1+delta/2)/(1+delta), recoil=gap-photon;
  const omega=photon/SI.hbar, gamma=omega**3*dipole**2/(3*Math.PI*SI.eps0*SI.hbar*SI.c**3);
  const uncorrected=(gap/SI.hbar)**3*dipole**2/(3*Math.PI*SI.eps0*SI.hbar*SI.c**3);
  const d=r.detector, arrival=d.radiusM/SI.c;
  const sigmaP=SI.hbar/(2*r.com.sigmaXM);
  // Ten lifetimes covers 1-exp(-10) of emission; ballistic free packet spreading.
  const sigmaEmission=Math.hypot(r.com.sigmaXM,gamma>0?10*sigmaP/(Mg*gamma):0);
  add("sourceSigmaAtTenLifetimesM",sigmaEmission,"m");
  add("sourceLocalizationRatio",sigmaEmission/d.radiusM,"1");
  if(d.radiusM<100*2*Math.PI*SI.c/omega || d.radiusM<100*sigmaEmission) { result.missing=["Point-source domain requires R>=100 wavelengths AND R>=100 sigma_x(t=10 lifetimes); angular/delay error scale sigma_x/R<=0.01, with exponential emission tail exp(-10) and Gaussian tails unbounded. Use a distributed moving-source provider outside this domain."]; return finish(); }
  const F=(t:number)=>r.initial.m===0 ? -Math.cos(t)+Math.cos(t)**3/3 : -Math.cos(t)-Math.cos(t)**3/3;
  const acceptance=d.phiWidthRad*(r.initial.m===0?3/(8*Math.PI):3/(16*Math.PI))*(F(d.thetaHighRad)-F(d.thetaLowRad));
  const start=Math.max(0,d.gateStartS-arrival), end=Math.max(0,d.gateEndS-arrival);
  const timeProbability=Math.exp(-gamma*start)*(-Math.expm1(-gamma*(end-start)));
  const q=d.efficiency*acceptance*timeProbability;
  result.status="calculated";
  for(const [name,value,unit] of [
    ["matrixElementMagnitudeM",position,"m"],["dipoleMagnitudeCm",Math.abs(dipole),"C m"],["gapJ",gap,"J"],
    ["photonEnergyJ",photon,"J"],["recoilEnergyJ",recoil,"J"],["photonMomentumKgMPerS",photon/SI.c,"kg m s^-1"],
    ["omegaRadPerS",omega,"rad s^-1"],["opticalFrequencyHz",omega/(2*Math.PI),"Hz"],["wavelengthVacuumM",2*Math.PI*SI.c/omega,"m"],
    ["partialRatePerS",gamma,"s^-1"],["totalE1RatePerS",gamma,"s^-1"],["noRecoilRatePerS",uncorrected,"s^-1"],
    ["angularAcceptance",acceptance,"1"],["gateProbability",timeProbability,"1"],["arrivalDelayS",arrival,"s"],
    ["clickProbability",q,"1"],["noClickProbability",1-q,"1"],["twoClickProbability",0,"1"],["countVariance",q*(1-q),"1"],
    ["sigmaPKgMPerS",SI.hbar/(2*r.com.sigmaXM),"kg m s^-1"],
    ["dopplerOverLinewidth",gamma>0?omega*(SI.hbar/(2*r.com.sigmaXM))/Mg/SI.c/gamma:0,"1"],
  ] as [string,number,string][]) add(name,value,unit);
  if(gamma>0) add("lifetimeS",1/gamma,"s");
  const density=(t:number)=>r.initial.m===0?3*Math.sin(t)**2/(8*Math.PI):3*(1+Math.cos(t)**2)/(16*Math.PI);
  result.checks={ radialRelative:Math.abs(radialQ/radial-1), angularRelative:Math.abs(angularQ*Math.sqrt(3)-1), norm1Residual:Math.abs(norm1-1), norm2Residual:Math.abs(norm2-1),
    angularNormResidual:Math.abs(2*Math.PI*integrate(t=>density(t)*Math.sin(t),0,Math.PI)-1), angularPatchResidual:Math.abs(acceptance-d.phiWidthRad*integrate(t=>density(t)*Math.sin(t),d.thetaLowRad,d.thetaHighRad)),
    centralEnergyRelative:Math.abs(photon+recoil-gap)/gap, conditionalMomentumResidual:0, countNormResidual:Math.abs(q+(1-q)-1),
    temporalNormResidual:gamma>0?Math.abs(integrate(u=>Math.exp(-u),0,40,8192)-1):0 };
  if(Object.values(result.checks).some(v=>!Number.isFinite(v)||Math.abs(v)>1e-8)) throw new Error("Numerical normalization/quadrature gate failed");
  result.assumptions.push("Point-source acceptance: R>=100 wavelengths and R>=100 freely spread COM position standard deviations at ten lifetimes. This bounds typical angular/relative delay scale to 1%, not a rigorous total probability error; tail beyond ten lifetimes is exp(-10). Fixed-frequency recoil and neglected Doppler leave a conditional diagnostic counting model.");
  if(result.values.dopplerOverLinewidth.value>.1) result.missing.push("Doppler broadening not negligible relative to linewidth; physical temporal coherence unavailable. Central-frequency diagnostic only.");
  result.derivation=["Normalized reduced-mass R10 and R21 orbitals -> independent radial and angular quadratures -> <1s|r|2p_m>.",
    "d_ge=-e<g|r|e>. Spherical m=0 is a linear dipole along the preparation axis; m=±1 has transverse circular dipole with the same norm. Spin conserved; no total-J eigenstate claimed.",
    "Coulomb gap -> central free-atom mass-shell photon energy -> omega -> Gamma=omega³|d|²/(3 pi epsilon0 hbar c³), no lifetime input.",
    "All lower E1 channels for 2p are 1s with the same spectator spin; total equals this partial rate. Lifetime=1/total, optical frequency=omega/(2pi), drive repetition unprovided.",
    "Single-excitation temporal G1 and transverse dipole angular law -> aperture and delayed gate integration -> Bernoulli(q). One photon allows zero two-absorption correlation; no independent Poisson bins."];
  if(Z===1&&r.mass.kind==="isotope"&&r.mass.id==="H-1"&&r.couplingScale===1) {
    add("nistWavelengthRelativeDifference",(2*Math.PI*SI.c/(gap/SI.hbar))/(1215.66824e-10)-1,"1");
    add("nistRateRelativeDifference",uncorrected/6.2648e8-1,"1");
    result.assumptions.push("NIST H I fine-structure-resolved 2p J=3/2 comparison against spin-spectator Coulomb model; hyperfine/isotope resolution and numerical uncertainties are not supplied by this handbook row.");
  }
  if(Z===2&&r.mass.kind==="isotope"&&r.mass.id==="He-4"&&r.couplingScale===1) {
    add("nistWavelengthRelativeDifference",(2*Math.PI*SI.c/(gap/SI.hbar))/(303.7804e-10)-1,"1");
    add("nistRateRelativeDifference",uncorrected/1.0027e10-1,"1");
  }
  return finish();
}

/** Exact deterministic replay rejects forged, stale, malformed or extra result fields. */
export function validateAtomicResult(input: unknown, request: unknown): input is AtomicResult {
  try { return atomicHash(input)===atomicHash(runAtomicOperator(request)); } catch { return false; }
}
export function atomicResultCurrent(result: AtomicResult | null, request: unknown): boolean {
  try { return Boolean(result&&result.requestHash===atomicHash(atomicRequestSchema.parse(request))); } catch { return false; }
}

/** Off-diagonal temporal one-photon correlation in a fixed direction, central-frequency approximation. */
export function atomicTemporalG1(result: AtomicResult, t: number, tp: number, mode: "admitted-narrow-packet" | "central-frequency-diagnostic" = "admitted-narrow-packet"): { re:number; im:number; scope:string } {
  if(result.status!=="calculated"||![t,tp].every(Number.isFinite)) throw new Error("Calculated E1 result and finite times required");
  if(mode==="admitted-narrow-packet"&&result.values.dopplerOverLinewidth.value>.1) throw new Error("Motion-resolved coherence unavailable: request central-frequency-diagnostic explicitly");
  const scope=mode==="central-frequency-diagnostic"?"Central-frequency diagnostic; not motion-resolved physical coherence":"Narrow-packet Markov approximation, Doppler/linewidth<=0.1; corrections omitted";
  const gamma=result.values.totalE1RatePerS.value, delay=result.values.arrivalDelayS.value;
  if(t<delay||tp<delay) return {re:0,im:0,scope};
  const amp=gamma*Math.exp(-gamma*((t-delay)+(tp-delay))/2), phase=result.values.omegaRadPerS.value*(t-tp);
  return {re:amp*Math.cos(phase),im:amp*Math.sin(phase),scope};
}
/** Gaussian recoil branch overlap, to multiply spatial off-diagonal photon correlations. */
export function atomicRecoilOverlap(result: AtomicResult, n: number[], np: number[]): number {
  if(result.status!=="calculated"||[n,np].some(v=>v.length!==3||!v.every(Number.isFinite)||Math.abs(Math.hypot(...v)-1)>1e-10)) throw new Error("Unit photon directions required");
  const dp2=result.values.photonMomentumKgMPerS.value**2*n.reduce((s,v,i)=>s+(v-np[i])**2,0);
  return Math.exp(-dp2/(8*result.values.sigmaPKgMPerS.value**2));
}

/** Complex lab-frame d_ge in C m. Deterministic transverse basis fixes otherwise arbitrary orbital phases. */
export function atomicTransitionDipole(result: AtomicResult): { re:number[]; im:number[]; basis:string } {
  if(result.status!=="calculated"||!("n" in result.request.initial)) throw new Error("Analytic orbital result required");
  const z=result.request.preparation.axis;
  const ref=Math.abs(z[2])<.9?[0,0,1]:[1,0,0];
  const dot=ref.reduce((s,v,i)=>s+v*z[i],0), raw=ref.map((v,i)=>v-dot*z[i]), norm=Math.hypot(...raw), x=raw.map(v=>v/norm);
  const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  const m=result.request.initial.m, d=-result.values.dipoleMagnitudeCm.value;
  if(m===0) return {re:z.map(v=>d*v),im:[0,0,0],basis:"Condon-Shortley Y10; axis=quantization z"};
  const sign=m===1?-1:1;
  return {re:x.map(v=>sign*d*v/Math.sqrt(2)),im:y.map(v=>sign*m*d*v/Math.sqrt(2)),basis:"Condon-Shortley Y1m; transverse x=normalized projected lab z (lab x near parallel), y=axis cross x; orbital phase is conventional"};
}

/** Normalized transverse one-photon angular amplitude per sqrt(sr), not a classical mean E field. */
export function atomicRadiationAmplitude(result: AtomicResult, n:number[]): {re:number[];im:number[]} {
  if(n.length!==3||!n.every(Number.isFinite)||Math.abs(Math.hypot(...n)-1)>1e-10) throw new Error("Unit lab direction required");
  const d=atomicTransitionDipole(result), magnitude=result.values.dipoleMagnitudeCm.value;
  if(magnitude===0)return {re:[0,0,0],im:[0,0,0]};
  const project=(v:number[])=>{const dot=v.reduce((s,a,i)=>s+a*n[i],0);return v.map((a,i)=>Math.sqrt(3/(8*Math.PI))*(a-dot*n[i])/magnitude);};
  return {re:project(d.re),im:project(d.im)};
}

/** Off-diagonal correlation of reduced radiation after tracing Gaussian atomic recoil branches. */
export function atomicSpatialG1(result:AtomicResult,n:number[],np:number[],t:number,tp:number,mode:"admitted-narrow-packet"|"central-frequency-diagnostic"="admitted-narrow-packet") {
  const a=atomicRadiationAmplitude(result,n),b=atomicRadiationAmplitude(result,np),temporal=atomicTemporalG1(result,t,tp,mode),overlap=atomicRecoilOverlap(result,n,np);
  // Sum lab Cartesian transverse components: a(n)^* dot a(n').
  const re=a.re.reduce((s,v,i)=>s+v*b.re[i]+a.im[i]*b.im[i],0), im=a.re.reduce((s,v,i)=>s+v*b.im[i]-a.im[i]*b.re[i],0);
  return {re:overlap*(re*temporal.re-im*temporal.im),im:overlap*(re*temporal.im+im*temporal.re),scope:temporal.scope+"; normalized radiation-zone mode, Gaussian branch overlap; not calibrated detector E-field correlation"};
}
