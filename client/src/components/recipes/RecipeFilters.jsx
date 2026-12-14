import { useEffect, useRef, useState } from 'react';
import { categoriesApi } from '../../api/categories.api.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import FormField from '../common/FormField.jsx';
import Button from '../common/Button.jsx';
import { DIFFICULTY_LABEL } from '../../utils/format.js';

const TIME_OPTIONS = [
  { value: '', label: 'Mọi thời gian' },
  { value: '15', label: 'Dưới 15 phút' },
  { value: '30', label: 'Dưới 30 phút' },
  { value: '60', label: 'Dưới 1 giờ' },
  { value: '120', label: 'Dưới 2 giờ' },
];
const RATING_OPTIONS = [
  { value: '', label: 'Mọi điểm' },
  { value: '3', label: 'Từ 3 sao' },
  { value: '4', label: 'Từ 4 sao' },
  { value: '4.5', label: 'Từ 4.5 sao' },
];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
  { value: 'time', label: 'Nấu nhanh nhất' },
];

const RecipeFilters = ({ values, onChange }) => {
  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const [q, setQ] = useState(values.q ?? '');
  const debouncedQ = useDebounce(q, 400);
  const lastPushed = useRef(values.q ?? '');

  useEffect(() => {
    if (debouncedQ !== lastPushed.current) {
      lastPushed.current = debouncedQ;
      onChange({ q: debouncedQ });
    }
  }, [debouncedQ, onChange]);

  useEffect(() => {
    if ((values.q ?? '') !== lastPushed.current) {
      lastPushed.current = values.q ?? '';
      setQ(values.q ?? '');
    }
  }, [values.q]);

  const selectedDifficulties = (values.difficulty ?? '').split(',').filter(Boolean);
  const toggleDifficulty = (d) => {
    const next = selectedDifficulties.includes(d)
      ? selectedDifficulties.filter((x) => x !== d)
      : [...selectedDifficulties, d];
    onChange({ difficulty: next.join(',') });
  };
  const categoryOptions = [
    { value: '', label: 'Tất cả loại món' },
    ...(categories ?? []).map((c) => ({ value: c._id, label: c.name })),
  ];

  return (
    <form
      role="search"
      aria-label="Bộ lọc công thức"
      onSubmit={(e) => e.preventDefault()}
      className="liquid-glass grid gap-4 rounded-[28px] p-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="sm:col-span-2 lg:col-span-4">
        <FormField
          label="Tìm theo tên món"
          name="q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ví dụ: canh, kho, trứng…"
        />
      </div>
      <FormField
        label="Loại món"
        name="categoryId"
        as="select"
        value={values.categoryId ?? ''}
        onChange={(e) => onChange({ categoryId: e.target.value })}
        options={categoryOptions}
      />
      <FormField
        label="Thời gian nấu"
        name="maxTime"
        as="select"
        value={values.maxTime ?? ''}
        onChange={(e) => onChange({ maxTime: e.target.value })}
        options={TIME_OPTIONS}
      />
      <FormField
        label="Điểm đánh giá"
        name="minRating"
        as="select"
        value={values.minRating ?? ''}
        onChange={(e) => onChange({ minRating: e.target.value })}
        options={RATING_OPTIONS}
      />
      <FormField
        label="Sắp xếp"
        name="sort"
        as="select"
        value={values.sort ?? 'newest'}
        onChange={(e) => onChange({ sort: e.target.value })}
        options={SORT_OPTIONS}
      />
      <fieldset className="sm:col-span-2 lg:col-span-3">
        <legend className="mb-2 text-sm font-semibold text-stone-800 dark:text-stone-200">Độ khó</legend>
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(DIFFICULTY_LABEL).map(([value, label]) => {
            const active = selectedDifficulties.includes(value);
            return (
              <label
                key={value}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'liquid-glass-pill text-stone-700 dark:text-stone-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleDifficulty(value)}
                  className="sr-only"
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="flex items-end justify-end">
        <Button
          variant="secondary"
          onClick={() => onChange({ q: '', categoryId: '', difficulty: '', maxTime: '', minRating: '', sort: '' })}
        >
          Xóa bộ lọc
        </Button>
      </div>
    </form>
  );
};

export default RecipeFilters;
