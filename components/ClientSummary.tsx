import React from 'react';
import { ProjectInputs, CalculatedCost, CivilComplexity, CcrSharing, Compliance, Environment } from '../types';
import { formatCurrency } from '../services/calculationService';
import { X, Printer, Shield } from 'lucide-react';

interface ClientSummaryProps {
  project: ProjectInputs;
  costs: CalculatedCost;
  onClose: () => void;
}

const CorevantisLogoSummary: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="45" stroke="#1A2B3C" strokeWidth="3"/>
    <circle cx="50" cy="50" r="20" stroke="#1A2B3C" strokeWidth="3"/>
    <line x1="50" y1="5" x2="50" y2="30" stroke="#1A2B3C" strokeWidth="3"/>
    <line x1="50" y1="70" x2="50" y2="95" stroke="#1A2B3C" strokeWidth="3"/>
    <line x1="5" y1="50" x2="30" y2="50" stroke="#1A2B3C" strokeWidth="3"/>
    <line x1="70" y1="50" x2="95" y2="50" stroke="#1A2B3C" strokeWidth="3"/>
  </svg>
);

export const ClientSummary: React.FC<ClientSummaryProps> = ({ project, costs, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex justify-center overflow-y-auto py-10 animate-fade-in">
      <div className="bg-white w-full max-w-5xl shadow-2xl min-h-[1000px] flex flex-col relative print:w-full print:max-w-none print:shadow-none print:fixed print:inset-0 print:h-auto rounded-2xl my-4 overflow-hidden">
        
        <div className="absolute top-6 right-6 flex gap-3 no-print z-10">
           <button onClick={() => window.print()} className="bg-gradient-to-r from-strategic-blue to-strategic-dark text-white px-5 py-3 rounded-xl hover:shadow-glow flex items-center gap-2 shadow-lg font-semibold transition-all hover:scale-105">
             <Printer size={18} />
             Print / Save PDF
           </button>
           <button onClick={onClose} className="bg-white border-2 border-slate-300 text-slate-700 p-3 rounded-xl hover:bg-slate-50 transition-all hover:scale-105">
             <X size={22} />
           </button>
        </div>

        <div className="p-16 flex-1 flex flex-col text-core-black print:p-12">
          
          <div className="flex justify-between items-start mb-12 pb-8 border-b-2 border-slate-200 relative">
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-strategic-blue via-royal-gold to-strategic-blue"></div>
            <div className="flex items-start gap-6">
              <CorevantisLogoSummary size={64} />
              <div>
                <h1 className="text-5xl font-bold text-core-black tracking-tight mb-2">Budgetary Estimate</h1>
                <p className="text-strategic-blue uppercase tracking-widest text-sm font-bold mb-1">Corevantis</p>
                <p className="text-slate-600 text-xs tracking-wider">Commercial Intelligence • PAPI Lifecycle Model</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-core-black mb-2">{project.name}</div>
              <div className="text-sm text-slate-500 font-mono">Generated: {new Date().toLocaleDateString()}</div>
            </div>
          </div>

          <div className="mb-12 bg-gradient-to-br from-slate-50 to-slate-100 p-8 rounded-2xl border-2 border-slate-200 shadow-inner">
            <div className="flex items-center gap-3 mb-6 pb-3 border-b border-slate-300">
              <div className="p-2 bg-strategic-blue/10 rounded-lg">
                <Shield size={18} className="text-strategic-blue" />
              </div>
              <h2 className="text-sm font-bold uppercase text-slate-700 tracking-wider">Technical Configuration</h2>
            </div>
            <div className="grid grid-cols-3 gap-6 text-sm">
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="block text-slate-500 text-[10px] uppercase font-bold mb-2 tracking-wider">Runways / Ends</span>
                <span className="font-bold text-2xl text-core-black">{project.runways} <span className="text-slate-400 font-normal text-lg">/</span> {project.endsPerRunway}</span>
               </div>
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="block text-slate-500 text-[10px] uppercase font-bold mb-2 tracking-wider">Technology</span>
                <span className="font-bold text-xl text-core-black">{project.technology} <span className="text-slate-400 font-normal text-sm block mt-1">({project.papiType})</span></span>
               </div>
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="block text-slate-500 text-[10px] uppercase font-bold mb-2 tracking-wider">Compliance</span>
                <span className="font-bold text-2xl text-strategic-blue">{project.compliance}</span>
               </div>
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="block text-slate-500 text-[10px] uppercase font-bold mb-2 tracking-wider">Civil Works</span>
                <span className="font-bold text-base text-core-black">{project.civilComplexity === CivilComplexity.HEAVY ? 'Heavy (New Found)' : 'Normal (Existing)'}</span>
               </div>
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="block text-slate-500 text-[10px] uppercase font-bold mb-2 tracking-wider">Environment</span>
                <span className="font-bold text-base text-core-black">{project.environment === Environment.HARSH ? 'Harsh (Heaters)' : 'Standard'}</span>
               </div>
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <span className="block text-slate-500 text-[10px] uppercase font-bold mb-2 tracking-wider">Power Config</span>
                <span className="font-bold text-base text-core-black">{project.ccrSharing === CcrSharing.SHARED ? 'Shared CCR' : 'Dedicated CCR'}</span>
               </div>
            </div>
          </div>

           <div className="mb-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1 h-8 bg-gradient-to-b from-strategic-blue to-royal-gold rounded-full"></div>
              <h2 className="text-base font-bold uppercase text-slate-700 tracking-wider">Financial Breakdown <span className="text-strategic-blue font-mono">({project.currency})</span></h2>
            </div>
            
            <table className="w-full text-sm border-collapse shadow-lg rounded-2xl overflow-hidden">
              <thead>
                <tr className="bg-gradient-to-r from-core-navy to-strategic-blue text-white">
                  <th className="text-left py-4 px-6 font-bold">Item Description</th>
                  <th className="text-right py-4 px-6 font-bold">Low Estimate</th>
                  <th className="text-right py-4 px-6 font-bold">High Estimate</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr className="border-b border-slate-200">
                   <td className="py-5 px-6 font-semibold text-slate-700">CAPEX: PAPI System Supply & Install (Subtotal)</td>
                   <td className="py-5 px-6 text-right font-mono text-slate-600 font-semibold">{formatCurrency(costs.projectSubtotal.low, project.currency, project.fxRate)}</td>
                   <td className="py-5 px-6 text-right font-mono text-slate-600 font-semibold">{formatCurrency(costs.projectSubtotal.high, project.currency, project.fxRate)}</td>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-200">
                   <td className="py-4 px-6 text-slate-500 pl-10 italic">Contingency Provision ({project.contingencyPct}%)</td>
                   <td className="py-4 px-6 text-right font-mono text-slate-400 italic text-xs">Included below</td>
                   <td className="py-4 px-6 text-right font-mono text-slate-400 italic text-xs">Included below</td>
                </tr>
                <tr className="bg-gradient-to-r from-strategic-blue/10 to-strategic-blue/5 font-bold border-b-2 border-strategic-blue/30">
                   <td className="py-5 px-6 text-core-black font-bold">Total CAPEX (Incl. Contingency)</td>
                   <td className="py-5 px-6 text-right font-mono text-strategic-blue font-bold text-base">{formatCurrency(costs.totalWithContingency.low, project.currency, project.fxRate)}</td>
                   <td className="py-5 px-6 text-right font-mono text-strategic-blue font-bold text-base">{formatCurrency(costs.totalWithContingency.high, project.currency, project.fxRate)}</td>
                </tr>
                <tr className="border-b border-slate-200">
                   <td className="py-5 px-6 font-semibold text-slate-700">OPEX: 20-Year Maintenance ({project.omPct20y}%)</td>
                   <td className="py-5 px-6 text-right font-mono text-slate-600 font-semibold">{formatCurrency(costs.lifecycleOm.low, project.currency, project.fxRate)}</td>
                   <td className="py-5 px-6 text-right font-mono text-slate-600 font-semibold">{formatCurrency(costs.lifecycleOm.high, project.currency, project.fxRate)}</td>
                </tr>
                 <tr className="bg-gradient-to-r from-core-navy to-core-black text-white text-lg border-t-4 border-royal-gold">
                   <td className="py-7 px-6 font-bold uppercase tracking-wide">Total Lifecycle Cost</td>
                   <td className="py-7 px-6 text-right font-mono font-bold text-xl">{formatCurrency(costs.grandTotal.low, project.currency, project.fxRate)}</td>
                   <td className="py-7 px-6 text-right font-mono font-bold text-xl">{formatCurrency(costs.grandTotal.high, project.currency, project.fxRate)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-auto pt-10 border-t-2 border-slate-200 relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-strategic-blue via-royal-gold to-strategic-blue transform -translate-y-1"></div>
             <div className="grid grid-cols-2 gap-10 text-xs text-slate-500">
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                   <h3 className="font-bold text-strategic-blue mb-3 uppercase tracking-wider text-sm flex items-center gap-2">
                     <span className="w-1 h-4 bg-strategic-blue rounded-full"></span>
                     Standards & Compliance
                   </h3>
                   <p className="leading-relaxed">ICAO Annex 14 Vol I<br/>FAA AC 150/5345-28<br/>International Aviation Standards</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                   <h3 className="font-bold text-royal-gold mb-3 uppercase tracking-wider text-sm flex items-center gap-2">
                     <span className="w-1 h-4 bg-royal-gold rounded-full"></span>
                     Key Assumptions
                   </h3>
                   <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">
                     <li>Rates based on Q3 2023 Market Data</li>
                     <li>Civil works assume standard soil conditions</li>
                     <li>O&M includes cleaning, calibration, and lamp replacement</li>
                   </ul>
                </div>
             </div>
             <div className="mt-8 text-center">
               <div className="flex items-center justify-center gap-3 mb-2">
                 <CorevantisLogoSummary size={24} />
                 <span className="text-strategic-blue font-bold text-sm tracking-wider">COREVANTIS</span>
               </div>
               <p className="text-[10px] text-slate-400 uppercase tracking-widest">Commercial Intelligence</p>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};