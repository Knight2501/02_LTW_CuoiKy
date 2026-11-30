// client/src/components/common/EmptyState.jsx
// action: ReactNode (vd một <Button> hoặc <Link>)
const EmptyState = ({ title, description, action }) => (
  <div className="py-16 text-center">
    <p className="text-lg font-semibold">{title}</p>
    {description && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
