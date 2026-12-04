// client/src/components/recipes/RecipeStatusBadge.jsx
const STATUS = {
  pending: { label: 'Chờ duyệt', className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  approved: { label: 'Đã duyệt', className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300' },
  rejected: { label: 'Bị từ chối', className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' },
};

const RecipeStatusBadge = ({ status }) => {
  const item = STATUS[status] ?? { label: 'Không xác định', className: 'bg-stone-100 text-stone-700' };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.className}`}>{item.label}</span>;
};

export default RecipeStatusBadge;
