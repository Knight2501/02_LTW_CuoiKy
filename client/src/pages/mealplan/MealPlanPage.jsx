import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { recipesApi } from '../../api/recipes.api.js';
import {
  clearLocal,
  discardUnsaved,
  fetchMealPlan,
  removeSlot,
  saveMealPlan,
  selectMealPlan,
  setSlot,
  setSlotServings,
  setWeekStart,
} from '../../store/mealPlanSlice.js';
import useUnsavedChangesGuard from '../../hooks/useUnsavedChangesGuard.jsx';
import WeekGrid from '../../components/mealplan/WeekGrid.jsx';
import RecipePickerModal from '../../components/mealplan/RecipePickerModal.jsx';
import ImageLightboxModal from '../../components/common/ImageLightboxModal.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  TrashIcon,
  CalendarIcon,
  ShoppingBagIcon,
} from '../../components/icons/BepNhaIcons.jsx';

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
  const [picking, setPicking] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [pendingWeek, setPendingWeek] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState('');
  const [pickError, setPickError] = useState('');

  useEffect(() => {
    dispatch(fetchMealPlan(weekStart));
  }, [weekStart, dispatch]);

  useEffect(() => () => {
    dispatch(discardUnsaved());
  }, [dispatch]);

  const handleDiscard = useCallback(() => {
    dispatch(discardUnsaved());
    setNotice('');
  }, [dispatch]);

  const { UnsavedDialog } = useUnsavedChangesGuard({
    isDirty: dirty,
    onDiscard: handleDiscard,
    message: 'Bạn chưa bấm "Lưu thực đơn". Nếu rời khỏi trang này, toàn bộ thay đổi trên thực đơn tuần sẽ không được lưu.',
  });

  const goToWeek = (target) => (dirty ? setPendingWeek(target) : dispatch(setWeekStart(target)));

  const handlePick = useCallback((day, meal) => setPicking({ day, meal }), []);
  const handleRemove = useCallback((day, meal) => dispatch(removeSlot({ day, meal })), [dispatch]);
  const handleServings = useCallback((day, meal, servings) => dispatch(setSlotServings({ day, meal, servings })), [dispatch]);

  const handleSelect = async (summary) => {
    const slot = picking;
    setPicking(null);
    setPickError('');
    try {
      const { data: recipe } = await recipesApi.get(summary._id);
      dispatch(setSlot({ day: slot.day, meal: slot.meal, recipe }));
    } catch (err) {
      setPickError(err.message);
    }
  };

  const handleSave = async () => {
    setNotice('');
    const result = await dispatch(saveMealPlan());
    if (saveMealPlan.fulfilled.match(result)) setNotice('Đã lưu thực đơn tuần thành công!');
  };

  const handleClear = () => {
    setClearing(false);
    dispatch(clearLocal());
    setNotice('');
  };

  const saving = status === 'saving';
  const loading = status === 'loading';

  return (
    <div className="space-y-6">
      {/* Thanh điều khiển đầu trang rõ nét */}
      <div className="liquid-glass flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <CalendarIcon size={36} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
              Thực đơn tuần
            </h1>
            <p className="text-xs font-semibold text-stone-500 sm:text-sm dark:text-stone-400">
              Đã lên lịch <strong className="text-brand-600 dark:text-brand-300">{items.length}/21 bữa</strong> · Nhấn vào ảnh món để phóng to
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => goToWeek(shiftWeek(weekStart, -1))}>
            <ChevronLeftIcon size={15} />
            <span>Tuần trước</span>
          </Button>
          <span
            className="rounded-full bg-white/80 px-4 py-2 text-sm font-extrabold text-stone-800 shadow-xs ring-1 ring-stone-900/[0.07] dark:bg-white/[0.06] dark:text-stone-100 dark:ring-white/10"
            aria-live="polite"
          >
            {fmt(weekStart)} – {fmt(weekEnd(weekStart))}
          </span>
          <Button variant="secondary" onClick={() => goToWeek(shiftWeek(weekStart, 1))}>
            <span>Tuần sau</span>
            <ChevronRightIcon size={15} />
          </Button>
          {weekStart !== currentMonday() && (
            <Button variant="secondary" onClick={() => goToWeek(currentMonday())}>
              Tuần này
            </Button>
          )}
        </div>
      </div>

      {/* Thanh hành động nhanh luôn dễ thấy */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/meal-plan/shopping-list"
            className="liquid-glass-pill inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-emerald-700 dark:text-emerald-300"
          >
            <ShoppingBagIcon size={19} />
            <span>Xem danh sách đi chợ</span>
          </Link>
          <Button
            variant="danger"
            disabled={items.length === 0 || saving}
            onClick={() => setClearing(true)}
            className="min-h-[42px]"
          >
            <TrashIcon size={17} />
            <span>Xóa tuần này</span>
          </Button>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {dirty && (
            <Button
              variant="secondary"
              disabled={saving}
              onClick={handleDiscard}
              className="w-full min-h-[44px] sm:w-auto"
            >
              Hủy thay đổi
            </Button>
          )}
          <Button
            loading={saving}
            disabled={!dirty}
            onClick={handleSave}
            className="w-full min-w-[11rem] px-7 py-3 text-[15px] font-bold sm:w-auto"
          >
            Lưu thực đơn
          </Button>
        </div>
      </div>

      {dirty && <Alert type="info">Bạn có thay đổi chưa lưu — nhớ bấm "Lưu thực đơn" để lưu lại nhé.</Alert>}
      {notice && <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>}
      {status === 'failed' && error && <Alert type="error">{error}</Alert>}
      {pickError && <Alert type="error" onClose={() => setPickError('')}>{pickError}</Alert>}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : (
        <WeekGrid
          weekStart={weekStart}
          items={items}
          onPick={handlePick}
          onRemove={handleRemove}
          onServingsChange={handleServings}
          onPreviewImage={setPreviewImage}
        />
      )}

      <RecipePickerModal open={Boolean(picking)} onSelect={handleSelect} onClose={() => setPicking(null)} />
      <ImageLightboxModal image={previewImage} onClose={() => setPreviewImage(null)} />
      <ConfirmDialog
        open={clearing}
        title="Xóa toàn bộ món tuần này?"
        message='Các món trong tuần này sẽ được gỡ khỏi bản nháp. Bạn cần bấm "Lưu thực đơn" để áp dụng.'
        confirmText="Xóa tạm"
        onConfirm={handleClear}
        onCancel={() => setClearing(false)}
      />
      <ConfirmDialog
        open={Boolean(pendingWeek)}
        title="Thay đổi chưa được lưu"
        message="Bạn có thay đổi chưa lưu. Chuyển tuần sẽ hủy toàn bộ thay đổi này."
        confirmText="Bỏ thay đổi"
        onConfirm={() => {
          dispatch(setWeekStart(pendingWeek));
          setPendingWeek(null);
        }}
        onCancel={() => setPendingWeek(null)}
      />
      {UnsavedDialog}
    </div>
  );
};

export default MealPlanPage;
