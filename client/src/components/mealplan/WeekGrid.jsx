// client/src/components/mealplan/WeekGrid.jsx
import MealSlot from './MealSlot.jsx';
import { DAY_LABEL, MEAL_LABEL } from '../../utils/format.js';

const MEALS = Object.keys(MEAL_LABEL); // breakfast, lunch, dinner

// 7 ngày × 3 bữa sinh từ DAY_LABEL / MEAL_LABEL
const WeekGrid = ({ items = [], onPick, onRemove, onServingsChange }) => {
  const find = (day, meal) => items.find((i) => i.day === day && i.meal === meal);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] border-separate border-spacing-2 text-left">
        <caption className="sr-only">Thực đơn 7 ngày, 3 bữa mỗi ngày</caption>
        <thead>
          <tr>
            <th scope="col" className="w-24 text-sm font-semibold">Ngày</th>
            {MEALS.map((meal) => (
              <th key={meal} scope="col" className="text-sm font-semibold">{MEAL_LABEL[meal]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAY_LABEL.map((dayLabel, day) => (
            <tr key={dayLabel}>
              <th scope="row" className="align-top text-sm font-semibold">{dayLabel}</th>
              {MEALS.map((meal) => (
                <td key={meal} className="align-top">
                  <MealSlot day={day} meal={meal} item={find(day, meal)} onPick={onPick} onRemove={onRemove} onServingsChange={onServingsChange} />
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
