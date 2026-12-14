export function validateTemplateRestriction(
  templateId: string | null,
  templateName: string | null,
  config: {
    allTemplatesByDefault: boolean;
    restrictedTemplateIds: string[];
  } | null
): string | null {
  if (!config || !templateId) return null;

  const isRestricted = config.allTemplatesByDefault
    ? !config.restrictedTemplateIds.includes(templateId)
    : config.restrictedTemplateIds.includes(templateId);

  if (isRestricted) {
    return `Time entry restricted for ${templateName ?? 'this template'}.`;
  }

  return null;
}
