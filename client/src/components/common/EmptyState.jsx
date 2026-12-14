import { PlateIcon } from '../icons/BepNhaIcons.jsx';

const EmptyState = ({ title, description, action }) => (
  <div className="liquid-glass animate-fade-up flex flex-col items-center rounded-[28px] px-6 py-14 text-center">
    <PlateIcon size={54} className="mb-3 opacity-90" />
    <p className="text-lg font-extrabold text-stone-800 dark:text-stone-100">{title}</p>
    {description && (
      <p className="mt-1.5 max-w-md text-sm text-stone-500 dark:text-stone-400">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
