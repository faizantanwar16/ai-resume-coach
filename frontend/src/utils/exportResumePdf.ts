import { jsPDF } from "jspdf";

// jsPDF's built-in fonts only support Latin-1, so swap fancy punctuation first
const clean = (text: string) =>
  text
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2022\u25CF]/g, "-")
    .replace(/[^\x00-\xFF]/g, "");

const isHeading = (line: string) =>
  line.length > 2 &&
  line.length <= 30 &&
  line === line.toUpperCase() &&
  /[A-Z]/.test(line) &&
  !line.startsWith("-");

export const exportResumePdf = (content: string, title: string): void => {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 48;
  const marginTop = 54;
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = doc.internal.pageSize.getWidth() - marginX * 2;
  let y = marginTop;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = marginTop;
    }
  };

  const lines = clean(content).split("\n");
  let nonEmptyIndex = 0;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      y += 6;
      continue;
    }

    // First line is the candidate's name
    if (nonEmptyIndex === 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      ensureSpace(28);
      doc.text(line, marginX, y);
      y += 24;
      nonEmptyIndex++;
      continue;
    }

    // Second line is contact details
    if (nonEmptyIndex === 1) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const wrapped = doc.splitTextToSize(line, maxWidth);
      ensureSpace(wrapped.length * 13);
      doc.text(wrapped, marginX, y);
      y += wrapped.length * 13;
      nonEmptyIndex++;
      continue;
    }
    nonEmptyIndex++;

    if (isHeading(line)) {
      ensureSpace(34);
      y += 8;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(line, marginX, y);
      y += 4;
      doc.setLineWidth(0.5);
      doc.line(marginX, y, marginX + maxWidth, y);
      y += 14;
      continue;
    }

    if (line.startsWith("- ")) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      const wrapped = doc.splitTextToSize(line.slice(2), maxWidth - 14);
      ensureSpace(wrapped.length * 14);
      doc.circle(marginX + 4, y - 3.5, 1.4, "F");
      doc.text(wrapped, marginX + 14, y);
      y += wrapped.length * 14;
      continue;
    }

    // "Company | Role" lines read better in bold; date lines (contain a year) stay normal
    const isRoleLine = line.includes(" | ") && !/\d{4}/.test(line);
    doc.setFont("helvetica", isRoleLine ? "bold" : "normal");
    doc.setFontSize(10.5);
    const wrapped = doc.splitTextToSize(line, maxWidth);
    ensureSpace(wrapped.length * 14);
    doc.text(wrapped, marginX, y);
    y += wrapped.length * 14;
  }

  const filename =
    (title || "resume").replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() ||
    "resume";
  doc.save(`${filename}.pdf`);
};