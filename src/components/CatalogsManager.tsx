import React, { useState } from "react";
import { Catalogs } from "../types/jobApplication";
import { Plus, Trash2, Edit2, Check, X, Settings } from "lucide-react";

interface CatalogsManagerProps {
  catalogs: Catalogs;
  onUpdate: (catalogs: Catalogs) => void;
}

// Todas las llaves que soportamos en Catalogs
const ALL_KEYS = [
  "estados",
  "resultadosFinal",
  "fuentes",
  "etapasEntrevista",
  "tiposEntrevista",
  "resultadosEntrevista",
] as const;

type CatalogKey = typeof ALL_KEYS[number];

// Títulos por catálogo (coinciden 1:1 con las keys reales)
const TITLES: Record<CatalogKey, string> = {
  estados: "Estados de Postulación",
  resultadosFinal: "Resultados Final",
  fuentes: "Fuentes de Postulación",
  etapasEntrevista: "Etapas de Entrevista",
  tiposEntrevista: "Tipos de Entrevista",
  resultadosEntrevista: "Resultados de Entrevista",
};

// Tipo del item de cada lista (string unions cuando aplica)
type ItemOf<K extends CatalogKey> =
  Catalogs[K] extends (infer U)[] | undefined ? U : never;

// Helpers puros (sin any)
function getList<K extends CatalogKey>(c: Catalogs, k: K): ItemOf<K>[] {
  const v = c[k];
  return Array.isArray(v) ? [...(v as ItemOf<K>[])] : [];
}

function withList<K extends CatalogKey>(
  c: Catalogs,
  k: K,
  list: ItemOf<K>[]
): Catalogs {
  // construimos un nuevo objeto con la lista reemplazada
  return { ...c, [k]: list } as Catalogs;
}

export const CatalogsManager: React.FC<CatalogsManagerProps> = ({
  catalogs,
  onUpdate,
}) => {
  const [editingItem, setEditingItem] =
    useState<{ type: CatalogKey; index: number } | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [newItemType, setNewItemType] = useState<CatalogKey | null>(null);
  const [newItemValue, setNewItemValue] = useState("");

  const handleEdit = (type: CatalogKey, index: number, value: string) => {
    setEditingItem({ type, index });
    setEditingValue(value);
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    const value = editingValue.trim();
    if (!value) return;

    const { type, index } = editingItem;
    const list = getList(catalogs, type);
    // casteo seguro al tipo del item (union de strings) — sin any
    list[index] = value as ItemOf<typeof type>;
    onUpdate(withList(catalogs, type, list));
    setEditingItem(null);
    setEditingValue("");
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditingValue("");
  };

  const handleDelete = (type: CatalogKey, index: number) => {
    if (!window.confirm("¿Estás seguro de eliminar este elemento?")) return;
    const list = getList(catalogs, type);
    list.splice(index, 1);
    onUpdate(withList(catalogs, type, list));
  };

  const handleAddNew = (type: CatalogKey) => {
    setNewItemType(type);
    setNewItemValue("");
  };

  const handleSaveNew = () => {
    if (!newItemType) return;
    const value = newItemValue.trim();
    if (!value) return;

    const list = getList(catalogs, newItemType);
    list.push(value as ItemOf<typeof newItemType>);
    onUpdate(withList(catalogs, newItemType, list));
    setNewItemType(null);
    setNewItemValue("");
  };

  const handleCancelNew = () => {
    setNewItemType(null);
    setNewItemValue("");
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-blue-50 p-3 rounded-full">
            <Settings className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Gestión de Catálogos
            </h2>
            <p className="text-gray-600">
              Configura las listas desplegables de la aplicación
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ALL_KEYS.map((catalogType) => {
            const items = getList(catalogs, catalogType);
            return (
              <div key={catalogType} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">
                    {TITLES[catalogType]}
                  </h3>
                  <button
                    onClick={() => handleAddNew(catalogType)}
                    className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700 transition-colors flex items-center space-x-1"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Agregar</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-white p-3 rounded-md border"
                    >
                      {editingItem?.type === catalogType &&
                      editingItem.index === index ? (
                        <div className="flex items-center space-x-2 flex-1">
                          <input
                            type="text"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                            autoFocus
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="text-green-600 hover:text-green-800"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="flex-1 text-gray-900">{item}</span>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() =>
                                handleEdit(catalogType, index, item)
                              }
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(catalogType, index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}

                  {newItemType === catalogType && (
                    <div className="flex items-center space-x-2 bg-blue-50 p-3 rounded-md border-2 border-blue-200">
                      <input
                        type="text"
                        value={newItemValue}
                        onChange={(e) => setNewItemValue(e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                        placeholder="Nuevo elemento..."
                        autoFocus
                      />
                      <button
                        onClick={handleSaveNew}
                        className="text-green-600 hover:text-green-800"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={handleCancelNew}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">💡 Consejos de Uso</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Los cambios se guardan automáticamente</li>
          <li>• Los nuevos elementos estarán disponibles inmediatamente</li>
          <li>• Eliminar un elemento no afecta lo ya cargado</li>
          <li>• Mantené nombres consistentes para mejor organización</li>
        </ul>
      </div>
    </div>
  );
};
