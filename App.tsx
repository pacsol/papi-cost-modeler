import React, { useState, useMemo, useEffect } from 'react';
import { ProjectInputs, CostBand, Factors, CalculatedCost, ApiKeys } from './types';
import { INITIAL_COST_BANDS, INITIAL_FACTORS, MOCK_PROJECTS, DEFAULT_PROJECT } from './constants';
import { ProjectEditor } from './components/ProjectEditor';
import { AdminConsole } from './components/AdminConsole';
import { ClientSummary } from './components/ClientSummary';
import { ToastContainer, ToastType } from './components/Toast';
import { KeyboardShortcuts } from './components/KeyboardShortcuts';
import { calculateCosts, formatCurrency } from './services/calculationService';
import { LayoutDashboard, Plus, Settings, Trash2, Search, Filter, X, TrendingUp, Calendar, DollarSign, Command } from 'lucide-react';

enum View {
  DASHBOARD = 'dashboard',
  EDITOR = 'editor',
  ADMIN = 'admin'
}

const CorevantisLogo: React.FC<{ size?: number, className?: string }> = ({ size = 40, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className}>
    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="3"/>
    <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="3"/>
    <line x1="50" y1="5" x2="50" y2="30" stroke="currentColor" strokeWidth="3"/>
    <line x1="50" y1="70" x2="50" y2="95" stroke="currentColor" strokeWidth="3"/>
    <line x1="5" y1="50" x2="30" y2="50" stroke="currentColor" strokeWidth="3"/>
    <line x1="70" y1="50" x2="95" y2="50" stroke="currentColor" strokeWidth="3"/>
  </svg>
);

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.DASHBOARD);
  
  // Load projects from localStorage or use defaults
  const [projects, setProjects] = useState<ProjectInputs[]>(() => {
    const savedProjects = localStorage.getItem('papi-projects');
    if (savedProjects) {
      try {
        const parsed = JSON.parse(savedProjects);
        // Convert date strings back to Date objects
        return parsed.map((p: any) => ({
          ...p,
          updatedAt: new Date(p.updatedAt)
        }));
      } catch (e) {
        console.error('Failed to parse saved projects', e);
        return MOCK_PROJECTS;
      }
    }
    return MOCK_PROJECTS;
  });

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // Load cost bands and factors from localStorage or use defaults
  const [costBands, setCostBands] = useState<CostBand[]>(() => {
    const saved = localStorage.getItem('papi-cost-bands');
    return saved ? JSON.parse(saved) : INITIAL_COST_BANDS;
  });

  const [factors, setFactors] = useState<Factors>(() => {
    const saved = localStorage.getItem('papi-factors');
    return saved ? JSON.parse(saved) : INITIAL_FACTORS;
  });

  const [apiKeys, setApiKeys] = useState<ApiKeys>(() => {
    const saved = localStorage.getItem('papi-api-keys');
    return saved ? JSON.parse(saved) : { openai: '', claude: '', openrouter: '', gemini: '' };
  });

  const [showSummary, setShowSummary] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTech, setFilterTech] = useState<string>('all');
  const [filterEnv, setFilterEnv] = useState<string>('all');
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: ToastType }>>([]);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = `toast-${Date.now()}`;
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Save projects to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem('papi-projects', JSON.stringify(projects));
  }, [projects]);

  // Save cost bands to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem('papi-cost-bands', JSON.stringify(costBands));
  }, [costBands]);

  // Save factors to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem('papi-factors', JSON.stringify(factors));
  }, [factors]);

  // Save API keys to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem('papi-api-keys', JSON.stringify(apiKeys));
  }, [apiKeys]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // ?: Show keyboard shortcuts
      if (e.shiftKey && e.key === '?') {
        e.preventDefault();
        setShowShortcuts(true);
      }
      // Cmd/Ctrl + N: New project
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        handleCreateProject();
      }
      // Cmd/Ctrl + D: Dashboard
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault();
        setView(View.DASHBOARD);
      }
      // Cmd/Ctrl + ,: Admin/Settings
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setView(View.ADMIN);
      }
      // Escape: Close modals or return to dashboard
      if (e.key === 'Escape') {
        if (showShortcuts) {
          setShowShortcuts(false);
        } else if (showSummary) {
          setShowSummary(false);
        } else if (view === View.EDITOR) {
          setView(View.DASHBOARD);
        }
      }
      // Cmd/Ctrl + K: Focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder="Search projects..."]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [view, showSummary, showShortcuts]);

  const activeProject = useMemo(() =>
    projects.find(p => p.id === activeProjectId) || projects[0]
  , [projects, activeProjectId]);

  // Filter and search projects
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTech = filterTech === 'all' || p.technology === filterTech;
      const matchesEnv = filterEnv === 'all' || p.environment === filterEnv;
      return matchesSearch && matchesTech && matchesEnv;
    });
  }, [projects, searchQuery, filterTech, filterEnv]);

  // Project statistics
  const projectStats = useMemo(() => {
    const totalProjects = projects.length;
    const totalCost = projects.reduce((sum, p) => {
      const costs = calculateCosts(p, costBands, factors);
      return sum + costs.grandTotal.high;
    }, 0);
    const avgCost = totalProjects > 0 ? totalCost / totalProjects : 0;
    return { totalProjects, totalCost, avgCost };
  }, [projects, costBands, factors]);

  const handleCreateProject = () => {
    const newProject = {
      ...DEFAULT_PROJECT,
      id: `p${Date.now()}`,
      createdAt: new Date()
    };
    setProjects([newProject, ...projects]);
    setActiveProjectId(newProject.id);
    setView(View.EDITOR);
    showToast('New project created successfully', 'success');
  };

  const handleUpdateProject = (updated: ProjectInputs) => {
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleCloneProject = () => {
    if (!activeProject) return;
    const cloned = {
      ...activeProject,
      id: `p${Date.now()}`,
      name: `${activeProject.name} (Copy)`,
      updatedAt: new Date()
    };
    setProjects([cloned, ...projects]);
    setActiveProjectId(cloned.id);
    showToast('Project cloned successfully', 'success');
  };

  const handleDeleteProject = (id: string) => {
    if (window.confirm('Are you sure you want to delete this project scenario? This cannot be undone.')) {
      setProjects(prev => prev.filter(p => p.id !== id));
      if (activeProjectId === id) {
        setActiveProjectId(null);
        setView(View.DASHBOARD);
      }
      showToast('Project deleted', 'info');
    }
  };

  const renderContent = () => {
    if (view === View.ADMIN) {
      return (
        <AdminConsole
          bands={costBands}
          factors={factors}
          apiKeys={apiKeys}
          onUpdateBands={setCostBands}
          onUpdateFactors={setFactors}
          onUpdateApiKeys={setApiKeys}
          showToast={showToast}
        />
      );
    }

    if (view === View.EDITOR && activeProject) {
      return (
        <ProjectEditor
          project={activeProject}
          onUpdate={handleUpdateProject}
          onSave={() => {
            setView(View.DASHBOARD);
            showToast('Project saved successfully', 'success');
          }}
          onClone={handleCloneProject}
          onDelete={() => handleDeleteProject(activeProject.id)}
          onExport={() => setShowSummary(true)}
          bands={costBands}
          factors={factors}
        />
      );
    }

    return (
      <div className="p-8 max-w-7xl mx-auto animate-fade-in">
        <div className="flex justify-between items-end mb-8 border-b border-white/10 pb-6 relative">
           <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-strategic-blue to-transparent"></div>
           <div>
             <div className="flex items-center gap-4 mb-3">
                <div className="w-1.5 h-12 bg-gradient-to-b from-strategic-blue via-strategic-light to-royal-gold rounded-full shadow-glow-sm"></div>
                <div>
                  <h1 className="text-5xl font-bold text-white tracking-tight mb-1">Aviation PAPI Cost Modeler</h1>
                  <p className="text-core-grey text-sm opacity-60">Corevantis Commercial Intelligence</p>
                </div>
             </div>
           </div>
           <button
             onClick={handleCreateProject}
             className="flex items-center gap-3 bg-gradient-to-r from-strategic-blue to-strategic-dark text-white px-7 py-3.5 rounded-xl hover:shadow-glow transition-all font-bold tracking-wide group hover:scale-105 duration-300"
            >
             <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
             <span>New Scenario</span>
           </button>
        </div>

        {projects.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-slide-up">
              <div className="bg-gradient-to-br from-core-navy to-core-charcoal border border-strategic-blue/30 rounded-xl p-6 hover:border-strategic-blue/60 transition-all shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-strategic-blue/20 rounded-lg">
                    <LayoutDashboard size={20} className="text-strategic-light" />
                  </div>
                  <span className="text-xs font-bold text-core-grey uppercase tracking-wider">Total Projects</span>
                </div>
                <div className="text-3xl font-bold text-white font-mono">{projectStats.totalProjects}</div>
              </div>

              <div className="bg-gradient-to-br from-core-navy to-core-charcoal border border-royal-gold/30 rounded-xl p-6 hover:border-royal-gold/60 transition-all shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-royal-gold/20 rounded-lg">
                    <DollarSign size={20} className="text-royal-gold" />
                  </div>
                  <span className="text-xs font-bold text-core-grey uppercase tracking-wider">Total Value</span>
                </div>
                <div className="text-2xl font-bold text-white font-mono">{formatCurrency(projectStats.totalCost, 'USD', 1)}</div>
              </div>

              <div className="bg-gradient-to-br from-core-navy to-core-charcoal border border-white/20 rounded-xl p-6 hover:border-white/40 transition-all shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <TrendingUp size={20} className="text-core-grey" />
                  </div>
                  <span className="text-xs font-bold text-core-grey uppercase tracking-wider">Avg per Project</span>
                </div>
                <div className="text-2xl font-bold text-white font-mono">{formatCurrency(projectStats.avgCost, 'USD', 1)}</div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-core-navy to-core-charcoal rounded-xl border border-white/10 p-6 mb-8 animate-slide-up">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-core-grey" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-10 py-3 bg-core-black border border-core-charcoal rounded-lg text-white placeholder-core-grey/50 focus:border-strategic-blue focus:ring-2 focus:ring-strategic-blue/20 transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-core-grey hover:text-white transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className="flex gap-3">
                  <div className="relative">
                    <Filter size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-core-grey pointer-events-none" />
                    <select
                      value={filterTech}
                      onChange={(e) => setFilterTech(e.target.value)}
                      className="pl-10 pr-8 py-3 bg-core-black border border-core-charcoal rounded-lg text-white text-sm focus:border-strategic-blue focus:ring-2 focus:ring-strategic-blue/20 transition-all appearance-none cursor-pointer hover:border-strategic-blue/50"
                    >
                      <option value="all">All Tech</option>
                      <option value="LED">LED</option>
                      <option value="Halogen">Halogen</option>
                    </select>
                  </div>

                  <div className="relative">
                    <Filter size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-core-grey pointer-events-none" />
                    <select
                      value={filterEnv}
                      onChange={(e) => setFilterEnv(e.target.value)}
                      className="pl-10 pr-8 py-3 bg-core-black border border-core-charcoal rounded-lg text-white text-sm focus:border-strategic-blue focus:ring-2 focus:ring-strategic-blue/20 transition-all appearance-none cursor-pointer hover:border-strategic-blue/50"
                    >
                      <option value="all">All Env</option>
                      <option value="Normal">Normal</option>
                      <option value="Harsh">Harsh</option>
                    </select>
                  </div>
                </div>
              </div>

              {(searchQuery || filterTech !== 'all' || filterEnv !== 'all') && (
                <div className="mt-4 flex items-center gap-3 text-xs">
                  <span className="text-core-grey">Showing {filteredProjects.length} of {projects.length} projects</span>
                  {(searchQuery || filterTech !== 'all' || filterEnv !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setFilterTech('all');
                        setFilterEnv('all');
                      }}
                      className="text-strategic-light hover:text-white transition-colors flex items-center gap-1"
                    >
                      <X size={12} />
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {projects.length === 0 ? (
          <div className="text-center py-32 bg-gradient-to-br from-core-navy to-core-black rounded-3xl border border-dashed border-strategic-blue/30 relative overflow-hidden animate-scale-in">
            <div className="absolute inset-0 bg-pattern opacity-50"></div>
            <div className="relative">
              <div className="inline-flex p-6 rounded-2xl bg-gradient-to-br from-strategic-blue/20 to-strategic-dark/20 mb-6 text-strategic-light border border-strategic-blue/30">
                 <LayoutDashboard size={48} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">No Projects Yet</h3>
              <p className="text-core-grey opacity-60 mb-8 max-w-md mx-auto">Create your first PAPI cost estimation scenario to get started with intelligent modeling.</p>
              <button 
               onClick={handleCreateProject}
               className="inline-flex items-center gap-2 bg-gradient-to-r from-strategic-blue to-strategic-dark text-white px-6 py-3 rounded-xl hover:shadow-glow transition-all font-semibold hover:scale-105"
              >
               <Plus size={18} />
               Create First Project
              </button>
            </div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 bg-gradient-to-br from-core-navy to-core-black rounded-2xl border border-dashed border-white/10 animate-scale-in">
            <Search size={48} className="mx-auto mb-4 text-core-grey opacity-30" />
            <h3 className="text-xl font-bold text-white mb-2">No matching projects</h3>
            <p className="text-core-grey opacity-60 mb-6">Try adjusting your search or filters</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterTech('all');
                setFilterEnv('all');
              }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-strategic-blue to-strategic-dark text-white px-6 py-3 rounded-xl hover:shadow-glow transition-all font-semibold"
            >
              <X size={16} />
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
            {filteredProjects.map((p, index) => {
              const costs = calculateCosts(p, costBands, factors);
              return (
              <div
                key={p.id}
                onClick={() => { setActiveProjectId(p.id); setView(View.EDITOR); }}
                className="group bg-gradient-to-br from-core-navy to-core-charcoal border border-white/10 hover:border-strategic-blue/60 rounded-2xl p-6 cursor-pointer transition-all relative shadow-xl hover:shadow-glow hover:translate-y-[-4px] duration-300 overflow-hidden"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-strategic-blue/10 to-transparent rounded-bl-full transform translate-x-12 -translate-y-12 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-royal-gold/5 to-transparent rounded-tr-full transform -translate-x-8 translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
                
                <div className="relative">
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex-1 pr-4">
                      <h3 className="font-bold text-xl text-white group-hover:text-gradient transition-all duration-300 mb-2 leading-tight">{p.name}</h3>
                      <span className="text-xs text-core-grey opacity-50 font-mono uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1 h-1 bg-strategic-blue rounded-full"></span>
                        {p.updatedAt.toLocaleDateString()}
                      </span>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProject(p.id);
                      }}
                      className="text-core-grey hover:text-infra-red hover:bg-infra-red/20 rounded-lg p-2 transition-all opacity-0 group-hover:opacity-100 hover:scale-110 duration-200"
                      title="Delete Project"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  
                  <div className="mb-5 p-4 rounded-xl bg-black/30 border border-white/5 group-hover:border-strategic-blue/30 transition-all backdrop-blur-sm">
                    <div className="text-xs text-core-grey/60 uppercase tracking-wider mb-2 font-bold">Estimated Range</div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-strategic-light font-mono text-lg font-bold">
                        {formatCurrency(costs.grandTotal.low, p.currency, p.fxRate)}
                      </span>
                      <span className="text-core-grey text-xs">to</span>
                      <span className="text-strategic-light font-mono text-lg font-bold">
                        {formatCurrency(costs.grandTotal.high, p.currency, p.fxRate)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs mb-5">
                    <div className="bg-black/40 px-4 py-3 rounded-lg border border-white/5 group-hover:border-white/10 transition-all">
                      <span className="block text-[10px] text-core-grey/60 uppercase tracking-wider mb-1.5 font-bold">Configuration</span>
                      <span className="text-white font-bold text-sm">{p.runways} Rwy • {p.technology}</span>
                    </div>
                     <div className="bg-black/40 px-4 py-3 rounded-lg border border-white/5 group-hover:border-white/10 transition-all">
                      <span className="block text-[10px] text-core-grey/60 uppercase tracking-wider mb-1.5 font-bold">Type</span>
                      <span className="text-white font-bold text-sm">{p.papiType}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-white/5 group-hover:border-white/10 transition-all">
                     <span className={`w-2 h-2 rounded-full animate-pulse-slow ${p.environment === 'Harsh' ? 'bg-royal-gold shadow-gold-glow' : 'bg-strategic-light shadow-glow-sm'}`}></span>
                     <span className="text-xs font-semibold text-core-grey">{p.environment}</span>
                     <span className="text-core-grey/30">•</span>
                     <span className="text-xs font-semibold text-core-grey">{p.compliance}</span>
                     <div className="ml-auto">
                       <span className="text-xs text-strategic-light group-hover:text-white transition-colors font-semibold">Open →</span>
                     </div>
                  </div>
                </div>
              </div>
            )})}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-core-black text-core-grey selection:bg-strategic-blue selection:text-white font-sans">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <div className="w-20 bg-core-navy border-r border-white/10 flex flex-col items-center py-6 gap-6 z-10 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-strategic-blue/5 via-transparent to-royal-gold/5 pointer-events-none"></div>
        
        <div className="relative group cursor-pointer" title="Corevantis Commercial Intelligence">
          <CorevantisLogo size={48} className="text-brand-cream transition-all duration-300 group-hover:text-strategic-light group-hover:scale-110 filter drop-shadow-lg" />
          <div className="absolute inset-0 bg-strategic-blue/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
        
        <div className="h-px w-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
        
        <div className="flex flex-col gap-4 w-full px-3 relative">
          <button 
            onClick={() => setView(View.DASHBOARD)} 
            className={`p-3.5 rounded-xl transition-all duration-300 flex justify-center group relative ${
              view === View.DASHBOARD 
              ? 'bg-gradient-to-br from-strategic-blue to-strategic-dark text-white shadow-glow' 
              : 'text-core-grey hover:bg-white/5 hover:text-white hover:scale-105'
            }`}
            title="Dashboard"
          >
            <LayoutDashboard size={22} strokeWidth={view === View.DASHBOARD ? 2.5 : 2} className="transition-transform group-hover:scale-110" />
            {view === View.DASHBOARD && <div className="absolute left-0 w-1 h-8 bg-gradient-to-b from-strategic-light to-white rounded-r-full -ml-3 shadow-glow-sm"></div>}
          </button>
           <button 
            onClick={() => setView(View.ADMIN)} 
            className={`p-3.5 rounded-xl transition-all duration-300 flex justify-center group relative ${
              view === View.ADMIN 
              ? 'bg-gradient-to-br from-strategic-blue to-strategic-dark text-white shadow-glow' 
              : 'text-core-grey hover:bg-white/5 hover:text-white hover:scale-105'
            }`}
            title="Admin Console"
          >
            <Settings size={22} strokeWidth={view === View.ADMIN ? 2.5 : 2} className="transition-transform group-hover:scale-110" />
            {view === View.ADMIN && <div className="absolute left-0 w-1 h-8 bg-gradient-to-b from-strategic-light to-white rounded-r-full -ml-3 shadow-glow-sm"></div>}
          </button>
        </div>


        <div className="mt-auto flex flex-col items-center gap-4">
          <button
            onClick={() => setShowShortcuts(true)}
            className="p-3 text-core-grey hover:text-white hover:bg-white/5 rounded-xl transition-all hover:scale-110 duration-200 group"
            title="Keyboard Shortcuts (?)"
          >
            <Command size={18} className="transition-transform group-hover:scale-110" />
          </button>
          <div className="text-[8px] text-core-grey/40 uppercase tracking-wider font-bold transform -rotate-90 whitespace-nowrap">
            Commercial Intelligence
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden relative bg-core-black bg-pattern">
        {renderContent()}
      </div>

      {showSummary && activeProject && (
        <ClientSummary
          project={activeProject}
          costs={calculateCosts(activeProject, costBands, factors)}
          onClose={() => setShowSummary(false)}
        />
      )}

      {showShortcuts && (
        <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />
      )}
    </div>
  );
};

export default App;

