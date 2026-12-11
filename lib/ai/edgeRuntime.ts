// Shared sources, bundled for Cloudflare Pages at build time.
export { retrieve } from './retrieval';
export { validateCitations, validateFactorUnits, validateSourceAttribution } from './evidence';
export { calculateEmissions, isActivity, FACTORS, FACTOR_VERSION } from '../emissions';
export { roleSystemSection, roleProfile, isConversational } from './roles';
