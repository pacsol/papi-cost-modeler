import React, { useMemo } from 'react';
import { ProjectInputs, CostBand, Factors, CalculatedCost, Currency, RunwayEnds, PapiType, Technology, CivilComplexity, CcrSharing, Compliance, Environment } from '../types';
import { calculateCosts, formatCurrency } from '../services/calculationService';
import { Save, Copy, FileText, BarChart3, Settings2, ChevronRight, Trash2, PieChart, TrendingUp } from 'lucide-react';
import { Tooltip } from './Tooltip';

interface ProjectEditorProps {
  project: ProjectInputs;
  onUpdate: (p: ProjectInputs) => void;
  onSave: () => void;
  onClone: () => void;
  onDelete: () => void;
  onExport: () => void;
  bands: CostBand[];
  factors: Factors;
}

const CostBreakdownChart: React.FC<{ breakdown: Record<string, number>, colors: string[] }> = ({ breakdown, colors }) => {
  const entries = Object.entries(breakdown);
  const total = entries.reduce((sum, [, val]) => sum + (val as number), 0);
  const maxValue = Math.max(...entries.map(([, val]) => val as number));
  
  return (
    <div className="space-y-3">
      {entries.map(([key, value], idx) => {
        const numValue = value as number;
        const percentage = (numValue / total) * 100;
        const barWidth = (numValue / maxValue) * 100;
        return (
          <div key={key} className="group">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-core-grey group-hover:text-white transition-colors">{key}</span>
              <span className="text-xs font-mono text-strategic-light">{percentage.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-core-black rounded-full overflow-hidden relative">
              <div 
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{ 
                  width: `${barWidth}%`,
                  background: `linear-gradient(90deg, ${colors[idx % colors.length]}, ${colors[(idx + 1) % colors.length]})`
                }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DonutChart: React.FC<{ low: number, high: number, label: string }> = ({ low, high, label }) => {
  const total = low + high;
  const lowPercent = (low / total) * 100;
  const circumference = 2 * Math.PI * 45;
  const lowStroke = (lowPercent / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg className="transform -rotate-90" width="128" height="128" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12"/>
          <circle 
            cx="64" cy="64" r="45" 
            fill="none" 
            stroke="url(#gradient-low)"
            strokeWidth="12"
            strokeDasharray={`${lowStroke} ${circumference}`}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
          <circle 
            cx="64" cy="64" r="45" 
            fill="none" 
            stroke="url(#gradient-high)"
            strokeWidth="12"
            strokeDasharray={`${circumference - lowStroke} ${circumference}`}
            strokeDashoffset={-lowStroke}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
          <defs>
            <linearGradient id="gradient-low" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B7DBC"/>
              <stop offset="100%" stopColor="#5A9DD9"/>
            </linearGradient>
            <linearGradient id="gradient-high" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C6A664"/>
              <stop offset="100%" stopColor="#D4B87B"/>
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xs text-core-grey font-bold uppercase">{label}</div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gradient-to-br from-strategic-blue to-strategic-light"></div>
          <span className="text-core-grey">Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gradient-to-br from-royal-gold to-royal-light"></div>
          <span className="text-core-grey">High</span>
        </div>
      </div>
    </div>
  );
};

export const ProjectEditor: React.FC<ProjectEditorProps> = ({
  project,
  onUpdate,
  onSave,
  onClone,
  onDelete,
  onExport,
  bands,
  factors
}) => {

  const costs: CalculatedCost = useMemo(() => {
    return calculateCosts(project, bands, factors);
  }, [project, bands, factors]);

  const handleChange = (field: keyof ProjectInputs, value: any) => {
    onUpdate({ ...project, [field]: value });
  };

  const inputClass = "mt-1 block w-full rounded-lg bg-core-black border border-core-charcoal text-white text-sm focus:border-strategic-blue focus:ring-2 focus:ring-strategic-blue/20 p-3 transition-all shadow-inner placeholder-gray-500 hover:border-strategic-blue/50";
  const labelClass = "block text-[10px] font-bold text-core-grey/70 uppercase tracking-widest mb-2";
  const sectionHeaderClass = "flex items-center gap-3 text-white font-bold text-base pb-4 border-b border-gradient-to-r from-strategic-blue/50 to-transparent mb-6 tracking-wide";

  return (
    <div className="flex flex-col h-full overflow-hidden bg-core-black">
      <div className="flex-none bg-gradient-to-r from-core-navy via-core-charcoal to-core-navy border-b border-white/10 px-8 py-5 flex items-center justify-between shadow-2xl z-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-30"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="flex flex-col">
            <label className="text-[10px] text-royal-gold uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
              <TrendingUp size={12} />
              Project Scenario Name
            </label>
            <input 
              type="text" 
              value={project.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="text-2xl font-bold text-white bg-transparent border-b-2 border-transparent hover:border-strategic-blue/30 focus:border-strategic-blue focus:outline-none w-96 transition-all py-1 tracking-tight"
            />
          </div>
          <span className="px-4 py-2 rounded-xl border border-royal-gold/30 bg-gradient-to-r from-royal-gold/10 to-royal-gold/5 text-royal-gold text-[10px] font-bold tracking-wider uppercase shadow-gold-glow flex items-center gap-2">
            <span className="w-2 h-2 bg-royal-gold rounded-full animate-pulse-slow"></span>
            Active Draft
          </span>
        </div>
        <div className="flex items-center gap-3 relative z-10">
           <button onClick={onClone} className="p-3 text-core-grey hover:text-white hover:bg-white/10 rounded-xl transition-all hover:scale-110 duration-200" title="Clone Scenario">
            <Copy size={18} />
          </button>
           <button onClick={onDelete} className="p-3 text-core-grey hover:text-infra-red hover:bg-infra-red/20 rounded-xl transition-all hover:scale-110 duration-200" title="Delete Project">
            <Trash2 size={18} />
          </button>
          <div className="w-px h-10 bg-gradient-to-b from-transparent via-white/20 to-transparent mx-2"></div>
          <button onClick={onExport} className="p-3 text-core-grey hover:text-strategic-light hover:bg-strategic-blue/20 rounded-xl transition-all flex items-center gap-2 hover:scale-105 duration-200" title="Generate Report">
            <FileText size={18} />
            <span className="text-xs font-semibold hidden lg:inline">Summary</span>
          </button>
          <button onClick={onSave} className="flex items-center gap-3 bg-gradient-to-r from-strategic-blue to-strategic-dark text-white px-6 py-3 rounded-xl hover:shadow-glow transition-all font-bold text-sm tracking-wide group hover:scale-105 duration-200">
            <Save size={16} className="group-hover:rotate-12 transition-transform" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        <div className="w-[440px] bg-gradient-to-b from-core-navy to-core-black overflow-y-auto border-r border-white/10 p-8 space-y-10 scrollbar-thin shadow-2xl relative">
          <div className="absolute inset-0 bg-pattern opacity-20 pointer-events-none"></div>
          <div className="relative z-10 space-y-10">
          
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-white font-bold text-base pb-4 border-b border-white/20 mb-6 tracking-wide relative">
               <div className="p-2 bg-strategic-blue/20 rounded-lg">
                 <Settings2 size={18} className="text-strategic-light" />
               </div>
               <span>Global Settings</span>
               <div className="absolute bottom-0 left-0 w-24 h-0.5 bg-gradient-to-r from-strategic-blue to-transparent"></div>
            </div>
            <div className="grid grid-cols-2 gap-5">
               <div>
                <label className={labelClass}>Currency</label>
                <select 
                  className={inputClass}
                  value={project.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                >
                  <option value={Currency.USD}>USD ($)</option>
                  <option value={Currency.SAR}>SAR (﷼)</option>
                </select>
              </div>
              <div>
                 <label className={labelClass}>FX Rate (to USD)</label>
                 <input 
                  type="number" 
                  step="0.01"
                  className={`${inputClass} ${project.currency === Currency.USD ? 'opacity-50 cursor-not-allowed' : ''}`}
                  value={project.fxRate}
                  disabled={project.currency === Currency.USD}
                  onChange={(e) => handleChange('fxRate', parseFloat(e.target.value))}
                 />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Runways</label>
                <input 
                  type="number" 
                  min="1" 
                  max="10"
                  className={inputClass}
                  value={project.runways}
                  onChange={(e) => handleChange('runways', parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <label className={labelClass}>Ends Per Runway</label>
                <select className={inputClass} value={project.endsPerRunway} onChange={(e) => handleChange('endsPerRunway', e.target.value)}>
                  {Object.values(RunwayEnds).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3 text-white font-bold text-base pb-4 border-b border-white/20 mb-6 tracking-wide relative">
               <div className="p-2 bg-strategic-blue/20 rounded-lg">
                 <ChevronRight size={18} className="text-strategic-light" />
               </div>
               <span>Technical Specs</span>
               <div className="absolute bottom-0 left-0 w-24 h-0.5 bg-gradient-to-r from-strategic-blue to-transparent"></div>
            </div>
            
            <div>
              <label className={labelClass}>System Technology</label>
              <div className="mt-2 grid grid-cols-2 gap-2 bg-core-black p-1.5 rounded-xl border border-core-charcoal">
                {Object.values(Technology).map(tech => (
                  <button
                    key={tech}
                    onClick={() => handleChange('technology', tech)}
                    className={`py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      project.technology === tech
                        ? 'bg-gradient-to-br from-strategic-blue to-strategic-dark text-white shadow-glow'
                        : 'text-core-grey hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>
                PAPI Unit Type
                <Tooltip content="Precision Approach Path Indicator - provides visual descent guidance" icon />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 bg-core-black p-1.5 rounded-xl border border-core-charcoal">
                {Object.values(PapiType).map(type => (
                  <button
                    key={type}
                    onClick={() => handleChange('papiType', type)}
                    className={`py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      project.papiType === type
                        ? 'bg-gradient-to-br from-strategic-blue to-strategic-dark text-white shadow-glow'
                        : 'text-core-grey hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Civil Complexity</label>
              <select className={inputClass} value={project.civilComplexity} onChange={(e) => handleChange('civilComplexity', e.target.value)}>
                {Object.values(CivilComplexity).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                CCR Configuration
                <Tooltip content="Constant Current Regulator - power supply configuration for lighting" icon />
              </label>
              <select className={inputClass} value={project.ccrSharing} onChange={(e) => handleChange('ccrSharing', e.target.value)}>
                {Object.values(CcrSharing).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                CAT Compliance
                <Tooltip content="Category I, II, or III precision approach certification level" icon />
              </label>
              <select className={inputClass} value={project.compliance} onChange={(e) => handleChange('compliance', e.target.value)}>
                {Object.values(Compliance).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div>
              <label className={labelClass}>Environment Type</label>
              <div className="mt-2 grid grid-cols-2 gap-2 bg-core-black p-1.5 rounded-xl border border-core-charcoal">
                {Object.values(Environment).map(env => (
                  <button
                    key={env}
                    onClick={() => handleChange('environment', env)}
                    className={`py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      project.environment === env
                        ? 'bg-gradient-to-br from-strategic-blue to-strategic-dark text-white shadow-glow'
                        : 'text-core-grey hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {env}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3 text-white font-bold text-base pb-4 border-b border-white/20 mb-6 tracking-wide relative">
               <div className="p-2 bg-strategic-blue/20 rounded-lg">
                 <BarChart3 size={18} className="text-strategic-light" />
               </div>
               <span>Financial Parameters</span>
               <div className="absolute bottom-0 left-0 w-24 h-0.5 bg-gradient-to-r from-strategic-blue to-transparent"></div>
            </div>
            
            <div>
              <label className={labelClass}>
                Contingency %
                <Tooltip content="Buffer for unforeseen costs and risks in the project" icon />
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                className={inputClass}
                value={project.contingencyPct}
                onChange={(e) => handleChange('contingencyPct', parseFloat(e.target.value))}
              />
            </div>

            <div>
              <label className={labelClass}>
                20-Year O&M %
                <Tooltip content="Operations & Maintenance costs as percentage of CAPEX over 20 years" icon />
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                className={inputClass}
                value={project.omPct20y}
                onChange={(e) => handleChange('omPct20y', parseFloat(e.target.value))}
              />
            </div>
          </div>

          </div>
        </div>

        <div className="flex-1 bg-core-black overflow-y-auto p-8 lg:p-12 relative">
          <div className="absolute inset-0 bg-pattern opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
           <div className="flex items-center justify-between mb-10">
             <div className="flex items-center gap-4">
               <div className="w-1.5 h-16 bg-gradient-to-b from-strategic-blue via-royal-gold to-royal-light rounded-full shadow-glow"></div>
               <div>
                 <h2 className="font-bold text-4xl text-white tracking-tight mb-1">Cost Analysis</h2>
                 <p className="text-core-grey text-sm">Currency: <span className="font-mono font-bold text-strategic-light">{project.currency}</span></p>
               </div>
             </div>
             <DonutChart low={costs.grandTotal.low} high={costs.grandTotal.high} label="Split" />
           </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10 animate-slide-up">
            
            <div className="p-7 rounded-2xl bg-gradient-to-br from-core-navy to-core-charcoal border border-strategic-blue/30 relative overflow-hidden group hover:border-strategic-blue/60 transition-all shadow-xl hover:shadow-glow duration-300">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-strategic-blue to-strategic-light group-hover:w-2 transition-all duration-300 shadow-glow"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-strategic-blue/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <h3 className="text-strategic-light text-[11px] font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                <span className="w-2 h-2 bg-strategic-blue rounded-full animate-pulse-slow"></span>
                CAPEX (Incl. Contingency)
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs text-core-grey/70 font-semibold uppercase">Low Estimate</span>
                  <span className="text-2xl font-bold text-white font-mono tracking-tight">{formatCurrency(costs.totalWithContingency.low, project.currency, project.fxRate)}</span>
                </div>
                <div className="w-full h-px bg-gradient-to-r from-strategic-blue/30 via-white/20 to-transparent"></div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-core-grey/70 font-semibold uppercase">High Estimate</span>
                  <span className="text-2xl font-bold text-white font-mono tracking-tight">{formatCurrency(costs.totalWithContingency.high, project.currency, project.fxRate)}</span>
                </div>
              </div>
            </div>

             <div className="p-7 rounded-2xl bg-gradient-to-br from-core-navy to-core-charcoal border border-white/20 relative overflow-hidden group hover:border-white/40 transition-all shadow-xl hover:shadow-2xl duration-300">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-white/30 to-core-grey/30 group-hover:w-2 transition-all duration-300"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <h3 className="text-core-grey text-[11px] font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                <span className="w-2 h-2 bg-white/40 rounded-full animate-pulse-slow"></span>
                20-Year O&M
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs text-core-grey/70 font-semibold uppercase">Low Estimate</span>
                  <span className="text-2xl font-bold text-white font-mono tracking-tight">{formatCurrency(costs.lifecycleOm.low, project.currency, project.fxRate)}</span>
                </div>
                <div className="w-full h-px bg-gradient-to-r from-white/20 via-white/10 to-transparent"></div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-core-grey/70 font-semibold uppercase">High Estimate</span>
                  <span className="text-2xl font-bold text-white font-mono tracking-tight">{formatCurrency(costs.lifecycleOm.high, project.currency, project.fxRate)}</span>
                </div>
              </div>
            </div>

             <div className="p-7 rounded-2xl bg-gradient-to-br from-royal-gold/10 via-core-navy to-core-black border-2 border-royal-gold/50 relative overflow-hidden shadow-2xl shadow-royal-gold/20 group hover:shadow-gold-glow transition-all duration-300">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-royal-gold via-royal-light to-royal-gold shadow-gold-glow"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-royal-gold/5 to-transparent opacity-50"></div>
              <div className="relative">
                <h3 className="text-royal-gold text-[11px] font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 bg-royal-gold rounded-full animate-pulse-slow shadow-gold-glow"></span>
                  Grand Total Lifecycle
                </h3>
                
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-end">
                     <span className="text-xs text-royal-light/80 uppercase mb-1 font-semibold">From</span>
                     <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                      {formatCurrency(costs.grandTotal.low, project.currency, project.fxRate)}
                    </span>
                  </div>
                  
                  <div className="w-full h-px bg-gradient-to-r from-royal-gold/40 via-white/20 to-transparent my-2"></div>

                  <div className="flex justify-between items-end">
                     <span className="text-xs text-royal-light/80 uppercase mb-1 font-semibold">To</span>
                     <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                      {formatCurrency(costs.grandTotal.high, project.currency, project.fxRate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-10 p-7 rounded-2xl bg-gradient-to-br from-core-navy to-core-black border border-white/10 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <PieChart size={20} className="text-strategic-light" />
              <h3 className="font-bold text-xl text-white">Cost Breakdown by Component</h3>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h4 className="text-sm font-bold text-strategic-light mb-4 uppercase tracking-wider">Low Estimate</h4>
                <CostBreakdownChart 
                  breakdown={costs.perEnd.breakdownLow} 
                  colors={['#3B7DBC', '#5A9DD9', '#4ECDC4', '#7B68EE']}
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-royal-gold mb-4 uppercase tracking-wider">High Estimate</h4>
                <CostBreakdownChart 
                  breakdown={costs.perEnd.breakdownHigh} 
                  colors={['#C6A664', '#D4B87B', '#FF8C42', '#B4332C']}
                />
              </div>
            </div>
          </div>

           <div className="rounded-2xl border border-white/10 overflow-hidden mb-8 bg-gradient-to-br from-core-navy to-core-charcoal shadow-2xl">
            <table className="min-w-full divide-y divide-white/5">
              <thead className="bg-gradient-to-r from-core-navy to-core-black">
                <tr>
                  <th scope="col" className="px-8 py-5 text-left text-[11px] font-bold text-white uppercase tracking-widest">Per Runway End Breakdown</th>
                  <th scope="col" className="px-8 py-5 text-right text-[11px] font-bold text-strategic-light uppercase tracking-widest">Low Est.</th>
                  <th scope="col" className="px-8 py-5 text-right text-[11px] font-bold text-royal-gold uppercase tracking-widest">High Est.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {Object.entries(costs.perEnd.breakdownLow).map(([key, value]) => {
                  const highVal = costs.perEnd.breakdownHigh[key];
                  return (
                    <tr key={key} className="hover:bg-white/5 transition-all duration-200 group">
                      <td className="px-8 py-4 whitespace-nowrap text-sm font-semibold text-core-grey group-hover:text-white transition-colors">{key}</td>
                      <td className="px-8 py-4 whitespace-nowrap text-sm text-right text-strategic-light font-mono font-bold">
                        {formatCurrency(value, project.currency, project.fxRate)}
                      </td>
                      <td className="px-8 py-4 whitespace-nowrap text-sm text-right text-royal-gold font-mono font-bold">
                        {formatCurrency(highVal, project.currency, project.fxRate)}
                      </td>
                    </tr>
                  )
                })}
                <tr className="bg-gradient-to-r from-strategic-blue/10 to-royal-gold/10 border-t-2 border-white/20">
                  <td className="px-8 py-6 whitespace-nowrap text-base font-bold text-white uppercase tracking-wider">Per End Subtotal</td>
                  <td className="px-8 py-6 whitespace-nowrap text-lg text-right font-bold text-white font-mono">
                     {formatCurrency(costs.perEnd.low, project.currency, project.fxRate)}
                  </td>
                  <td className="px-8 py-6 whitespace-nowrap text-lg text-right font-bold text-white font-mono">
                     {formatCurrency(costs.perEnd.high, project.currency, project.fxRate)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

           <div className="p-8 rounded-2xl border border-dashed border-strategic-blue/30 bg-gradient-to-br from-core-navy/50 to-core-black/50 text-core-grey text-sm backdrop-blur-sm">
             <h4 className="font-bold mb-6 text-white uppercase tracking-widest text-sm flex items-center gap-2">
               <BarChart3 size={16} className="text-strategic-light" />
               Calculation Factors Applied
             </h4>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
               <div className="flex flex-col p-4 rounded-xl bg-black/30 border border-white/5 hover:border-strategic-blue/30 transition-all">
                 <span className="text-[10px] opacity-60 uppercase tracking-wider mb-2 font-bold text-core-grey">Total Units</span>
                 <span className="font-mono text-white text-2xl font-bold">{project.runways * (project.endsPerRunway === RunwayEnds.BOTH ? 2 : 1)} <span className="text-sm text-core-grey font-normal">Ends</span></span>
               </div>
               <div className="flex flex-col p-4 rounded-xl bg-black/30 border border-white/5 hover:border-strategic-blue/30 transition-all">
                 <span className="text-[10px] opacity-60 uppercase tracking-wider mb-2 font-bold text-core-grey">Civil Multiplier</span>
                 <span className="font-mono text-strategic-light text-2xl font-bold">{project.civilComplexity === CivilComplexity.HEAVY ? factors.civilHeavy : factors.civilNormal}x</span>
               </div>
               <div className="flex flex-col p-4 rounded-xl bg-black/30 border border-white/5 hover:border-strategic-blue/30 transition-all">
                 <span className="text-[10px] opacity-60 uppercase tracking-wider mb-2 font-bold text-core-grey">CCR Efficiency</span>
                 <span className="font-mono text-strategic-light text-2xl font-bold">{project.ccrSharing === CcrSharing.SHARED ? factors.ccrShared : factors.ccrDedicated}x</span>
               </div>
               <div className="flex flex-col p-4 rounded-xl bg-black/30 border border-white/5 hover:border-strategic-blue/30 transition-all">
                 <span className="text-[10px] opacity-60 uppercase tracking-wider mb-2 font-bold text-core-grey">CAT Factor</span>
                 <span className="font-mono text-royal-gold text-2xl font-bold">{project.compliance === Compliance.CAT_I ? factors.compCat1 : project.compliance === Compliance.CAT_II ? factors.compCat2 : factors.compCat3}x</span>
               </div>
             </div>
           </div>

          </div>
        </div>
      </div>
    </div>
  );
};