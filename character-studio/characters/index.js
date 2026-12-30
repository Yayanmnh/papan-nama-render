// index.js — pintu masuk character codebase.
// Karakter itu codebase: satu builder, preset sebagai data, dipakai ulang
// di studio, sheet model, preview QA, dan render film. Jangan gambar ulang
// karakter di scene film; impor dari sini.

export { makeCharacter, BASE_BODY, OUTFIT_NAMES, HEAD_ACCESSORIES } from './character.js';
export { makeProp, PROP_CATALOG, PROP_NAMES } from '../props/props.js';
export { makeCreature } from './creature.js';
export { makeCat, CAT_POSES, CAT_EXPRESSIONS } from './cat.js';
export { BASE_CHARACTERS, resolvePreset } from './presets.js';
export { makeHair, HAIR_MODELS, HAIR_LABELS } from './hair.js';
export { POSES, POSE_NAMES, blendPose, resolvePose, EASE, SIZE_PRESETS, FRAME_OCCUPANCY, MOTION_SEQUENCES, poseAtSequence } from './poses.js';
export { EXPRESSIONS, FACE_PARAMS, EYE_MODELS, EYE_LABELS_ID, EXPRESSION_CHAINS, TRANSITION_DUR, CHANNEL_LAG,
  drawFace, drawFaceParams, faceParams, blendFaceParams, expressionAt,
  validateExpressionChain } from './faces.js';

import { makeCharacter } from './character.js';
import { makeCreature } from './creature.js';
import { makeCat } from './cat.js';
import { resolvePreset } from './presets.js';

export function makeActor(presetInput) {
  const preset = resolvePreset(presetInput);
  if (preset.cat) return makeCat(preset);
  return preset.creature ? makeCreature(preset) : makeCharacter(preset);
}
