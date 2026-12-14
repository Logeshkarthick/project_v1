export const FILE_TYPES = [
  "PDF",
  "DOCX",
  "XLSX",
  "PNG",
  "JPEG",
  "SVG",
  "TXT",
  "CSV",
  "PPT",
  "PPTX",
  "JPG",
  "GIF",
  "ZIP",
  "RAR"
] as const;

export type FileType = typeof FILE_TYPES[number];