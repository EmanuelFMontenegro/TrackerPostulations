
import React from "react";
import type { JobApplication, Catalogs } from "../types/jobApplication";
import {
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  TrendingUp,
  FileText,
  Award,
} from "lucide-react";

interface DashboardProps {
  applications: JobApplication[];
  catalogs: Catalogs;
}

export const Dashboard: React.FC<DashboardProps> = ({ applications, catalogs }) => {
  
  const totalApplications = applications.length;

  const inProgress = applications.filter(
    (app) => !["Rechazado", "Aceptado"].includes(app.estadoActual)
  ).length;

  
  const scheduledInterviews = applications.filter((app) =>
    app.entrevistas?.some((iv) => (iv.fecha ?? "").trim() !== "")
  ).length;

  const offers = applications.filter((app) => app.estadoActual === "Oferta").length;
  const rejected = applications.filter((app) => app.estadoActual === "Rechazado").length;
  const accepted = applications.filter((app) => app.estadoActual === "Aceptado").length;

  
  const statusCounts = catalogs.estados.map((status) => ({
    status,
    count: applications.filter((app) => app.estadoActual === status).length,
  }));
  const maxCount = Math.max(0, ...statusCounts.map((s) => s.count));

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Rechazado":
        return "bg-red-100 text-red-800";
      case "Aceptado":
        return "bg-green-100 text-green-800";
      case "Avanzado":
        return "bg-emerald-100 text-emerald-800";
      case "Oferta":
        return "bg-yellow-100 text-yellow-800";
      case "Iniciado":
      case "Enviado":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Postulaciones</p>
              <p className="text-3xl font-bold text-gray-900">{totalApplications}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-full">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">En Proceso</p>
              <p className="text-3xl font-bold text-blue-600">{inProgress}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-full">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Entrevistas</p>
              <p className="text-3xl font-bold text-purple-600">{scheduledInterviews}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-full">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ofertas</p>
              <p className="text-3xl font-bold text-yellow-600">{offers}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-full">
              <Award className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aceptadas</p>
              <p className="text-2xl font-bold text-green-600">{accepted}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Rechazadas</p>
              <p className="text-2xl font-bold text-red-600">{rejected}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-full">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

     
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center space-x-2 mb-6">
          <TrendingUp className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Postulaciones por Estado</h3>
        </div>

        <div className="space-y-4">
          {statusCounts.map(({ status, count }) => (
            <div key={status} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span
                  className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                    status
                  )}`}
                >
                  {status}
                </span>
              </div>
              <div className="flex items-center space-x-3 flex-1 ml-4">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: maxCount > 0 ? `${(count / maxCount) * 100}%` : "0%" }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-8 text-right">
                  {count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Postulaciones Recientes</h3>
        <div className="space-y-3">
          {[...applications] 
            .sort((a, b) => new Date(b.fechaEnvio).getTime() - new Date(a.fechaEnvio).getTime())
            .slice(0, 5)
            .map((app) => (
              <div key={app.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{app.empresa}</p>
                  <p className="text-sm text-gray-600">{app.rolPosicion}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                      app.estadoActual
                    )}`}
                  >
                    {app.estadoActual}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{app.fechaEnvio}</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
