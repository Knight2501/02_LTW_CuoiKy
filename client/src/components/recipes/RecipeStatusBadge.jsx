// client/src/components/recipes/RecipeStatusBadge.jsx
const STATUS = {
  pending: { label: 'Chờ duyệt', className: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200' },
  approved: { label: 'Đã duyệt', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
  rejected: { label: 'Bị từ chối', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
};

const RecipeStatusBadge = ({ status }) => {
  const { label, className } = STATUS[status] ?? { label: status, className: 'bg-stone-100 text-stone-700' };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>{label}</span>;
};

export default RecipeStatusBadge;
