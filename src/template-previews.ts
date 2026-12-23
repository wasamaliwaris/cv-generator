import type { TemplateId } from './model';
import { TEMPLATE_META } from './model';

/**
 * Lightweight metadata for the static template preview thumbnails in
 * public/previews/. The fictional persona CVs themselves live in
 * preview-personas.ts, which is only imported by the internal
 * /_preview route, so persona content never enters the gallery bundle.
 */
export type PreviewPersonaId = 'engineer' | 'designer' | 'student' | 'corporate';

export const PREVIEW_PERSONA_LABELS: Record<PreviewPersonaId, string> = {
  engineer: 'software engineer',
  designer: 'product designer',
  student: 'recent graduate',
  corporate: 'registered nurse',
};

export const TEMPLATE_PREVIEW_PERSONA: Record<TemplateId, PreviewPersonaId> = {
  clear: 'student',
  executive: 'corporate',
  modern: 'engineer',
  aurora: 'designer',
  compact: 'engineer',
  editorial: 'designer',
  timeline: 'engineer',
  bold: 'designer',
  minimal: 'student',
  metro: 'designer',
  sidebar: 'engineer',
  classic: 'corporate',
  academic: 'corporate',
  sleek: 'engineer',
  noir: 'designer',
  fresh: 'designer',
};

const LAYOUT_PHRASES: Record<TemplateId, string> = {
  clear: 'classic single-column',
  executive: 'navy and gold serif',
  modern: 'modern accented',
  aurora: 'gradient-header creative',
  compact: 'compact',
  editorial: 'editorial',
  timeline: 'career timeline',
  bold: 'bold high-contrast',
  minimal: 'minimal spacious',
  metro: 'urban accent-block',
  sidebar: 'two-column sidebar',
  classic: 'timeless centered serif',
  academic: 'scholarly serif',
  sleek: 'dark-header modern',
  noir: 'black-and-white editorial',
  fresh: 'friendly pill-title',
};

export function templatePreviewAlt(id: TemplateId): string {
  return `${TEMPLATE_META[id].name} ${LAYOUT_PHRASES[id]} CV template filled with a sample ${PREVIEW_PERSONA_LABELS[TEMPLATE_PREVIEW_PERSONA[id]]} resume`;
}

export const templatePreviewThumb = (id: TemplateId) => `/previews/${id}-thumb.webp`;
export const templatePreviewFull = (id: TemplateId) => `/previews/${id}-full.webp`;
