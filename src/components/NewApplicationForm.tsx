import React, { useState } from "react";
import type {
  Catalogs,
  JobApplication,
  InterviewStep,
} from "../types/jobApplication";
import {
  X,
  Save,
  Calendar,
  Link as LinkIcon,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Building,
  Plus,
  Trash2,
} from "lucide-react";

interface Props {
  catalogs: Catalogs;
  onSubmit: (application: Omit<JobApplication, "id">) => void;
  onCancel: () => void;
}

const FALLBACK_ETAPAS = ["RRHH", "Técnica", "Manager", "Final", "Otra"] as const;
const FALLBACK_TIPOS = ["Virtual", "Presencial", "Mixto", "Home-Office"] as const;
const FALLBACK_RESIV = ["Pendiente", "Aprobado", "Desaprobado", "Rechazado"] as const;
const FALLBACK_RESFIN = ["Pendiente", "Aprobado", "Rechazado"] as const;


const isIn = <T extends readonly string[]>(
  arr: T,
  v: string
): v is T[number] => (arr as readonly string[]).includes(v);


function normalizeOptions<T extends readonly string[]>(
  input: readonly string[] | undefined,
  allowed: T
): ReadonlyArray<T[number]> {
  if (!input || input.length === 0) return allowed;
  return input.filter((v): v is T[number] => isIn(allowed, v));
}

export const NewApplicationForm: React.FC<Props> = ({
  catalogs,
  onSubmit,
  onCancel,
}) => {
  
  const ETAPAS = normalizeOptions(catalogs.etapasEntrevista, FALLBACK_ETAPAS);
  const TIPOS = normalizeOptions(catalogs.tiposEntrevista, FALLBACK_TIPOS);
  const RES_IV = normalizeOptions(catalogs.resultadosEntrevista, FALLBACK_RESIV);
  const RES_FIN = normalizeOptions(catalogs.resultadosFinal, FALLBACK_RESFIN);

  const [form, setForm] = useState<Omit<JobApplication, "id">>({
    fechaEnvio: new Date().toISOString().split("T")[0],
    empresa: "",
    rolPosicion: "",
    paisCiudad: "",
    fuente: catalogs.fuentes[0] ?? "LinkedIn",
    contacto: "",
    emailContacto: "",
    telefono: "",
    estadoActual: "Iniciado",
    entrevistas: [],
    resultadoFinal: RES_FIN[0] ?? "Pendiente",
    linkOferta: "",
    notas: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const setF = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

const addInterview = () => {
  const iv: InterviewStep = {
    id: Math.random().toString(36).slice(2, 8),
    etapa: (catalogs.etapasEntrevista?.[0] as InterviewStep["etapa"]) ?? "RRHH",
    fecha: "",
    tipo: (catalogs.tiposEntrevista?.[0] as InterviewStep["tipo"]) ?? "Virtual",
    resultado: (catalogs.resultadosEntrevista?.[0] as InterviewStep["resultado"]) ?? "Pendiente",
    notas: "",
  };
  
  setForm(prev => {
    const entrevistas = [...prev.entrevistas, iv];
    const debePromover =
      prev.estadoActual === "Iniciado" || prev.estadoActual === "Enviado";
    return {
      ...prev,
      entrevistas,
      estadoActual: debePromover ? "Avanzado" : prev.estadoActual,
    };
  });
};



  const updateInterview = (id: string, patch: Partial<InterviewStep>) =>
    setF(
      "entrevistas",
      form.entrevistas.map((iv) => (iv.id === id ? { ...iv, ...patch } : iv))
    );

  const removeInterview = (id: string) =>
    setF(
      "entrevistas",
      form.entrevistas.filter((iv) => iv.id !== id)
    );

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.empresa.trim()) e.empresa = "La empresa es requerida";
    if (!form.rolPosicion.trim())
      e.rolPosicion = "El rol/posición es requerido";
    if (!form.paisCiudad.trim()) e.paisCiudad = "La ubicación es requerida";
    if (form.emailContacto && !/\S+@\S+\.\S+/.test(form.emailContacto))
      e.emailContacto = "Email inválido";
    if (form.linkOferta && !/^https?:\/\//.test(form.linkOferta))
      e.linkOferta = "Debe empezar con http(s)://";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

 const submit = (ev: React.FormEvent) => {
  ev.preventDefault();
  if (!validate()) return;

  const debePromover =
    (form.estadoActual === "Iniciado" || form.estadoActual === "Enviado") &&
    form.entrevistas.length > 0;

  const payload: Omit<JobApplication, "id"> = {
    ...form,
    estadoActual: debePromover ? "Avanzado" : form.estadoActual,
  };

  onSubmit(payload);
};


  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            Nueva Postulación
          </h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Fecha de Envío *</span>
              </label>
              <input
                type="date"
                value={form.fechaEnvio}
                onChange={(e) => setF("fechaEnvio", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <Building className="h-4 w-4" />
                <span>Empresa *</span>
              </label>
              <input
                value={form.empresa}
                onChange={(e) => setF("empresa", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.empresa ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.empresa && (
                <p className="text-sm text-red-600 mt-1">{errors.empresa}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <Briefcase className="h-4 w-4" />
                <span>Rol/Posición *</span>
              </label>
              <input
                value={form.rolPosicion}
                onChange={(e) => setF("rolPosicion", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.rolPosicion ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.rolPosicion && (
                <p className="text-sm text-red-600 mt-1">{errors.rolPosicion}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>País/Ciudad *</span>
              </label>
              <input
                value={form.paisCiudad}
                onChange={(e) => setF("paisCiudad", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.paisCiudad ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.paisCiudad && (
                <p className="text-sm text-red-600 mt-1">{errors.paisCiudad}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Fuente</label>
              <select
                value={form.fuente}
                onChange={(e) => setF("fuente", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {(catalogs.fuentes ?? ["LinkedIn"]).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>Contacto</span>
              </label>
              <input
                value={form.contacto}
                onChange={(e) => setF("contacto", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </label>
              <input
                type="email"
                value={form.emailContacto}
                onChange={(e) => setF("emailContacto", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.emailContacto ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.emailContacto && (
                <p className="text-sm text-red-600 mt-1">{errors.emailContacto}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <Phone className="h-4 w-4" />
                <span>Teléfono</span>
              </label>
              <input
                value={form.telefono}
                onChange={(e) => setF("telefono", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Estado Actual</label>
              <select
                value={form.estadoActual}
                onChange={(e) => setF("estadoActual", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {(catalogs.estados ?? ["Iniciado"]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

         
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Entrevistas</h3>
              <button
                type="button"
                onClick={addInterview}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" /> Agregar
              </button>
            </div>

            {form.entrevistas.length === 0 && (
              <p className="text-sm text-gray-500">No hay entrevistas aún.</p>
            )}

            {form.entrevistas.map((iv) => (
              <div
                key={iv.id}
                className="grid md:grid-cols-6 gap-3 bg-gray-50 p-3 rounded-md border"
              >
                <input
                  type="date"
                  value={iv.fecha}
                  onChange={(e) => updateInterview(iv.id, { fecha: e.target.value })}
                  className="px-3 py-2 border rounded-md"
                />

                
                <select
                  value={iv.etapa}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isIn(ETAPAS as readonly string[], v)) {
                      updateInterview(iv.id, { etapa: v as typeof ETAPAS[number] });
                    }
                  }}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  {ETAPAS.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

                
                <select
                  value={iv.tipo}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isIn(TIPOS as readonly string[], v)) {
                      updateInterview(iv.id, { tipo: v as typeof TIPOS[number] });
                    }
                  }}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  {TIPOS.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

               
                <select
                  value={iv.resultado}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isIn(RES_IV as readonly string[], v)) {
                      updateInterview(iv.id, { resultado: v as typeof RES_IV[number] });
                    }
                  }}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  {RES_IV.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

                <input
                  placeholder="Notas"
                  value={iv.notas ?? ""}
                  onChange={(e) => updateInterview(iv.id, { notas: e.target.value })}
                  className="px-3 py-2 border rounded-md md:col-span-1"
                />
                <button
                  type="button"
                  onClick={() => removeInterview(iv.id)}
                  className="inline-flex items-center justify-center px-3 py-2 border rounded-md hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-1">
                <LinkIcon className="h-4 w-4" />
                <span>Link a la oferta</span>
              </label>
              <input
                value={form.linkOferta}
                onChange={(e) => setF("linkOferta", e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.linkOferta ? "border-red-300" : "border-gray-300"
                }`}
              />
              {errors.linkOferta && (
                <p className="text-sm text-red-600 mt-1">{errors.linkOferta}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Resultado Final</label>
              <select
                value={form.resultadoFinal}
                onChange={(e) => {
                  const v = e.target.value;
                  if (isIn(RES_FIN as readonly string[], v)) {
                    setF("resultadoFinal", v as typeof RES_FIN[number]);
                  }
                }}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {RES_FIN.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Notas</label>
            <textarea
              value={form.notas}
              onChange={(e) => setF("notas", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
            >
              <Save className="h-4 w-4" /> Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
