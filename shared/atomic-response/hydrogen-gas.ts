// math-stage: diagnostic
import { z } from "zod";
import { SI } from "../atomic-emission/operator";
import { canonicalScientificHash } from "../physics-glyphs/evidence-hash";
import { atomicSystemSchema,assessAtomicSystem,hydrogenGroundSystem } from "./system";
import source from "../../scripts/research/data/atomic_response/source-index.v1.json";
export const HYDROGEN_GAS_SOURCE=source;

export const HYDROGEN_GAS_OPERATOR_ID="physics.atomic.hydrogen-gas-response";
export const HYDROGEN_GAS_OPERATOR_VERSION="1";
const origin=z.enum(["user","AI-assumed","source-derived","example"]);
export const hydrogenGasRequestSchema=z.object({
  schema:z.literal("super-model.hydrogen-gas-request.v1"),system:atomicSystemSchema,
  numberDensityPerM3:z.number().finite().min(0).max(1e25),wavelengthVacuumM:z.number().finite().min(1e-9).max(1e-5),pathLengthM:z.number().finite().min(0).max(1e8),intensityWPerM2:z.number().finite().min(0).max(1e12),
  geometry:z.literal("normal-incidence-vacuum-to-half-space"),probe:z.literal("weak-coherent-linear-x-propagating-z"),motion:z.literal("stationary-scatterer-limit"),reservoir:z.literal("external-density-and-momentum-support"),units:z.literal("SI"),
  origins:z.object({system:origin,numberDensity:origin,wavelength:origin,pathLength:origin,intensity:origin,environment:origin}).strict(),
}).strict();
export type HydrogenGasRequest=z.infer<typeof hydrogenGasRequestSchema>;
export function illustrativeHydrogenGasRequest():HydrogenGasRequest{return {schema:"super-model.hydrogen-gas-request.v1",system:hydrogenGroundSystem(),numberDensityPerM3:1e20,wavelengthVacuumM:5e-6,pathLengthM:1,intensityWPerM2:1,geometry:"normal-incidence-vacuum-to-half-space",probe:"weak-coherent-linear-x-propagating-z",motion:"stationary-scatterer-limit",reservoir:"external-density-and-momentum-support",units:"SI",origins:{system:"example",numberDensity:"example",wavelength:"example",pathLength:"example",intensity:"example",environment:"example"}};}
export type GasMetric={value:number;unit:string;quantityId:string;dimension:string;scope:"single-system"|"per-area"|"local-boundary"|"none"};
export type HydrogenGasResult={schema:"super-model.hydrogen-gas-result.v1";operatorId:string;operatorVersion:string;request:HydrogenGasRequest;requestHash:string;resultHash:string;status:"calculated"|"unsupported";values:Record<string,GasMetric>;checks:Record<string,number>;domainChecks:{id:string;passed:boolean;value:number;limit:number;meaning:string}[];assumptions:string[];missing:string[];derivation:string[];sources:typeof source[];empirical:false;certified:false};
function simpson(f:(x:number)=>number,lo:number,hi:number,n=8192){const h=(hi-lo)/n;let sum=f(lo)+f(hi);for(let i=1;i<n;i++)sum+=(i%2?4:2)*f(lo+i*h);return sum*h/3;}
/** Fixed dimensionless math invariants, never a cache of a user's evidence or profile. */
const STATIC_CHECKS=Object.freeze({
  alphaAuQuadrature:(8/3)*simpson(x=>Math.exp(-2*x)*(x**4+x**5/2),0,40),
  orbitalNorm:4*simpson(x=>x*x*Math.exp(-2*x),0,40),
  perturbationResidual:Math.max(...[.01,.1,1,2,5,10].map(x=>{const f=x+x*x/2,fp=1+x,fpp=1;return Math.abs(-.5*(fpp+(2/x-2)*fp-2*f/x**2)-x);})),
});
export const HYDROGEN_GAS_LIMITS=[
  "Diagnostic electronic dipole model of neutral H-1 1s with unpolarized spectator spin. The exact static Coulomb polarizability includes bound and continuum virtual intermediates; it is not a single 2p transition approximation.",
  "The real dynamic polarizability is replaced by its static value at omega/omega_Lya<=0.05. The spectral positivity bound applies within the nonrelativistic dipole model; it is not an experimental confidence interval or a complete physical uncertainty budget.",
  "Passive point-dipole radiative correction and independent-scatterer dilute susceptibility. Finite density/local-field, fine/hyperfine, relativistic, nuclear response, chemical equilibrium, collisions, temperature and motion corrections are not calculated.",
  "Stationary scatterer limit with external density/momentum support. The source, radiation and apparatus are reservoirs; finite-mass recoil and a full apparatus momentum/stress balance are not computed.",
  "Weak coherent probe, normal incidence, one planar vacuum-to-gas half-space boundary. Flux at depth L is not finite-slab transmission. Specular coherent reflection is not hemispherical reflection; coherent-beam extinction is not heat absorption.",
  "Optically thin propagation only. Removed coherent flux is assigned to radiative scattering at the declared dilute order; no multiple-scattering transport, diffuse angular collection or physical detector model is supplied.",
];
export function runHydrogenGasResponse(input:unknown):HydrogenGasResult{
  const r=hydrogenGasRequestSchema.parse(input),result:HydrogenGasResult={schema:"super-model.hydrogen-gas-result.v1",operatorId:HYDROGEN_GAS_OPERATOR_ID,operatorVersion:HYDROGEN_GAS_OPERATOR_VERSION,request:r,requestHash:canonicalScientificHash(r),resultHash:"",status:"unsupported",values:{},checks:{},domainChecks:[],assumptions:[...HYDROGEN_GAS_LIMITS],missing:[],derivation:[],sources:[source],empirical:false,certified:false};
  const finish=()=>{const {resultHash:_hash,...body}=result;result.resultHash=canonicalScientificHash(body);return result;};
  const system=assessAtomicSystem(r.system);
  if(system.response!=="hydrogen-gas-provider-candidate"){result.missing=["This provider requires declared H-1, neutral one electron, ground 1s, unpolarized spin and dilute atomic-gas environment. No substitutions for other elements, ions, unknown states or bonded materials."];return finish();}
  if(r.system.isotope!.nuclearMassKg!==null&&r.system.isotope!.nuclearMassKg!==SI.mp){result.missing=["H-1 provider uses pinned CODATA proton mass; a different declared nuclear mass requires a different qualified provider."];return finish();}
  const mu=SI.me*SI.mp/(SI.me+SI.mp),a=4*Math.PI*SI.eps0*SI.hbar**2/(mu*SI.e**2),Eh=SI.hbar**2/(mu*a*a),gap=.375*Eh,omegaMin=gap/SI.hbar;
  const k=2*Math.PI/r.wavelengthVacuumM,omega=k*SI.c,x=omega/omegaMin,alpha0=4*Math.PI*SI.eps0*4.5*a**3;
  const E=Math.sqrt(2*r.intensityWPerM2/(SI.c*SI.eps0)),weak=SI.e*E*a/gap;
  const N=r.numberDensityPerM3,b=k**3*alpha0/(6*Math.PI*SI.eps0),alphaRe=alpha0/(1+b*b),alphaIm=alpha0*b/(1+b*b);
  const chiRe=N*alphaRe/SI.eps0,chiIm=N*alphaIm/SI.eps0,chiAbs=Math.hypot(chiRe,chiIm);
  const nRe=Math.sqrt((Math.hypot(1+chiRe,chiIm)+(1+chiRe))/2),nIm=chiIm/(2*nRe);
  // n-1=chi/(n+1) and r=-chi/(n+1)^2 avoid subtracting nearly equal numbers.
  const denom=(nRe+1)**2+nIm*nIm,nMinusOneRe=(chiRe*(nRe+1)+chiIm*nIm)/denom;
  const reflectance=chiAbs**2/denom**2,phase=k*r.pathLengthM*nMinusOneRe;
  const sigmaSc=k**4*(alphaRe**2+alphaIm**2)/(6*Math.PI*SI.eps0**2),sigmaExt=k*alphaIm/SI.eps0;
  const attenuation=2*k*nIm,tau=attenuation*r.pathLengthM,removed=-Math.expm1(-tau),transmission=(1-reflectance)*Math.exp(-tau),lost=(1-reflectance)*removed;
  const domain=(id:string,value:number,limit:number,passed:boolean,meaning:string)=>result.domainChecks.push({id,value,limit,passed,meaning});
  domain("frequency-ratio",x,.05,x<=.05,"Below-resonance static approximation; smallest electronic dipole gap is Lyman alpha.");
  domain("dilute-susceptibility",chiAbs,1e-4,chiAbs<=1e-4,"Chosen independent-response admission scale, not a measured error bound.");
  domain("orbital-overlap-scale",N*a**3,1e-6,N*a**3<=1e-6,"Chosen dilute spatial-overlap admission scale; not proof of thermochemical stability.");
  domain("continuum-population-scale",N*r.wavelengthVacuumM**3,1000,N===0||N*r.wavelengthVacuumM**3>=1000,"At least 1000 atoms per vacuum-wavelength cube for this continuum closure, or exact vacuum. A heuristic modeling admission criterion.");
  domain("weak-field",weak,1e-4,weak<=1e-4,"e E a / electronic gap limits the declared linear-response regime.");
  domain("optical-depth",tau,.01,tau<=.01,"Optically thin coherent propagation; multiple-scattering transport not supplied.");
  if(result.domainChecks.some(c=>!c.passed)){result.missing=result.domainChecks.filter(c=>!c.passed).map(c=>`Outside ${c.id}: ${c.value} versus admitted ${c.limit}. ${c.meaning}`);return finish();}
  const add=(key:string,value:number,unit:string,quantityId:string,dimension:string,scope:GasMetric["scope"]="single-system")=>{if(!Number.isFinite(value))throw new Error(`nonfinite_hydrogen_response:${key}`);result.values[key]={value,unit,quantityId,dimension,scope};};
  add("reducedBohrRadiusM",a,"m","atomic.Coulomb.reduced_Bohr_radius","L");
  add("alphaStaticSI",alpha0,"C m^2/V","atomic.H1.ground_state.static_electronic_polarizability","I^2 T^4 M^-1");
  add("alphaRealSI",alphaRe,"C m^2/V","atomic.H1.radiatively_dressed_static_polarizability.real","I^2 T^4 M^-1");
  add("alphaImagSI",alphaIm,"C m^2/V","atomic.H1.radiatively_dressed_static_polarizability.imag","I^2 T^4 M^-1");
  add("frequencyRatio",x,"1","atomic.response.probe_to_first_dipole_gap_ratio","1");
  add("staticRelativeModelBound",x*x/(1-x*x),"1","atomic.response.static_to_dynamic_relative_upper_bound","1");
  add("chiReal",chiRe,"1","gas.dilute_electric_susceptibility.real","1");add("chiImag",chiIm,"1","gas.dilute_electric_susceptibility.imag","1");
  add("indexIncrement",nMinusOneRe,"1","gas.coherent_refractive_index_increment","1");add("indexImag",nIm,"1","gas.coherent_refractive_index.imag","1");
  add("phaseShiftRad",phase,"rad","gas.coherent_phase_relative_to_vacuum","1");
  add("rayleighCrossSectionM2",sigmaSc,"m^2","atomic.H1.elastic_dipole_scattering_cross_section","L^2");
  add("extinctionCrossSectionM2",sigmaExt,"m^2","atomic.H1.radiative_extinction_cross_section","L^2");
  add("attenuationPerM",attenuation,"m^-1","gas.coherent_intensity_attenuation_coefficient","L^-1");
  add("opticalDepth",tau,"1","gas.coherent_optical_depth","1");
  add("specularReflectance",reflectance,"1","interface.vacuum_to_dilute_gas.coherent_specular_reflectance","1","local-boundary");
  add("coherentFluxAtDepthFraction",transmission,"1","gas.coherent_flux_at_depth_over_incident_flux","1","per-area");
  add("removedCoherentFluxFraction",lost,"1","gas.radiative_removed_coherent_flux_fraction","1","per-area");
  add("reflectedIntensityWPerM2",r.intensityWPerM2*reflectance,"W/m^2","interface.coherent_reflected_intensity","M T^-3","per-area");
  add("nonradiativeElectronicAbsorptionCrossSectionM2",0,"m^2","atomic.H1.model_nonradiative_electronic_absorption_cross_section","L^2");
  add("undrivenGroundStateEmissionRatePerS",0,"s^-1","atomic.H1.undriven_ground_state_downward_emission_rate","T^-1");
  result.checks={staticAlphaAu:STATIC_CHECKS.alphaAuQuadrature,staticAlphaRelativeResidual:Math.abs(STATIC_CHECKS.alphaAuQuadrature/4.5-1),orbitalNormResidual:Math.abs(STATIC_CHECKS.orbitalNorm-1),perturbationResidual:STATIC_CHECKS.perturbationResidual,
    opticalTheoremRelativeResidual:Math.abs(sigmaExt/sigmaSc-1),passivityResidual:Math.max(0,-alphaIm,-chiIm,-nIm),fluxBalanceAbsoluteResidual:Math.abs(reflectance+transmission+lost-1),
    diluteAttenuationRelativeResidual:N===0?0:Math.abs(attenuation/(N*sigmaSc)-1)};
  if(result.checks.staticAlphaRelativeResidual>1e-8||result.checks.orbitalNormResidual>1e-8||result.checks.opticalTheoremRelativeResidual>1e-12||result.checks.fluxBalanceAbsoluteResidual>2e-15)throw new Error("hydrogen_response_numerical_check_failed");
  result.status="calculated";
  result.derivation=["Reduced-mass Coulomb 1s -> first-order perturbation psi1/F=-(r+r^2/2) cos(theta) psi0 in reduced atomic units -> independent overlap integral gives alpha(0)/(4 pi epsilon0 a_mu^3)=9/2.","Positive ground-state dipole spectral weights, including continuum, and minimum gap omega_Lya -> alpha0<=alpha_bare(omega)<=alpha0/(1-x^2). The returned central model uses alpha0, not an invented exact dynamic sum.","Passive radiative dressing alpha=alpha0/[1-i k^3 alpha0/(6 pi epsilon0)] -> sigma_ext=k Im(alpha)/epsilon0 = k^4|alpha|^2/(6 pi epsilon0^2)=sigma_scat. No fitted absorption or decay width.","Independent dilute response -> chi=N alpha/epsilon0 -> passive n=sqrt(1+chi) -> phase, normal-incidence coherent boundary reflectance and flux at depth. Coherent extinction belongs to radiative channels at this order, not a heat-absorption claim."];
  result.missing=["Experimental uncertainty, measured gas density/preparation and apparatus calibration are unprovided.","Full finite-mass/thermal/collision and apparatus momentum accounting requires another provider.","Only alpha's within-model static-frequency bound is supplied; a complete uncertainty interval for every downstream material observable is not supplied."];
  return finish();
}
export function validateHydrogenGasResult(input:unknown,request:unknown){try{return canonicalScientificHash(input)===canonicalScientificHash(runHydrogenGasResponse(request));}catch{return false;}}
