import { useId } from 'react';
import NumberStepper from './NumberStepper.jsx';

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
    className: `liquid-input ${error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : ''}`,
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
  } else if (as === 'stepper') {
    control = (
      <NumberStepper
        id={id}
        name={name}
        value={value}
        onChange={(nextVal) => onChange?.({ target: { name, value: nextVal } })}
        required={required}
        error={Boolean(error)}
        ariaLabel={label}
        ariaInvalid={Boolean(error)}
        ariaDescribedBy={error ? errorId : undefined}
        {...rest}
      />
    );
  } else {
    control = <input type={type} {...common} />;
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-stone-200">
        {label}
        {required && (
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {control}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;
