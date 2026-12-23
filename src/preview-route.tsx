import { useParams } from 'react-router-dom';
import type { TemplateId } from './model';
import { TEMPLATE_ORDER, newDocument } from './model';
import { CVPreview } from './cv-preview';
import { PREVIEW_PERSONAS } from './preview-personas';
import { TEMPLATE_PREVIEW_PERSONA } from './template-previews';
import { usePageMeta } from './ui';

/**
 * Internal route used only by scripts/generate-previews.mjs to screenshot
 * one template at exact A4 size (794x1123 CSS px) with its fictional
 * persona. Noindex, excluded from the sitemap, and rendered without the
 * site shell (see App.tsx) so screenshots contain only the CV paper.
 */
export function TemplatePreviewRoute() {
  const { templateId } = useParams();
  const id = (TEMPLATE_ORDER as string[]).includes(templateId ?? '') ? (templateId as TemplateId) : 'clear';
  usePageMeta({ title: 'Template preview (internal) | PathCV', path: `/_preview/${id}`, robots: 'noindex, nofollow' });
  const doc = newDocument(structuredClone(PREVIEW_PERSONAS[TEMPLATE_PREVIEW_PERSONA[id]]), id, 'Fictional sample CV');
  return (
    <div style={{ width: 794, height: 1123, overflow: 'hidden', background: '#fff', margin: 0 }}>
      <CVPreview document={doc} showControls={false} printable={false} nameAsHeading={false} paperId={`preview-cv-${id}`} />
    </div>
  );
}
