/* One-pass migration; a failed storage write must not destroy the old archive. */
try { PD3_V3_STORE.migrate(localStorage,PD3_VICTUS_LOADOUTS); }
catch(e){console.warn('PD3 Skills & Roles migration:',e.message);globalThis.PD3_MIGRATION_ERROR=e.message;}
