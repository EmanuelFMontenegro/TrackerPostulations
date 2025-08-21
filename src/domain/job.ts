
export type InterviewStep = {
  id: string;
  etapa: "RRHH" | "Técnica" | "Manager" | "Final" | "Otra";
  fecha: string; 
  tipo: "Virtual" | "Presencial" | "Mixto" | "Home-Office";
  resultado: "" | "Pendiente" | "Aprobado" | "Desaprobado" | "Rechazado";
  notas?: string;
};

export type JobApplication = {
  id: string;
  fechaEnvio: string;
  empresa: string;
  rolPosicion: string;
  paisCiudad: string;
  fuente: string;
  contacto: string;
  emailContacto: string;
  telefono: string;
  estadoActual: string;
  entrevistas: InterviewStep[];
  resultadoFinal: "" | "Pendiente" | "Aprobado" | "Rechazado";
  linkOferta: string;
  notas: string;
};

export type Catalogs = {
  estados: string[];
  resultadosFinal: Array<"Pendiente" | "Aprobado" | "Rechazado">;
  fuentes: string[];
  etapasEntrevista?: Array<InterviewStep["etapa"]>;
  tiposEntrevista?: Array<InterviewStep["tipo"]>;
  resultadosEntrevista?: Array<Exclude<InterviewStep["resultado"], "">>;
};


export const ETAPAS_ENTREVISTA: InterviewStep["etapa"][] =
  ["RRHH","Técnica","Manager","Final","Otra"];

export const TIPOS_ENTREVISTA: InterviewStep["tipo"][] =
  ["Virtual","Presencial","Mixto","Home-Office"];

export const RESULTADOS_IV: Exclude<InterviewStep["resultado"], "">[] =
  ["Pendiente","Aprobado","Desaprobado","Rechazado"];

export const RESULTADOS_FIN: JobApplication["resultadoFinal"][] =
  ["Pendiente","Aprobado","Rechazado"];
