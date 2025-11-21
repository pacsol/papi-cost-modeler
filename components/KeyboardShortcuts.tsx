import React from 'react';
import { X, Command } from 'lucide-react';

interface KeyboardShortcutsProps {
  onClose: () => void;
}

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ onClose }) => {
  const shortcuts = [
    { keys: ['⌘/Ctrl', 'N'], action: 'Create new project' },
    { keys: ['⌘/Ctrl', 'D'], action: 'Go to dashboard' },
    { keys: ['⌘/Ctrl', ','], action: 'Open admin settings' },
    { keys: ['⌘/Ctrl', 'K'], action: 'Focus search' },
    { keys: ['Esc'], action: 'Close modal / Return to dashboard' },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in" onClick={onClose}>
      <div className="bg-gradient-to-br from-core-navy to-core-charcoal border border-strategic-blue/40 rounded-2xl p-8 max-w-lg w-full shadow-glow animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-strategic-blue/20 rounded-lg">
              <Command size={24} className="text-strategic-light" />
            </div>
            <h2 className="text-2xl font-bold text-white">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            className="text-core-grey hover:text-white hover:bg-white/10 rounded-lg p-2 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3">
          {shortcuts.map((shortcut, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-core-black/40 rounded-lg border border-white/5 hover:border-strategic-blue/30 transition-all"
            >
              <span className="text-core-grey text-sm">{shortcut.action}</span>
              <div className="flex items-center gap-1">
                {shortcut.keys.map((key, i) => (
                  <React.Fragment key={i}>
                    <kbd className="px-3 py-1.5 bg-gradient-to-b from-core-charcoal to-core-black border border-white/20 rounded-lg text-white text-xs font-mono shadow-lg">
                      {key}
                    </kbd>
                    {i < shortcut.keys.length - 1 && <span className="text-core-grey text-xs mx-1">+</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-xs text-core-grey/60 text-center">
            Press <kbd className="px-2 py-0.5 bg-core-black border border-white/20 rounded text-white text-[10px] font-mono">?</kbd> anytime to view shortcuts
          </p>
        </div>
      </div>
    </div>
  );
};
