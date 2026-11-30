// client/src/components/common/FormField.jsx
import { useId } from 'react';

const CONTROL_CLASS =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-stone-800 ' +
  'focus:outline-none focus:ring-2 focus:ring-brand-500';

// Luôn render <label htmlFor> + control + thông báo lỗi
// as: 'input' | 'textarea' | 'select'; options (cho select): [{ value, label }]
const FormField = ({
  label,
  name,
  type = 'text',
  as = 'input',
  value,
  onChange,
  error,
  required = false,
  options = [],
  ...rest
}) => {
  const autoId = useId();
  const id = rest.id ?? autoId;
  const errorId = `${id}-error`;
  const common = {
    id,
    name,
    value,
    onChange,
    required,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    className: `${CONTROL_CLASS} ${error ? 'border-red-500' : 'border-stone-300 dark:border-stone-600'}`,
    ...rest,
  };

  let control;
  if (as === 'textarea') {
    control = <textarea rows={4} {...common} />;
  } else if (as === 'select') {
    control = (
      <select {...common}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = <input type={type} {...common} />;
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
      </label>
      {control}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;
