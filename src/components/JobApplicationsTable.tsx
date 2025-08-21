
import React, { useMemo, useState } from "react";
import {
  Edit2,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";

import type { JobApplication, Catalogs, InterviewStep } from "../types/jobApplication";


const getStatusColor = (status: string) => {
  switch (status) {
    case "Rechazado":
      return "bg-red-100 text-red-800 border-red-200";
    case "Aceptado":
      return "bg-green-100 text-green-800 border-green-200";
    case "Avanzado":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Oferta":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Iniciado":
    case "Enviado":
      return "bg-blue-100 text-blue-800 border-blue-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const interviewBadgeColor = (resultado: string) => {
  switch (resultado) {
    case "Aprobado":
      return "bg-green-100 text-green-800 border-green-200";
    case "Desaprobado":
      return "bg-red-100 text-red-800 border-red-200";
    case "Pendiente":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Rechazado":
      return "bg-gray-100 text-gray-800 border-gray-200";
    default:
      return "bg-blue-100 text-blue-800 border-blue-200";
  }
};

const byDateAsc = (a: string, b: string) =>
  new Date(a).getTime() - new Date(b).getTime();

const isValidDate = (d: Date) => !isNaN(d.getTime());
const fmtDate = (iso: string, locale = "es-ES") => {
  if (!iso) return "-";
  const d = new Date(iso);
  return isValidDate(d) ? d.toLocaleDateString(locale) : "-";
};


const csvQuote = (val: string) => `"${(val ?? "").replace(/"/g, '""')}"`;



interface JobApplicationsTableProps {
  applications: JobApplication[];
  catalogs: Catalogs;
  onUpdate: (application: JobApplication) => void;
  onDelete: (id: string) => void;
}



export const JobApplicationsTable: React.FC<JobApplicationsTableProps> = ({
  applications,
  catalogs,
  onUpdate,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<JobApplication | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

 
  const filteredApplications = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return applications.filter((app) => {
      const matchesSearch =
        app.empresa.toLowerCase().includes(term) ||
        app.rolPosicion.toLowerCase().includes(term) ||
        app.paisCiudad.toLowerCase().includes(term) ||
        app.contacto.toLowerCase().includes(term);

      const matchesFilter = filterStatus === "" || app.estadoActual === filterStatus;

      return matchesSearch && matchesFilter;
    });
  }, [applications, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedApplications = filteredApplications.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  
  const handleEdit = (app: JobApplication) => {
    setEditingId(app.id);
    setEditingData({ ...app });
  };

  const handleSave = () => {
    if (editingData) {
      onUpdate(editingData);
      setEditingId(null);
      setEditingData(null);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditingData(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta postulación?")) {
      onDelete(id);
    }
  };

  
  const exportToCSV = () => {
    const headers = [
      "Fecha Envío",
      "Empresa",
      "Rol/Posición",
      "País/Ciudad",
      "Fuente",
      "Contacto",
      "Email Contacto",
      "Teléfono",
      "Estado Actual",
      "Resultado Final",
      "Link Oferta",
      "Notas",
      "Ent1 Fecha",
      "Ent1 Etapa",
      "Ent1 Resultado",
      "Ent2 Fecha",
      "Ent2 Etapa",
      "Ent2 Resultado",
      "Ent3 Fecha",
      "Ent3 Etapa",
      "Ent3 Resultado",
      "Ent4 Fecha",
      "Ent4 Etapa",
      "Ent4 Resultado",
    ];

    const rows = filteredApplications.map((app) => {
      const ivs = (app.entrevistas ?? [])
        .slice()
        .sort((a, b) => byDateAsc(a.fecha, b.fecha));

      const cells = [
        app.fechaEnvio,
        csvQuote(app.empresa),
        csvQuote(app.rolPosicion),
        csvQuote(app.paisCiudad),
        app.fuente,
        csvQuote(app.contacto),
        app.emailContacto,
        app.telefono,
        app.estadoActual,
        app.resultadoFinal || "",
        app.linkOferta || "",
        csvQuote(app.notas || ""),
      ];

      for (let i = 0; i < 4; i++) {
        if (ivs[i]) {
          cells.push(ivs[i].fecha || "", ivs[i].etapa || "", ivs[i].resultado || "");
        } else {
          cells.push("", "", "");
        }
      }

      return cells.join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `postulaciones_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por empresa, rol, ciudad o contacto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-80"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="">Todos los estados</option>
                {catalogs.estados.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={exportToCSV}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Fecha Envío
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Empresa / Rol
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Ubicación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Fuente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Entrevistas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Resultado Final
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedApplications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50">
                  {editingId === app.id ? (
                   
                    <>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="date"
                          value={editingData?.fechaEnvio || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, fechaEnvio: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editingData?.empresa || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, empresa: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 mb-2"
                          placeholder="Empresa"
                        />
                        <input
                          type="text"
                          value={editingData?.rolPosicion || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, rolPosicion: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                          placeholder="Rol/Posición"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editingData?.paisCiudad || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, paisCiudad: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                          placeholder="País/Ciudad"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={editingData?.fuente || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, fuente: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          {catalogs.fuentes.map((fuente) => (
                            <option key={fuente} value={fuente}>
                              {fuente}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editingData?.contacto || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, contacto: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 mb-2"
                          placeholder="Contacto"
                        />
                        <input
                          type="email"
                          value={editingData?.emailContacto || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, emailContacto: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                          placeholder="email@empresa.com"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={editingData?.estadoActual || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev ? { ...prev, estadoActual: e.target.value } : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          {catalogs.estados.map((estado) => (
                            <option key={estado} value={estado}>
                              {estado}
                            </option>
                          ))}
                        </select>
                      </td>
                      
                      <td className="px-6 py-4 text-sm text-gray-500">—</td>
                      <td className="px-6 py-4">
                        <select
                          value={editingData?.resultadoFinal || ""}
                          onChange={(e) =>
                            setEditingData((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    resultadoFinal:
                                      (e.target.value as JobApplication["resultadoFinal"]) || "",
                                  }
                                : null
                            )
                          }
                          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">-</option>
                          {catalogs.resultadosFinal.map((resultado) => (
                            <option key={resultado} value={resultado}>
                              {resultado}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={handleSave}
                            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={handleCancel}
                            className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700"
                          >
                            Cancelar
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {fmtDate(app.fechaEnvio)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {app.empresa}
                        </div>
                        <div className="text-sm text-gray-500">{app.rolPosicion}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {app.paisCiudad}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{app.fuente}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{app.contacto}</div>
                        {app.emailContacto && (
                          <div className="text-sm text-gray-500">{app.emailContacto}</div>
                        )}
                        {app.telefono && (
                          <div className="text-sm text-gray-500">{app.telefono}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(
                            app.estadoActual
                          )}`}
                        >
                          {app.estadoActual}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {app.entrevistas && app.entrevistas.length ? (
                          <div className="flex flex-col space-y-1">
                            {app.entrevistas
                              .slice()
                              .sort((a, b) => byDateAsc(a.fecha, b.fecha))
                              .map((iv: InterviewStep) => (
                                <span
                                  key={iv.id}
                                  className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${interviewBadgeColor(
                                    iv.resultado
                                  )}`}
                                  title={`Tipo: ${iv.tipo}${
                                    iv.notas ? ` | Notas: ${iv.notas}` : ""
                                  }`}
                                >
                                  <Calendar className="h-3 w-3 mr-1 opacity-70" />
                                  {fmtDate(iv.fecha)} · {iv.etapa} ·{" "}
                                  {iv.resultado || "Pendiente"}
                                </span>
                              ))}
                          </div>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs text-gray-600">
                          <div>Final: {app.resultadoFinal || "-"}</div>
                          {app.linkOferta && (
                            <div className="mt-1">
                              <a
                                href={app.linkOferta}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-blue-600 hover:text-blue-800"
                              >
                                Ver oferta <ExternalLink className="h-3.5 w-3.5 ml-1" />
                              </a>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(app)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Editar"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(app.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <p className="text-sm text-gray-700">
                  Mostrando {startIndex + 1} a{" "}
                  {Math.min(startIndex + itemsPerPage, filteredApplications.length)} de{" "}
                  {filteredApplications.length} resultados
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-md border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm text-gray-600">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-md border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {filteredApplications.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
          <div className="text-gray-400 text-lg mb-2">No se encontraron postulaciones</div>         
        </div>
      )}
    </div>
  );
};
