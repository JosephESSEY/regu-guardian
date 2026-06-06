import React from 'react';
import { Wrench } from '@phosphor-icons/react';

interface ComingSoonProps {
  title: string;
}

export const ComingSoon: React.FC<ComingSoonProps> = ({ title }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="max-w-md text-center space-y-6">
        <div className="mx-auto w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center border border-slate-200">
          <Wrench weight="duotone" className="w-8 h-8 text-slate-900" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">{title}</h2>
        <p className="text-slate-500 leading-relaxed font-medium">
          This module is currently under development. It requires new endpoints on the backend API before it can be fully activated.
        </p>
      </div>
    </div>
  );
};
