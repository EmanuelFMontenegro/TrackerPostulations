import jsPDF from "jspdf";
import autoTable, { type HookData } from "jspdf-autotable";
import type { JobApplication } from "../types/jobApplication";

const isValidDate = (d: Date) => !isNaN(d.getTime());
const fmtDate = (iso: string, locale: string = "es-ES") => {
  if (!iso) return "-";
  const d = new Date(iso);
  return isValidDate(d) ? d.toLocaleDateString(locale) : "-";
};

type RowKey =
  | "fechaEnvio"
  | "empresaRol"
  | "ubicacion"
  | "fuente"
  | "contacto"
  | "estadoActual"
  | "entrevistas"
  | "resultadoFinal";

type Row = Record<RowKey, string>;


export function downloadApplicationsPDF(
  filename: string,
  items: JobApplication[],
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  
  const pageWidth  = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const MARGIN = { top: 176, right: 32, bottom: 32, left: 32 }; 
 

 
  const PRIMARY   = [24, 32, 56] as const;
  const BORDER    = [230, 232, 236] as const;
  const ROW_ALT   = [248, 249, 252] as const;

 
  const total      = items.length;
  const aceptadas  = items.filter(a => a.estadoActual === "Aceptado").length;
  const rechazadas = items.filter(a => a.estadoActual === "Rechazado").length;
  const ofertas    = items.filter(a => a.estadoActual === "Oferta").length;
  const enProceso  = items.filter(a => !["Rechazado", "Aceptado"].includes(a.estadoActual)).length;

  const cards = [
    { title: "Total",       value: String(total) },
    { title: "En proceso",  value: String(enProceso) },
    { title: "Ofertas",     value: String(ofertas) },
    { title: "Aceptadas",   value: String(aceptadas) },
    { title: "Rechazadas",  value: String(rechazadas) },
  ] as const;

  
  const columns: { header: string; key: RowKey; width: number }[] = [
    { header: "Fecha",         key: "fechaEnvio",     width: 64 },
    { header: "Empresa / Rol", key: "empresaRol",     width: 160 },
    { header: "Ubicación",     key: "ubicacion",      width: 100 },
    { header: "Fuente",        key: "fuente",         width: 70 },
    { header: "Contacto",      key: "contacto",       width: 120 },
    { header: "Estado",        key: "estadoActual",   width: 70 },
    { header: "Entrevistas",   key: "entrevistas",    width: 170 },
    { header: "Resultado",     key: "resultadoFinal", width: 70 },
  ];

  const rows: Row[] = items.map(app => ({
    fechaEnvio: fmtDate(app.fechaEnvio),
    empresaRol: `${app.empresa}\n${app.rolPosicion}`,
    ubicacion: app.paisCiudad,
    fuente: app.fuente,
    contacto: [app.contacto, app.emailContacto, app.telefono].filter(Boolean).join("\n"),
    estadoActual: app.estadoActual,
    entrevistas: (app.entrevistas ?? [])
      .slice()
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
      .map(iv => `${fmtDate(iv.fecha)} · ${iv.etapa} · ${iv.resultado || "Pendiente"}`)
      .join("\n"),
    resultadoFinal: app.resultadoFinal || "-",
  }));

  
  const drawHeaderAndKPIs = (pageNumber: number) => {
   
    doc.setFillColor(...PRIMARY);
    doc.rect(0, 0, pageWidth, 72, "F");

    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Tracker de Postulaciones", MARGIN.left, 44);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(new Date().toLocaleString("es-ES"), pageWidth - MARGIN.right, 44, { align: "right" });

    if (pageNumber === 1) {
     
      const gap = 14;
      const cardW = (pageWidth - MARGIN.left - MARGIN.right - gap * (cards.length - 1)) / cards.length;
      const y = 72 + 16;

      cards.forEach((c, i) => {
        const x = MARGIN.left + i * (cardW + gap);
        doc.setDrawColor(...BORDER);
        doc.setFillColor(...ROW_ALT);
        doc.roundedRect(x, y, cardW, 54, 6, 6, "FD");

        doc.setTextColor(100);
        doc.setFontSize(10);
        doc.text(c.title, x + 12, y + 18);

        doc.setTextColor(30);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text(c.value, x + 12, y + 40);

        doc.setFont("helvetica", "normal");
      });
    }
  };

  const drawFooter = (pageNumber: number) => {
    const footer = `Página ${pageNumber}`;
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(footer, pageWidth - MARGIN.right, pageHeight - 16, { align: "right" });
  };

  
  autoTable(doc, {
    startY: MARGIN.top,
    margin: { top: MARGIN.top, right: MARGIN.right, bottom: MARGIN.bottom, left: MARGIN.left },
    head: [columns.map(c => c.header)],
    body: rows.map(r => columns.map(c => r[c.key])),
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 4,
      lineColor: BORDER as unknown as [number, number, number],
      lineWidth: 0.5,
      valign: "middle",
    },
    headStyles: { fillColor: PRIMARY as unknown as [number, number, number], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: ROW_ALT as unknown as [number, number, number] },
    columnStyles: Object.fromEntries(columns.map((c, i) => [i, { cellWidth: c.width }])),
    didDrawPage: (data: HookData) => {
      drawHeaderAndKPIs(data.pageNumber);
      drawFooter(data.pageNumber);
    },
  });

  const safeName = filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf`;
  doc.save(safeName);
}
