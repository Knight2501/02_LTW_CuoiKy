import MealSlot from './MealSlot.jsx';
import { DAY_LABEL, MEAL_LABEL } from '../../utils/format.js';

const MEALS = Object.keys(MEAL_LABEL);

const getDateForDay = (weekStart, offsetDays) => {
  if (!weekStart) return null;
  const d = new Date(`${weekStart}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() + offsetDays);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const iso = d.toISOString().slice(0, 10);
  return { label: `${dd}/${mm}`, iso };
};

const getTodayVietnamIso = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());
  return parts;
};

const WeekGrid = ({ weekStart, items = [], onPick, onRemove, onServingsChange, onPreviewImage }) => {
  const find = (day, meal) => items.find((i) => i.day === day && i.meal === meal);
  const todayIso = getTodayVietnamIso();

  return (
    <div className="space-y-5">
      {DAY_LABEL.map((dayLabel, day) => {
        const dayInfo = getDateForDay(weekStart, day);
        const isToday = dayInfo?.iso === todayIso;
        const plannedCount = MEALS.filter((m) => Boolean(find(day, m))).length;

        return (
          <section
            key={dayLabel}
            aria-label={dayLabel}
            className={`liquid-glass rounded-3xl p-4 sm:p-5 ${
              isToday ? 'ring-2 ring-brand-500/40 dark:ring-brand-400/40' : ''
            }`}
          >
            {/* Thanh tiêu đề từng ngày */}
            <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-900/[0.07] pb-3 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/12 text-sm font-extrabold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                  {day === 6 ? 'CN' : `T${day + 2}`}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
                      {dayLabel}
                    </h2>
                    {isToday && (
                      <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Hôm nay
                      </span>
                    )}
                  </div>
                  {dayInfo && (
                    <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
                      Ngày {dayInfo.label}
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  plannedCount === 3
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                    : plannedCount > 0
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                      : 'bg-stone-200/75 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                }`}
              >
                {plannedCount}/3 bữa đã chọn
              </span>
            </header>

            {/* 3 ô bữa ăn rộng rãi */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {MEALS.map((meal) => (
                <MealSlot
                  key={meal}
                  day={day}
                  meal={meal}
                  item={find(day, meal)}
                  onPick={onPick}
                  onRemove={onRemove}
                  onServingsChange={onServingsChange}
                  onPreviewImage={onPreviewImage}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default WeekGrid;
