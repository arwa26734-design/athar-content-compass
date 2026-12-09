export function formatArabicDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-SA", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

export function excerptParagraphs(content: string): string[] {
  return content.split(/\n+/).map((paragraph) => paragraph.trim()).filter(Boolean);
}
