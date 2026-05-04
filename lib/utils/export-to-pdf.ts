"use client";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";

type ExportElementToPdfOptions = {
  element: HTMLElement;
  fileName: string;
};

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PDF_MARGIN_MM = 10;

export async function exportElementToPdf({
  element,
  fileName
}: ExportElementToPdfOptions) {
  const canvas = await html2canvas(element, {
    backgroundColor: "#050505",
    scale: Math.max(2, window.devicePixelRatio || 1),
    useCORS: true,
    windowWidth: element.scrollWidth
  });

  const imageData = canvas.toDataURL("image/png", 1);
  const pdf = new jsPDF({
    format: "a4",
    orientation: "portrait",
    unit: "mm"
  });

  const availableWidth = A4_WIDTH_MM - PDF_MARGIN_MM * 2;
  const availableHeight = A4_HEIGHT_MM - PDF_MARGIN_MM * 2;
  const imageHeight = (canvas.height * availableWidth) / canvas.width;

  if (imageHeight <= availableHeight) {
    pdf.addImage(imageData, "PNG", PDF_MARGIN_MM, PDF_MARGIN_MM, availableWidth, imageHeight);
    pdf.save(fileName);
    return;
  }

  let remainingHeight = imageHeight;
  let yOffset = PDF_MARGIN_MM;

  while (remainingHeight > 0) {
    pdf.addImage(imageData, "PNG", PDF_MARGIN_MM, yOffset, availableWidth, imageHeight);
    remainingHeight -= availableHeight;

    if (remainingHeight > 0) {
      pdf.addPage();
      yOffset -= availableHeight;
    }
  }

  pdf.save(fileName);
}
