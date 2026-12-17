import { createAiCvHandler } from '../server/ai-cv.mjs';

export const config = { api: { bodyParser: false } };
export default createAiCvHandler();
