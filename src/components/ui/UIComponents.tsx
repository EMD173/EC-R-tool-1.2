
import React, { useEffect, useState } from 'react';
import { LucideIcon, Mic, X, AlertCircle, CheckCircle, Info, AlertTriangle, FlaskConical, WifiOff, ChevronDown, ChevronUp, Book } from 'lucide-react';
import { useSpeechToText } from '../../hooks/useSpeechToText';
import { useAccess } from '../../context/AccessContext';
import { AppMode } from '../../types';
import { glossary } from '../../config/glossary';

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  loading?: boolean;
}

export const ECButton: React.FC<ButtonProps> = ({ 
  children, variant = 'primary', size = 'md', icon: Icon, loading, className, ...props 
}) => {
  const baseStyle = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-ec-darker focus:ring-ec-accent disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-ec-accent hover:bg-indigo-400 text-white shadow-lg shadow-indigo-900/20 border border-transparent",
    secondary: "bg-ec-paper hover:bg-slate-700 text-ec-text border border-slate-700",
    outline: "bg-transparent border border-slate-600 text-slate-300 hover:border-slate-400 hover:text-white",
    ghost: "bg-transparent text-slate-400 hover:text-white hover:bg-slate-800",
    danger: "bg-red-500/10 text-red-400 border border-red-500/50 hover:bg-red-500/20"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg"
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className || ''}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="animate-spin mr-2">⟳</span>
      ) : Icon ? (
        <Icon className="w-4 h-4 mr-2" />
      ) : null}
      {children}
    </button>
  );
};

// --- Card ---
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  action?: React.ReactNode;
}

export const ECCard: React.FC<CardProps> = ({ children, className, title, action, ...props }) => (
  <div className={`bg-ec-paper/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 shadow-xl ${className || ''}`} {...props}>
    {(title || action) && (
      <div className="flex justify-between items-center mb-4 border-b border-slate-700/50 pb-2">
        {title && <h3 className="text-xl font-serif text-white">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    {children}
  </div>
);

// --- Input ---
export const ECInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input 
    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:border-ec-accent focus:ring-1 focus:ring-ec-accent transition-colors outline-none"
    {...props}
  />
);

// --- Textarea with Speech Support ---
interface ECTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  enableSpeech?: boolean;
  onValueChange?: (value: string) => void;
}

export const ECTextArea: React.FC<ECTextAreaProps> = ({ 
  label,
  enableSpeech, 
  value, 
  onValueChange, 
  className,
  ...rest 
}) => {
  const {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechToText({ lang: "en-US", continuous: false, interimResults: false });

  useEffect(() => {
    if (!transcript) return;
    const current = typeof value === "string" ? value : "";
    const prefix = current && !/\s$/.test(current) ? " " : "";
    const next = current + prefix + transcript;
    onValueChange?.(next);
    resetTranscript();
  }, [transcript, value, onValueChange, resetTranscript]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onValueChange?.(e.target.value);
  };

  const showMic = enableSpeech && isSupported;

  return (
    <div className="flex flex-col gap-2 relative group">
      {label && (
        <label className="text-sm font-medium text-slate-300">
          {label}
        </label>
      )}

      <div className="relative">
        <textarea 
          className={`w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:border-ec-accent focus:ring-1 focus:ring-ec-accent transition-colors outline-none min-h-[120px] resize-y ${className || ''}`}
          value={value}
          onChange={handleChange}
          {...rest}
        />
        
        {showMic && (
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`absolute bottom-3 right-3 inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300 z-10 ${
              isListening
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                : "bg-slate-800 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500"
            }`}
            title="Use speech-to-text"
          >
             {isListening ? (
               <>
                 <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse mr-2"></span>
                 Listening...
               </>
             ) : (
               <>
                 <Mic className="w-3.5 h-3.5 mr-1.5" />
                 Tap to Speak
               </>
             )}
          </button>
        )}
      </div>

      {error === "unsupported" && (
        <div className="text-xs text-amber-400/80 mt-1 flex items-center animate-fade-in">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Speech input is not available in this environment. Please type manually.
        </div>
      )}
      
      {error === "not-allowed" && (
        <div className="text-xs text-amber-400/80 mt-1 flex items-center animate-fade-in">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Microphone access was blocked. Check your browser settings for this site.
        </div>
      )}

      {error === "network" && (
        <div className="text-xs text-amber-400/80 mt-1 flex items-center animate-fade-in">
          <WifiOff className="w-3 h-3 mr-1" />
          Connection error. Speech-to-text requires an internet connection.
        </div>
      )}

      {error === "no-speech" && (
        <div className="text-xs text-slate-400 mt-1 flex items-center animate-fade-in">
          <Info className="w-3 h-3 mr-1" />
          No speech detected. Please try again.
        </div>
      )}

      {error && !["unsupported", "not-allowed", "network", "no-speech"].includes(error) && (
        <div className="text-xs text-amber-400/80 mt-1 flex items-center animate-fade-in">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Speech unavailable ({error}). Please type manually.
        </div>
      )}
    </div>
  );
};

// --- Page Shell ---
export const ECPageShell: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const { mode } = useAccess();
  
  return (
    <div className={`min-h-screen bg-ec-darker text-ec-text font-sans selection:bg-ec-highlight selection:text-white ${className || ''}`}>
      {mode === AppMode.DEMO && (
        <div className="bg-orange-600 text-white text-xs font-bold text-center py-1 uppercase tracking-widest flex items-center justify-center gap-2">
           <FlaskConical className="w-3 h-3" /> Demo Mode Simulation
        </div>
      )}
      <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 animate-fade-in">
        {children}
      </div>
    </div>
  );
};

// --- Section Header ---
export const ECSectionHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="mb-10">
    <h1 className="text-3xl md:text-5xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-3 tracking-tight">{title}</h1>
    {subtitle && <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">{subtitle}</p>}
  </div>
);

// --- Tag ---
export const ECTag: React.FC<{ label: string }> = ({ label }) => (
  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-900/30 text-indigo-200 border border-indigo-500/30 shadow-sm">
    #{label}
  </span>
);

// --- Alert ---
interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const ECAlert: React.FC<AlertProps> = ({ variant = 'info', title, children, className }) => {
  const styles = {
    info: "bg-slate-800/80 border-slate-600 text-slate-300",
    success: "bg-emerald-900/20 border-emerald-800 text-emerald-200",
    warning: "bg-amber-900/20 border-amber-800 text-amber-200",
    error: "bg-red-900/20 border-red-800 text-red-200"
  };

  const icons = {
    info: Info,
    success: CheckCircle,
    warning: AlertTriangle,
    error: AlertCircle
  };

  const Icon = icons[variant];

  return (
    <div className={`border rounded-lg p-4 flex gap-3 ${styles[variant]} ${className || ''}`} role="alert">
      <Icon className="w-5 h-5 shrink-0 mt-0.5 opacity-80" />
      <div>
        {title && <h4 className="font-semibold mb-1">{title}</h4>}
        <div className="text-sm opacity-90">{children}</div>
      </div>
    </div>
  );
};

// --- Modal ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const ECModal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-ec-paper border border-slate-700 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in">
        <div className="flex justify-between items-center p-5 border-b border-slate-700/50">
          <h3 className="text-xl font-serif text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[80vh]">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- Slider Likert ---
interface SliderLikertProps {
  value?: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  labels?: { minLabel: string; maxLabel: string };
  disabled?: boolean;
}

export const ECSliderLikert: React.FC<SliderLikertProps> = ({ 
  value, onChange, min = 1, max = 5, labels, disabled 
}) => {
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className={`space-y-4 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="relative flex justify-between items-center px-2 py-4">
        <div className="absolute left-2 right-2 top-1/2 h-1 bg-slate-700 rounded-full -z-10" />
        
        {steps.map((step) => {
          const isSelected = value === step;
          const isFilled = value !== undefined && step <= value;
          
          return (
            <button
              key={step}
              type="button"
              onClick={() => onChange(step)}
              className={`
                relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
                ${isSelected 
                  ? 'bg-ec-accent text-white scale-110 shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10' 
                  : isFilled
                    ? 'bg-slate-600 text-slate-300 border-2 border-slate-600'
                    : 'bg-ec-paper border-2 border-slate-600 text-slate-500 hover:border-slate-500 hover:text-slate-300'
                }
              `}
              aria-label={`Rate ${step}`}
              aria-pressed={isSelected}
            >
              {step}
            </button>
          );
        })}
      </div>
      
      {labels && (
        <div className="flex justify-between text-xs text-slate-400 font-medium px-1">
          <span>{labels.minLabel}</span>
          <span>{labels.maxLabel}</span>
        </div>
      )}
    </div>
  );
};

// --- Accordion (Collapsible Section) ---
interface AccordionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export const ECAccordion: React.FC<AccordionProps> = ({ title, children, defaultOpen = false, className }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900/30 ${className || ''}`}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center px-6 py-4 text-left hover:bg-slate-800/30 transition-colors"
      >
        <h4 className="font-serif text-lg text-indigo-200">{title}</h4>
        {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
      </button>
      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-700/30 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
};

// --- Glossary Tooltip ---
interface GlossaryTooltipProps {
  term: string;
}

export const ECGlossaryTooltip: React.FC<GlossaryTooltipProps> = ({ term }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const definition = glossary[term];
  
  // If no definition, just render text
  if (!definition) return <span>{term}</span>;

  return (
    <span className="relative inline-block group">
      <button 
        className="text-indigo-300 border-b border-indigo-500/40 hover:text-indigo-200 hover:border-indigo-400 transition-colors cursor-help"
        onClick={() => setShowTooltip(!showTooltip)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {term}
      </button>
      
      {/* Tooltip */}
      <div className={`
        absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 border border-indigo-500/30 rounded-lg shadow-xl z-50 text-xs text-slate-300 pointer-events-none transition-all duration-200
        ${showTooltip ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
      `}>
        <div className="font-bold text-indigo-400 mb-1 flex items-center gap-1">
          <Book className="w-3 h-3" /> {term}
        </div>
        {definition}
        <div className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-b border-r border-indigo-500/30 rotate-45" />
      </div>
    </span>
  );
};
