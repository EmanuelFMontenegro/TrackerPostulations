export * from "../domain/job";

export interface JobApplication {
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
  resultadoFinal: "Pendiente" | "Aprobado" | "Rechazado" | "";
  linkOferta: string;
  notas: string;
}

export type InterviewStep = {
  id: string;
  etapa: "RRHH" | "Técnica" | "Manager" | "Final" | "Otra";
  fecha: string; 
  tipo: "Virtual" | "Presencial" | "Mixto" | "Home-Office"; 
  resultado: "Pendiente" | "Aprobado" | "Desaprobado" | "Rechazado" | "";
  notas?: string;
};

export interface Catalogs {
  estados: string[];
  resultadosFinal: string[];     
  fuentes: string[]; 
  etapasEntrevista?: string[];   
  tiposEntrevista?: string[];    
  resultadosEntrevista?: string[]; 
}