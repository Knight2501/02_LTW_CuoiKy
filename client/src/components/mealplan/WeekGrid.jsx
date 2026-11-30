// client/src/components/mealplan/WeekGrid.jsx
import { DAY_LABEL, MEAL_LABEL } from '../../utils/format.js';
import MealSlot from './MealSlot.jsx';

const MEAL_KEYS = Object.keys(MEAL_LABEL);

const WeekGrid = ({ items = [], onOpenPicker, onRemove, onChangeServings }) => {
  const findSlot = (day, meal) =>
    items.find((item) => item.day === day && item.meal === meal);

  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-700">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">Bảng thực đơn 7 ngày trong tuần</caption>
        <thead>
          <tr className="bg-stone-50 dark:bg-stone-800">
            <th scope="col" className="w-32 p-3 text-left font-semibold">
              Ngày
            </th>
            {MEAL_KEYS.map((mealKey) => (
              <th key={mealKey} scope="col" className="p-3 text-left font-semibold">
                {MEAL_LABEL[mealKey]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAY_LABEL.map((dayLabel, day) => (
            <tr key={dayLabel} className="border-t border-stone-200 dark:border-stone-700">
              <th scope="row" className="p-3 text-left align-top font-semibold">
                {dayLabel}
              </th>
              {MEAL_KEYS.map((mealKey) => (
                <td key={mealKey} className="w-[30%] p-2.5 align-top">
                  <MealSlot
                    day={day}
                    meal={mealKey}
                    dayLabel={dayLabel}
                    mealLabel={MEAL_LABEL[mealKey]}
                    item={findSlot(day, mealKey)}
                    onOpenPicker={onOpenPicker}
                    onRemove={onRemove}
                    onChangeServings={onChangeServings}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default WeekGrid;
