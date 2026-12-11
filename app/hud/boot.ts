export const BOOT_KEY = "mntc-booted";

/**
 * Runs in <head> before first paint (keep it tiny):
 *  - html.world  → this device gets the 3D world (WebGL works, motion allowed, not a very low-end device)
 *  - html.boot   → first visit this session: show the loader
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;try{var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;var mem=navigator.deviceMemory||8;var gl=false;if(!rm&&mem>=2){var c=document.createElement('canvas');gl=!!(c.getContext('webgl2')||c.getContext('webgl'))}if(gl)d.classList.add('world');if(gl&&!sessionStorage.getItem('${BOOT_KEY}')){d.classList.add('boot');setTimeout(function(){d.classList.remove('boot')},9000)}}catch(e){}})();`;
