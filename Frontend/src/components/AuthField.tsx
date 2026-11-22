import React from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

interface AuthFieldProps {
  id: string;
  name: string;
  label: string;
  type: React.HTMLInputTypeAttribute;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon: LucideIcon;
  isDarkMode: boolean;
  compact?: boolean;
  narrow?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  onForgotPassword?: () => void;
}

/** Same field semantics in the account page and the more compact dialog. */
export function AuthField({
  id, name, label, type, autoComplete, value, onChange, placeholder,
  icon: Icon, isDarkMode, compact = false, narrow = false,
  showPassword, onTogglePassword, onForgotPassword,
}: AuthFieldProps): React.JSX.Element {
  const styles = authFieldStyles({ compact, narrow, isDarkMode, onTogglePassword, onForgotPassword });
  const labelElement = <label htmlFor={id} className={styles.label}>{label}</label>;
  return (
    <div>
      {onForgotPassword ? (
        <div className={`flex items-center justify-between ${styles.margin}`}>
          {labelElement}
          <button type="button" onClick={onForgotPassword}
            className={styles.recovery}>
            Forgot password?
          </button>
        </div>
      ) : labelElement}
      <div className="relative">
        <Icon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input id={id} name={name} autoComplete={autoComplete} type={type} value={value}
          onChange={event => onChange(event.target.value)} placeholder={placeholder} required
          className={styles.input} />
        {onTogglePassword && (
          <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword} onClick={onTogglePassword}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

function authFieldStyles({ compact, narrow, isDarkMode, onTogglePassword, onForgotPassword }: Pick<AuthFieldProps,
  "compact" | "narrow" | "isDarkMode" | "onTogglePassword" | "onForgotPassword">) {
  const margin = compact ? "mb-1" : "mb-1.5";
  const dimensions = compact ? "py-2.5 rounded-xl" : "py-3 rounded-2xl";
  const fontSize = narrow ? "text-xs" : compact ? "text-xs sm:text-sm" : "text-sm";
  const padding = onTogglePassword ? "pr-10" : narrow ? "pr-3" : "pr-4";
  const colors = isDarkMode
    ? "bg-white/5 border-slate-700 text-white placeholder:text-slate-500"
    : "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400";
  return {
    margin,
    label: `text-xs font-bold text-slate-700 dark:text-slate-300 ${onForgotPassword ? "" : `block ${margin}`}`,
    recovery: `${compact ? "text-[11px]" : "text-xs"} text-teal-600 dark:text-teal-400 font-semibold hover:underline`,
    input: `w-full pl-10 ${padding} ${dimensions} ${fontSize} font-medium border transition-colors focus:outline-none focus:border-teal-500 ${colors}`,
  };
}
