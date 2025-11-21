import React, { useState, useMemo } from 'react';
import { CostBand, Factors, Technology, ApiKeys } from '../types';
import { Shield, Save, Plus, Trash2, AlertCircle, ArrowUpDown, ArrowUp, ArrowDown, Key, Eye, EyeOff } from 'lucide-react';
import { ToastType } from './Toast';

interface AdminConsoleProps {
  bands: CostBand[];
  factors: Factors;
  apiKeys: ApiKeys;
  onUpdateBands: (b: CostBand[]) => void;
  onUpdateFactors: (f: Factors) => void;
  onUpdateApiKeys: (k: ApiKeys) => void;
  showToast: (message: string, type: ToastType) => void;
}

type SortField = 'component' | 'low' | 'high' | 'tech';
type SortDirection = 'asc' | 'desc' | null;

export const AdminConsole: React.FC<AdminConsoleProps> = ({ bands, factors, apiKeys, onUpdateBands, onUpdateFactors, onUpdateApiKeys, showToast }) => {
  const [localBands, setLocalBands] = useState(bands);
  const [localFactors, setLocalFactors] = useState(factors);
  const [localApiKeys, setLocalApiKeys] = useState(apiKeys);
  const [hasChanges, setHasChanges] = useState(false);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [showKeys, setShowKeys] = useState({ openai: false, claude: false, openrouter: false, gemini: false });

  const sortedBands = useMemo(() => {
    if (!sortField || !sortDirection) return localBands;

    return [...localBands].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [localBands, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else if (sortDirection === 'desc') {
        setSortField(null);
        setSortDirection(null);
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="opacity-0 group-hover:opacity-60" />;
    return sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const handleBandChange = (id: string, field: keyof CostBand, value: any) => {
    setLocalBands(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b));
    setHasChanges(true);
  };

  const handleAddBand = () => {
    const newBand: CostBand = {
      id: Date.now().toString(),
      component: 'New Component',
      tech: 'ANY',
      low: 0,
      high: 0,
      unit: 'per_end'
    };
    setLocalBands([...localBands, newBand]);
    setHasChanges(true);
  };

  const handleDeleteBand = (id: string) => {
    if (window.confirm('Are you sure you want to delete this cost component? This will affect all projects upon recalculation.')) {
      setLocalBands(prev => prev.filter(b => b.id !== id));
      setHasChanges(true);
    }
  };

  const handleFactorChange = (key: keyof Factors, value: number) => {
    setLocalFactors(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleApiKeyChange = (provider: keyof ApiKeys, value: string) => {
    setLocalApiKeys(prev => ({ ...prev, [provider]: value }));
    setHasChanges(true);
  };

  const saveChanges = () => {
    onUpdateBands(localBands);
    onUpdateFactors(localFactors);
    onUpdateApiKeys(localApiKeys);
    setHasChanges(false);
    showToast('Global cost model and API keys updated successfully.', 'success');
  };

  const inputClass = "bg-core-black border border-core-charcoal rounded-lg text-white px-4 py-2.5 text-sm focus:border-strategic-blue focus:ring-2 focus:ring-strategic-blue/20 focus:outline-none w-full placeholder-gray-500 transition-all hover:border-strategic-blue/50";
  const headerClass = "px-8 py-5 text-left text-[11px] font-bold text-royal-gold uppercase tracking-widest";

  return (
    <div className="flex-1 bg-core-black overflow-y-auto p-8 bg-pattern animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12 border-b border-white/10 pb-8 relative">
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-strategic-blue to-transparent"></div>
          <div className="flex items-center gap-6">
            <div className="p-5 bg-gradient-to-br from-strategic-blue/20 to-strategic-dark/20 border border-strategic-blue/30 rounded-2xl text-strategic-light shadow-glow">
               <Shield size={40} />
            </div>
            <div>
               <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Admin Console</h1>
               <p className="text-core-grey opacity-70 text-sm">Manage global base rates, factors, and calculation assumptions</p>
            </div>
          </div>
          {hasChanges && (
            <div className="flex items-center gap-6 animate-scale-in">
              <span className="text-royal-gold text-sm font-semibold flex items-center gap-2 bg-gradient-to-r from-royal-gold/15 to-royal-gold/5 px-4 py-2 rounded-xl border border-royal-gold/30 shadow-gold-glow">
                <AlertCircle size={16} className="animate-pulse-slow" />
                Unsaved changes
              </span>
              <button onClick={saveChanges} className="flex items-center gap-3 bg-gradient-to-r from-strategic-blue to-strategic-dark text-white px-7 py-3.5 rounded-xl hover:shadow-glow shadow-lg font-bold tracking-wide transition-all transform hover:scale-105 duration-200">
                <Save size={18} />
                <span>Apply Global Changes</span>
              </button>
            </div>
          )}
        </div>

        <section className="bg-gradient-to-br from-core-navy to-core-charcoal rounded-2xl border border-white/10 overflow-hidden mb-10 shadow-2xl animate-slide-up">
          <div className="px-8 py-6 border-b border-white/10 bg-gradient-to-r from-core-navy to-core-black flex justify-between items-center relative">
            <div className="absolute inset-0 bg-pattern opacity-20"></div>
            <div className="relative z-10">
              <h3 className="font-bold text-white text-xl mb-2 flex items-center gap-3">
                <span className="w-1 h-6 bg-gradient-to-b from-strategic-blue to-royal-gold rounded-full"></span>
                Base Cost Bands (USD)
              </h3>
              <p className="text-xs text-core-grey opacity-60">Define unit costs and percentage bases. These drive the engine calculations.</p>
            </div>
            <button 
              onClick={handleAddBand} 
              className="flex items-center gap-2 text-sm bg-gradient-to-r from-strategic-blue/20 to-strategic-blue/10 hover:from-strategic-blue/30 hover:to-strategic-blue/20 text-strategic-light border border-strategic-blue/40 px-5 py-2.5 rounded-xl transition-all font-semibold uppercase tracking-wider hover:scale-105 duration-200 relative z-10 shadow-lg"
            >
              <Plus size={16} className="group-hover:rotate-90 transition-transform" />
              Add Component
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/5">
              <thead className="bg-gradient-to-r from-black/40 to-core-navy/40">
                <tr>
                  <th className={`${headerClass} cursor-pointer hover:text-white transition-colors group`} onClick={() => handleSort('component')}>
                    <div className="flex items-center gap-2">
                      Component Name
                      {getSortIcon('component')}
                    </div>
                  </th>
                  <th className={`${headerClass} cursor-pointer hover:text-white transition-colors group`} onClick={() => handleSort('tech')}>
                    <div className="flex items-center gap-2">
                      Tech Scope
                      {getSortIcon('tech')}
                    </div>
                  </th>
                  <th className={headerClass}>Unit Type</th>
                  <th className={`${headerClass} text-right cursor-pointer hover:text-white transition-colors group`} onClick={() => handleSort('low')}>
                    <div className="flex items-center justify-end gap-2">
                      Low Rate
                      {getSortIcon('low')}
                    </div>
                  </th>
                  <th className={`${headerClass} text-right cursor-pointer hover:text-white transition-colors group`} onClick={() => handleSort('high')}>
                    <div className="flex items-center justify-end gap-2">
                      High Rate
                      {getSortIcon('high')}
                    </div>
                  </th>
                  <th className="w-16 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sortedBands.map((band, index) => (
                  <tr key={band.id} className="hover:bg-white/5 transition-all duration-200 group" style={{ animationDelay: `${index * 0.02}s` }}>
                    <td className="px-8 py-4">
                      <input 
                        type="text" 
                        value={band.component}
                        onChange={(e) => handleBandChange(band.id, 'component', e.target.value)}
                        className={inputClass}
                      />
                    </td>
                    <td className="px-8 py-4">
                      <select
                        value={band.tech}
                        onChange={(e) => handleBandChange(band.id, 'tech', e.target.value)}
                        className={inputClass}
                      >
                        <option value="ANY">Universal (ANY)</option>
                        <option value={Technology.LED}>{Technology.LED} Only</option>
                        <option value={Technology.HALOGEN}>{Technology.HALOGEN} Only</option>
                      </select>
                    </td>
                    <td className="px-8 py-4">
                      <select
                        value={band.unit}
                        onChange={(e) => handleBandChange(band.id, 'unit', e.target.value)}
                        className={inputClass}
                      >
                        <option value="per_unit">Per Light Unit</option>
                        <option value="per_end">Per Runway End</option>
                        <option value="percent">Percentage (%)</option>
                      </select>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <input 
                        type="number" 
                        value={band.low}
                        onChange={(e) => handleBandChange(band.id, 'low', parseFloat(e.target.value))}
                        className={`${inputClass} text-right font-mono text-strategic-light font-bold`}
                      />
                    </td>
                     <td className="px-8 py-4 text-right">
                      <input 
                        type="number" 
                        value={band.high}
                        onChange={(e) => handleBandChange(band.id, 'high', parseFloat(e.target.value))}
                        className={`${inputClass} text-right font-mono text-royal-gold font-bold`}
                      />
                    </td>
                    <td className="px-4 text-center">
                      <button 
                        onClick={() => handleDeleteBand(band.id)}
                        className="text-core-grey hover:text-infra-light hover:bg-infra-red/20 p-2.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:scale-110 duration-200"
                        title="Delete Component"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-gradient-to-br from-core-navy to-core-charcoal rounded-2xl border border-white/10 overflow-hidden shadow-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
           <div className="px-8 py-6 border-b border-white/10 bg-gradient-to-r from-core-navy to-core-black relative">
            <div className="absolute inset-0 bg-pattern opacity-20"></div>
            <div className="relative z-10">
              <h3 className="font-bold text-white text-xl mb-2 flex items-center gap-3">
                <span className="w-1 h-6 bg-gradient-to-b from-royal-gold to-strategic-blue rounded-full"></span>
                Multipliers & Logic Factors
              </h3>
              <p className="text-xs text-core-grey opacity-60">Adjustment coefficients applied to base rates based on user inputs.</p>
            </div>
          </div>
          <div className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(localFactors).map(([key, value], index) => (
              <div key={key} className="flex flex-col group animate-scale-in" style={{ animationDelay: `${index * 0.03}s` }}>
                <div className="flex justify-between items-baseline mb-3">
                  <label className="text-[11px] font-bold text-core-grey/80 uppercase tracking-widest group-hover:text-white transition-colors">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  <span className="text-[10px] text-royal-gold opacity-0 group-hover:opacity-100 transition-all duration-200 transform group-hover:translate-x-0 translate-x-2">× Multiplier</span>
                </div>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    value={value}
                    onChange={(e) => handleFactorChange(key as keyof Factors, parseFloat(e.target.value))}
                    className="bg-core-black border border-core-charcoal rounded-xl text-white p-4 text-base focus:border-royal-gold focus:ring-2 focus:ring-royal-gold/20 focus:outline-none font-mono w-full hover:border-royal-gold/50 transition-all shadow-inner"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-royal-gold/5 to-transparent rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-gradient-to-br from-core-navy to-core-charcoal rounded-2xl border border-white/10 overflow-hidden shadow-2xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="px-8 py-6 border-b border-white/10 bg-gradient-to-r from-core-navy to-core-black relative">
            <div className="absolute inset-0 bg-pattern opacity-20"></div>
            <div className="relative z-10">
              <h3 className="font-bold text-white text-xl mb-2 flex items-center gap-3">
                <span className="w-1 h-6 bg-gradient-to-b from-accent-purple to-strategic-blue rounded-full"></span>
                AI Integration Settings
              </h3>
              <p className="text-xs text-core-grey opacity-60">Configure API keys for AI-powered features (stored locally in browser)</p>
            </div>
          </div>
          <div className="p-10 space-y-6">
            {/* OpenAI API Key */}
            <div className="group">
              <div className="flex items-center gap-2 mb-3">
                <Key size={16} className="text-accent-purple" />
                <label className="text-sm font-bold text-white uppercase tracking-wider">OpenAI API Key</label>
              </div>
              <div className="relative">
                <input
                  type={showKeys.openai ? 'text' : 'password'}
                  value={localApiKeys.openai}
                  onChange={(e) => handleApiKeyChange('openai', e.target.value)}
                  placeholder="sk-..."
                  className="bg-core-black border border-core-charcoal rounded-xl text-white p-4 pr-12 text-sm focus:border-accent-purple focus:ring-2 focus:ring-accent-purple/20 focus:outline-none font-mono w-full hover:border-accent-purple/50 transition-all shadow-inner"
                />
                <button
                  onClick={() => setShowKeys(prev => ({ ...prev, openai: !prev.openai }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-core-grey hover:text-white transition-colors p-1"
                  type="button"
                >
                  {showKeys.openai ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Claude API Key */}
            <div className="group">
              <div className="flex items-center gap-2 mb-3">
                <Key size={16} className="text-accent-orange" />
                <label className="text-sm font-bold text-white uppercase tracking-wider">Claude API Key</label>
              </div>
              <div className="relative">
                <input
                  type={showKeys.claude ? 'text' : 'password'}
                  value={localApiKeys.claude}
                  onChange={(e) => handleApiKeyChange('claude', e.target.value)}
                  placeholder="sk-ant-..."
                  className="bg-core-black border border-core-charcoal rounded-xl text-white p-4 pr-12 text-sm focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 focus:outline-none font-mono w-full hover:border-accent-orange/50 transition-all shadow-inner"
                />
                <button
                  onClick={() => setShowKeys(prev => ({ ...prev, claude: !prev.claude }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-core-grey hover:text-white transition-colors p-1"
                  type="button"
                >
                  {showKeys.claude ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* OpenRouter API Key */}
            <div className="group">
              <div className="flex items-center gap-2 mb-3">
                <Key size={16} className="text-accent-teal" />
                <label className="text-sm font-bold text-white uppercase tracking-wider">OpenRouter API Key</label>
              </div>
              <div className="relative">
                <input
                  type={showKeys.openrouter ? 'text' : 'password'}
                  value={localApiKeys.openrouter}
                  onChange={(e) => handleApiKeyChange('openrouter', e.target.value)}
                  placeholder="sk-or-..."
                  className="bg-core-black border border-core-charcoal rounded-xl text-white p-4 pr-12 text-sm focus:border-accent-teal focus:ring-2 focus:ring-accent-teal/20 focus:outline-none font-mono w-full hover:border-accent-teal/50 transition-all shadow-inner"
                />
                <button
                  onClick={() => setShowKeys(prev => ({ ...prev, openrouter: !prev.openrouter }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-core-grey hover:text-white transition-colors p-1"
                  type="button"
                >
                  {showKeys.openrouter ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Gemini API Key */}
            <div className="group">
              <div className="flex items-center gap-2 mb-3">
                <Key size={16} className="text-royal-gold" />
                <label className="text-sm font-bold text-white uppercase tracking-wider">Google Gemini API Key</label>
              </div>
              <div className="relative">
                <input
                  type={showKeys.gemini ? 'text' : 'password'}
                  value={localApiKeys.gemini}
                  onChange={(e) => handleApiKeyChange('gemini', e.target.value)}
                  placeholder="AIza..."
                  className="bg-core-black border border-core-charcoal rounded-xl text-white p-4 pr-12 text-sm focus:border-royal-gold focus:ring-2 focus:ring-royal-gold/20 focus:outline-none font-mono w-full hover:border-royal-gold/50 transition-all shadow-inner"
                />
                <button
                  onClick={() => setShowKeys(prev => ({ ...prev, gemini: !prev.gemini }))}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-core-grey hover:text-white transition-colors p-1"
                  type="button"
                >
                  {showKeys.gemini ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="mt-6 p-4 bg-accent-purple/10 border border-accent-purple/20 rounded-xl">
              <p className="text-xs text-core-grey leading-relaxed">
                <strong className="text-white">Security Note:</strong> API keys are stored locally in your browser's localStorage.
                They are never sent to any server except the respective AI providers when you use AI features.
                Clear your browser data to remove stored keys.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};