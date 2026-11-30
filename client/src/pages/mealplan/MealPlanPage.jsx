// client/src/pages/mealplan/MealPlanPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearLocal,
  fetchMealPlan,
  removeSlot,
  saveMealPlan,
  selectIsDirty,
  selectMealPlan,
  setSlot,
  setSlotServings,
  setWeekStart,
} from '../../store/mealPlanSlice.js';
import { DAY_LABEL, MEAL_LABEL, formatDate } from '../../utils/format.js';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import RecipePickerModal from '../../components/mealplan/RecipePickerModal.jsx';
import WeekGrid from '../../components/mealplan/WeekGrid.jsx';

// Chuyển một ngày YYYY-MM-DD bất kỳ về ngày Thứ Hai của tuần đó
const toMondayDate = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMonday);
  return dt.toISOString().slice(0, 10);
};

const addDays = (dateStr, offset) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  return dt.toISOString().slice(0, 10);
};

const MealPlanPage = () => {
  const dispatch = useDispatch();
  const { weekStart, items, status, error } = useSelector(selectMealPlan);
  const dirty = useSelector(selectIsDirty);

  const [pickerTarget, setPickerTarget] = useState(null); // { day, meal }
  const [saveMessage, setSaveMessage] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [pendingWeek, setPendingWeek] = useState(null);

  useEffect(() => {
    dispatch(fetchMealPlan(weekStart));
  }, [dispatch, weekStart]);

  // Cảnh báo khi đóng/tải lại trang nếu thực đơn chưa lưu
  useEffect(() => {
    if (!dirty) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  const handleRequestWeekChange = (nextMonday) => {
    if (!nextMonday || nextMonday === weekStart) return;
    setSaveMessage('');
    if (dirty) {
      setPendingWeek(nextMonday);
      return;
    }
    dispatch(setWeekStart(nextMonday));
  };

  const handleOpenPicker = useCallback((day, meal) => {
    setPickerTarget({ day, meal });
  }, []);

  const handleRemoveSlot = useCallback(
    (day, meal) => {
      setSaveMessage('');
      dispatch(removeSlot({ day, meal }));
    },
    [dispatch]
  );

  const handleChangeServings = useCallback(
    (day, meal, servings) => {
      setSaveMessage('');
      dispatch(setSlotServings({ day, meal, servings }));
    },
    [dispatch]
  );

  const handleSelectRecipe = (recipe) => {
    if (!pickerTarget) return;
    setSaveMessage('');
    dispatch(setSlot({ ...pickerTarget, recipe }));
    setPickerTarget(null);
  };

  const handleSave = async () => {
    setSaveMessage('');
    const result = await dispatch(saveMealPlan());
    if (saveMealPlan.fulfilled.match(result)) {
      setSaveMessage('Đã lưu thực đơn tuần thành công.');
    }
  };

  const weekEnd = addDays(weekStart, 6);
  const isLoading = status === 'loading';
  const isSaving = status === 'saving';

  const slotLabel = pickerTarget
    ? `${DAY_LABEL[pickerTarget.day]} · Bữa ${MEAL_LABEL[pickerTarget.meal]}`
    : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleRequestWeekChange(addDays(weekStart, -7))}
          >
            ← Tuần trước
          </Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-medium">Tuần từ:</span>
            <input
              type="date"
              value={weekStart}
              onChange={(e) => {
                if (e.target.value) {
                  handleRequestWeekChange(toMondayDate(e.target.value));
                }
              }}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm dark:border-stone-600 dark:bg-stone-800"
            />
          </label>
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleRequestWeekChange(addDays(weekStart, 7))}
          >
            Tuần sau →
          </Button>
          <span className="text-xs text-stone-500">
            ({formatDate(weekStart)} – {formatDate(weekEnd)})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dirty && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              Có thay đổi chưa lưu
            </span>
          )}
          <Button
            type="button"
            variant="secondary"
            disabled={items.length === 0 || isSaving}
            onClick={() => setConfirmClearOpen(true)}
          >
            Xóa hết
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={isSaving}
            disabled={!dirty || isSaving}
            onClick={handleSave}
          >
            {isSaving ? 'Đang lưu...' : dirty ? 'Lưu thực đơn' : 'Đã lưu'}
          </Button>
        </div>
      </div>

      {status === 'failed' && error && <Alert type="error">{error}</Alert>}
      {saveMessage && (
        <Alert type="success" onClose={() => setSaveMessage('')}>
          {saveMessage}
        </Alert>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <WeekGrid
          items={items}
          onOpenPicker={handleOpenPicker}
          onRemove={handleRemoveSlot}
          onChangeServings={handleChangeServings}
        />
      )}

      <RecipePickerModal
        open={Boolean(pickerTarget)}
        slotLabel={slotLabel}
        onSelect={handleSelectRecipe}
        onClose={() => setPickerTarget(null)}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Xóa toàn bộ thực đơn?"
        message="Các món đã chọn trong tuần này sẽ bị xóa khỏi bảng (bấm Lưu thực đơn để cập nhật máy chủ)."
        confirmText="Xóa hết"
        onConfirm={() => {
          dispatch(clearLocal());
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(pendingWeek)}
        title="Chuyển tuần khác?"
        message="Bạn có thay đổi chưa lưu ở tuần hiện tại. Nếu chuyển tuần, thay đổi chưa lưu sẽ bị bỏ."
        confirmText="Chuyển tuần"
        onConfirm={() => {
          const target = pendingWeek;
          setPendingWeek(null);
          dispatch(setWeekStart(target));
        }}
        onCancel={() => setPendingWeek(null)}
      />
    </div>
  );
};

export default MealPlanPage;
