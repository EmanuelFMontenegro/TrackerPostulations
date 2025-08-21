import React from 'react';
import { Briefcase, TrendingUp } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Tracker de Postulaciones</h1>
              <p className="text-gray-300 text-sm">Sistema de Seguimiento de Postulaciones</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-300">
            <TrendingUp className="h-4 w-4" />
            <span>Gestiona tu carrera profesional</span>
          </div>
        </div>
      </div>
    </header>
  );
};