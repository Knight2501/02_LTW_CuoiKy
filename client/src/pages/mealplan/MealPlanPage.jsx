// client/src/pages/mealplan/MealPlanPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { recipesApi } from '../../api/recipes.api.js';
import {
  clearLocal, fetchMealPlan, removeSlot, saveMealPlan, selectMealPlan, setSlot, setSlotServings, setWeekStart,
} from '../../store/mealPlanSlice.js';
import WeekGrid from '../../components/mealplan/WeekGrid.jsx';
import RecipePickerModal from '../../components/mealplan/RecipePickerModal.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const toDate = (s) => new Date(`${s}T00:00:00Z`);
const shiftWeek = (weekStart, weeks) => {
  const d = toDate(weekStart);
  d.setUTCDate(d.getUTCDate() + weeks * 7);
  return d.toISOString().slice(0, 10);
};
const currentMonday = () => {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
const weekEnd = (weekStart) => new Date(toDate(weekStart).getTime() + 6 * 86400000).toISOString().slice(0, 10);
const fmt = (s) => toDate(s).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

const MealPlanPage = () => {
  const dispatch = useDispatch();
  const { weekStart, items, status, error, dirty } = useSelector(selectMealPlan);
  const [picking, setPicking] = useState(null); // { day, meal }
  const [pendingWeek, setPendingWeek] = useState(null); // tuần muốn chuyển tới khi còn thay đổi chưa lưu
  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState('');
  const [pickError, setPickError] = useState('');

  // Tải thực đơn mỗi khi đổi tuần (không ghi đè khi đang có thay đổi chưa lưu, ví dụ vừa quay lại từ trang Đi chợ)
  useEffect(() => {
    if (!dirty) dispatch(fetchMealPlan(weekStart));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart, dispatch]);

  // Cảnh báo khi rời trang/đóng tab lúc còn thay đổi chưa lưu
  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const goToWeek = (target) => (dirty ? setPendingWeek(target) : dispatch(setWeekStart(target)));

  const handlePick = useCallback((day, meal) => setPicking({ day, meal }), []);
  const handleRemove = useCallback((day, meal) => dispatch(removeSlot({ day, meal })), [dispatch]);
  const handleServings = useCallback((day, meal, servings) => dispatch(setSlotServings({ day, meal, servings })), [dispatch]);

  const handleSelect = async (summary) => {
    const slot = picking;
    setPicking(null);
    setPickError('');
    try {
      const { data: recipe } = await recipesApi.get(summary._id); // cần ingredients để tính danh sách đi chợ
      dispatch(setSlot({ day: slot.day, meal: slot.meal, recipe }));
    } catch (err) {
      setPickError(err.message);
    }
  };

  const handleSave = async () => {
    setNotice('');
    const result = await dispatch(saveMealPlan());
    if (saveMealPlan.fulfilled.match(result)) setNotice('Đã lưu thực đơn');
  };

  const handleClear = async () => {
    setClearing(false);
    dispatch(clearLocal());
    const result = await dispatch(saveMealPlan());
    if (saveMealPlan.fulfilled.match(result)) setNotice('Đã xóa thực đơn của tuần này');
  };

  const saving = status === 'saving';
  const loading = status === 'loading';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Thực đơn tuần</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => goToWeek(shiftWeek(weekStart, -1))}>‹ Tuần trước</Button>
          <span className="min-w-[11rem] text-center text-sm font-medium" aria-live="polite">
            {fmt(weekStart)} – {fmt(weekEnd(weekStart))}
          </span>
          <Button variant="secondary" onClick={() => goToWeek(shiftWeek(weekStart, 1))}>Tuần sau ›</Button>
          {weekStart !== currentMonday() && <Button variant="secondary" onClick={() => goToWeek(currentMonday())}>Tuần này</Button>}
        </div>
      </div>

      {dirty && <Alert type="info">Bạn có thay đổi chưa lưu.</Alert>}
      {notice && <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>}
      {(status === 'failed' && error) && <Alert type="error">{error}</Alert>}
      {pickError && <Alert type="error" onClose={() => setPickError('')}>{pickError}</Alert>}

      {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
        <WeekGrid items={items} onPick={handlePick} onRemove={handleRemove} onServingsChange={handleServings} />
      )}

      <div className="flex flex-wrap gap-2">
        <Button loading={saving} disabled={!dirty} onClick={handleSave}>Lưu thực đơn</Button>
        <Button variant="danger" disabled={items.length === 0 || saving} onClick={() => setClearing(true)}>Xóa thực đơn tuần này</Button>
      </div>

      <RecipePickerModal open={Boolean(picking)} onSelect={handleSelect} onClose={() => setPicking(null)} />
      <ConfirmDialog open={clearing} title="Xóa thực đơn?" message="Toàn bộ món trong tuần này sẽ bị xóa." confirmText="Xóa" onConfirm={handleClear} onCancel={() => setClearing(false)} />
      <ConfirmDialog
        open={Boolean(pendingWeek)}
        title="Thay đổi chưa được lưu"
        message="Bạn có thay đổi chưa lưu. Chuyển tuần sẽ làm mất các thay đổi này."
        confirmText="Bỏ thay đổi"
        onConfirm={() => { dispatch(setWeekStart(pendingWeek)); setPendingWeek(null); }}
        onCancel={() => setPendingWeek(null)}
      />
    </div>
  );
};

export default MealPlanPage;
