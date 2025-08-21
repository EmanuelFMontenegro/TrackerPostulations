import { useMemo, useState, useCallback } from "react";
import { Plus, BarChart3, Table, Settings, Download } from "lucide-react";
import { Toaster, toast } from "sonner";

import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { JobApplicationsTable } from "./components/JobApplicationsTable";
import { NewApplicationForm } from "./components/NewApplicationForm";
import { CatalogsManager } from "./components/CatalogsManager";
import { ConfirmDialog } from "./components/ConfirmDialog";

import type { Catalogs, JobApplication } from "./types/jobApplication";
import { defaultCatalogs } from "./data/initialData";
import { useApplications } from "./features/applications/useApplications";
import { downloadApplicationsPDF } from "./shared/exportPdf";

function App() {
  const { items, create, update, remove, clear, isPending } = useApplications();

  const [currentView, setCurrentView] = useState<
    "dashboard" | "table" | "form" | "catalogs"
  >("dashboard");
  const [showNewForm, setShowNewForm] = useState(false);
  const [catalogs, setCatalogs] = useState<Catalogs>(defaultCatalogs);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleAddApplication = useCallback(
    async (newApplication: Omit<JobApplication, "id">) => {
      await toast.promise(create(newApplication), {
        loading: "Creando postulación…",
        success: "Postulación creada",
        error: "No se pudo crear la postulación",
      });
      setShowNewForm(false);
      setCurrentView("table");
    },
    [create]
  );

  const handleUpdate = useCallback(
    async (app: JobApplication) => {
      await toast.promise(update(app), {
        loading: "Guardando cambios…",
        success: "Cambios guardados",
        error: "No se pudo guardar",
      });
    },
    [update]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await toast.promise(remove(id), {
        loading: "Eliminando…",
        success: "Postulación eliminada",
        error: "No se pudo eliminar",
      });
    },
    [remove]
  );

  const handleExportBackup = useCallback(() => {
    downloadApplicationsPDF(
  `postulaciones_backup_${new Date().toISOString().slice(0, 10)}.pdf`,
  items
);
  }, [items]);

  const askClearAll = useCallback(() => {
    setConfirmOpen(true);
  }, []);

const confirmClearAll = useCallback(async () => {
  setConfirmOpen(false);

  if (items.length > 0) {
    try {
      downloadApplicationsPDF(
        `postulaciones_backup_${new Date().toISOString().slice(0, 10)}.pdf`,
        items
      );
      toast.info("Respaldo PDF descargado.");
    } catch {
      toast.error("No se pudo generar el PDF de respaldo. Operación cancelada.");
      return;
    }
  } else {
    toast.message("No hay postulaciones para respaldar.");
  }

  await toast.promise(clear(), {
    loading: "Borrando todas las postulaciones…",
    success: "Se borraron todas las postulaciones.",
    error: "No se pudo borrar.",
  });
}, [items, clear]); 


  const view = useMemo(() => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard applications={items} catalogs={catalogs} />;
      case "table":
        return (
          <JobApplicationsTable
            applications={items}
            catalogs={catalogs}
            onUpdate={(a) => void handleUpdate(a)}
            onDelete={(id) => void handleDelete(id)}
          />
        );
      case "catalogs":
        return <CatalogsManager catalogs={catalogs} onUpdate={setCatalogs} />;
      default:
        return <Dashboard applications={items} catalogs={catalogs} />;
    }
  }, [currentView, items, catalogs, handleUpdate, handleDelete]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors closeButton />

      <Header />

      <nav className="bg-white shadow-sm border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between py-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCurrentView("dashboard")}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "dashboard"
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setCurrentView("table")}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "table"
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
              >
                <Table className="h-4 w-4" />
                <span>Postulaciones</span>
              </button>

              <button
                onClick={() => setCurrentView("catalogs")}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "catalogs"
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
              >
                <Settings className="h-4 w-4" />
                <span>Catálogos</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex overflow-hidden rounded-md border bg-white shadow-sm">
                <button
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium hover:bg-gray-50"
                  aria-label="Exportar respaldo JSON"
                  title="Exportar respaldo JSON"
                >
                  <Download className="h-4 w-4" />
                  <span>Exportar</span>
                </button>
                <div aria-hidden className="w-px bg-gray-200 self-stretch" />
                <button
                  onClick={askClearAll}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium hover:bg-gray-50"
                  aria-label="Resetear base local"
                >
                  Reset DB
                </button>
              </div>

              <button
                onClick={() => setShowNewForm(true)}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                <span>Nueva Postulación</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {view}
        {isPending && (
          <p className="text-sm text-gray-500 mt-4">Sincronizando…</p>
        )}
      </main>

      {showNewForm && (
        <NewApplicationForm
          catalogs={catalogs}
          onSubmit={handleAddApplication}
          onCancel={() => setShowNewForm(false)}
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="¿Borrar todas tus postulaciones?"
        description="Se descargará un respaldo JSON automáticamente antes de borrar. Esta acción no se puede deshacer."
        confirmLabel="Sí, borrar todo"
        cancelLabel="Cancelar"
        variant="danger"
        onConfirm={confirmClearAll}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export default App;
