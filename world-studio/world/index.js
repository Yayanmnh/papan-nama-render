// index.js — pintu masuk world codebase. Pasangan character codebase:
// karakter dari character-studio, dunia/prop dari sini. Jangan gambar
// ulang bangunan/prop di scene film; impor dari sini.
export { PALETTES, LIGHT_PRESETS, POLY_BUDGET, KEY_ELEMENTS, SCALE, CHAR_HEIGHT } from './palette.js';
export { MOOD_PRESETS, resolveLightPreset, gradingFor, applyMood, renderMood } from './lighting.js';
export { makeWorld, applyLighting, ruko, rumahDesa, warung, pagar,
         pohonBulat, pohonKerucut, semak, lampuJalan, tiangListrik } from './world.js';
export { PROP_LIBRARY, gerobakGorengan, mejaKursi, galon, botol, tangga,
         payung, kardus, papanNama, sepeda, motor, sumur } from './props.js';
export { countPolys } from './kit.js';
export { makeBuilding, validateBuilding, BUILDING_PRESETS } from './buildings.js';
export { makeWilayah, validateWilayah } from './wilayah.js';
export { makeInterior, validateInterior, INTERIOR_PRESETS, INTERIOR_BUDGET } from './interiors.js';
export { surfMat, validateSurfaces, surfaceCacheStats, SURFACE_LIBRARY } from './textures.js';
