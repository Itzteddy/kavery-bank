import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const FormInput: React.FC<FormInputProps> = ({ label, error, icon, className = '', ...props }) => (
  <div className="mb-4">
    <label className="label">{label}</label>
    <div className="relative">
      {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>}
      <input className={`input-field ${icon ? 'pl-10' : ''} ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`} {...props} />
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export const PasswordInput: React.FC<FormInputProps & { showToggle?: boolean }> = ({ label, error, ...props }) => {
  const [show, setShow] = React.useState(false);
  return (
    <div className="mb-4">
      <label className="label">{label}</label>
      <div className="relative">
        <input type={show ? 'text' : 'password'} className={`input-field pr-10 ${error ? 'border-red-500 focus:ring-red-500' : ''}`} {...props} />
        <button type="button" onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          {show ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" /></svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          )}
        </button>
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export const SelectInput: React.FC<{ label: string; options: { value: string; label: string }[]; error?: string; } & React.SelectHTMLAttributes<HTMLSelectElement>> = ({ label, options, error, className = '', ...props }) => (
  <div className="mb-4">
    <label className="label">{label}</label>
    <select className={`input-field ${error ? 'border-red-500' : ''} ${className}`} {...props}>
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export const TextAreaInput: React.FC<{ label: string; error?: string; } & React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ label, error, className = '', ...props }) => (
  <div className="mb-4">
    <label className="label">{label}</label>
    <textarea className={`input-field resize-none ${error ? 'border-red-500' : ''} ${className}`} rows={3} {...props} />
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);
