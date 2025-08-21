import type { Catalogs, JobApplication } from "../types/jobApplication";

export const defaultCatalogs: Catalogs = {
  estados: ["Iniciado","Enviado","Avanzado","Oferta","Aceptado","Rechazado"],
  resultadosFinal: ["Pendiente","Aprobado","Rechazado"],
  fuentes: ["LinkedIn","Referido","Indeed","Web","Otros"],
  etapasEntrevista: ["RRHH","Técnica","Manager","Final","Otra"],
  tiposEntrevista: ["Virtual","Presencial","Mixto"],
  resultadosEntrevista: ["Pendiente","Aprobado","Desaprobado","Rechazado"],
};

export const sampleApplications: JobApplication[] = [
  {
    id: "demo1",
    fechaEnvio: "2025-08-01",
    empresa: "Seguros Nova",
    rolPosicion: "Frontend Angular",
    paisCiudad: "Córdoba, AR",
    fuente: "LinkedIn",
    contacto: "María López",
    emailContacto: "maria@nova.com",
    telefono: "+54 351 555-0000",
    estadoActual: "Avanzado",
    entrevistas: [
      { id: "i1", etapa: "RRHH", fecha: "2025-08-03", tipo: "Virtual", resultado: "Aprobado" },
      { id: "i2", etapa: "Técnica", fecha: "2025-08-07", tipo: "Virtual", resultado: "Pendiente" },
    ],
    resultadoFinal: "Pendiente",
    linkOferta: "https://example.com/oferta",
    notas: "Stack Angular/Ionic.",
  },
];
