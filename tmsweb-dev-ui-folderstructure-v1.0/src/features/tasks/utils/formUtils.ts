// src/utils/tasks/formUtils.ts
export function toCamel(input: string) {
  return input
    .trim()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join('');
}

export function sectionKeyFromName(name: string) {
  return toCamel(name || 'section');
}

export function isAllowedAttachment(file: File) {
  const allowed = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'image/png',
    'image/jpeg', // .jpg/.jpeg
  ];
  const extOk = /\.(pdf|docx|png|jpe?g)$/i.test(file.name);
  return allowed.includes(file.type) || extOk;
}