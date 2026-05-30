import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search, Check } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface Option {
  code: string;
  name: string;
}

interface SelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showAutoDetect?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select Language',
  showAutoDetect = false,
}) => {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = showAutoDetect && value === 'auto'
    ? { code: 'auto', name: 'Auto Detect' }
    : options.find((opt) => opt.code === value);

  // Filter options based on search query
  const filteredOptions = options.filter((opt) =>
    opt.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayOptions = showAutoDetect && searchQuery.toLowerCase().includes('auto')
    ? [{ code: 'auto', name: 'Auto Detect' }, ...filteredOptions]
    : showAutoDetect
    ? [{ code: 'auto', name: 'Auto Detect' }, ...filteredOptions]
    : filteredOptions;

  const handleSelect = (code: string) => {
    onChange(code);
    setIsOpen(false);
    setSearchQuery('');
  };

  const menuThemeClass = theme === 'dark' ? 'glass-dropdown' : 'glass-dropdown-light shadow-lg';
  const itemHoverClass = theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-slate-100';
  const textClass = theme === 'dark' ? 'text-white' : 'text-slate-800';

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Selector Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all outline-none text-left ${
          theme === 'dark'
            ? 'bg-white/5 border border-white/10 text-white focus:border-brand-500/50'
            : 'bg-white border border-slate-200 text-slate-800 focus:border-brand-500/50 shadow-sm'
        }`}
      >
        <span className="truncate font-medium">
          {selectedOption ? selectedOption.name : placeholder}
        </span>
        <ChevronDown
          className={`ml-2 h-4 w-4 text-slate-400 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Floating Options Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`absolute z-50 w-full left-0 right-0 rounded-xl overflow-hidden mt-1 shadow-2xl max-h-80 flex flex-col ${menuThemeClass}`}
          >
            {/* Search Input Bar */}
            <div className="flex items-center px-3 py-2 border-b border-white/5 dark:border-white/5 border-slate-100">
              <Search className="h-4 w-4 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search language..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full bg-transparent text-sm focus:outline-none py-1 border-0 ${textClass}`}
              />
            </div>

            {/* Language Selection List */}
            <div className="overflow-y-auto flex-1 py-1 max-h-56">
              {displayOptions.length > 0 ? (
                displayOptions.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => handleSelect(opt.code)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-left transition-all ${itemHoverClass} ${
                      opt.code === value ? 'text-brand-500 dark:text-brand-400 bg-brand-500/5' : textClass
                    }`}
                  >
                    <span>{opt.name}</span>
                    {opt.code === value && (
                      <Check className="h-4 w-4 text-brand-500 dark:text-brand-400 flex-shrink-0" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-slate-400 text-center">
                  No languages found
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Select;
