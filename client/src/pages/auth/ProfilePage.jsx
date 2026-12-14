import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { usersApi } from '../../api/users.api.js';
import { uploadsApi } from '../../api/uploads.api.js';
import { roleRequestsApi } from '../../api/roleRequests.api.js';
import useUnsavedChangesGuard from '../../hooks/useUnsavedChangesGuard.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import UserAvatar, { AVATAR_PRESETS } from '../../components/common/UserAvatar.jsx';
import ImageCropModal from '../../components/common/ImageCropModal.jsx';
import RoleManagementPanel from '../../components/common/RoleManagementPanel.jsx';
import SlidingPillGroup from '../../components/common/SlidingPillGroup.jsx';
import { formatDate } from '../../utils/format.js';
import {
  UserIcon,
  CameraIcon,
  ShieldAdminIcon,
  KeyLockIcon,
  HeartIcon,
  ChefHatIcon,
  CalendarIcon,
  CheckShieldIcon,
  EyeIcon,
} from '../../components/icons/BepNhaIcons.jsx';

const ROLE_LABEL = { member: 'Thành viên', admin: 'Quản trị viên' };
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_AVATAR_BYTES = 10 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

const TABS = [
  { id: 'info', label: 'Thông tin tài khoản', Icon: UserIcon },
  { id: 'avatar', label: 'Đổi ảnh đại diện', Icon: CameraIcon },
  { id: 'role', label: 'Đổi vai trò', Icon: ShieldAdminIcon },
  { id: 'password', label: 'Đổi mật khẩu', Icon: KeyLockIcon },
];

const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: 'bg-stone-300' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  const levels = [
    { label: 'Còn quá ngắn', color: 'bg-rose-500' },
    { label: 'Yếu', color: 'bg-orange-500' },
    { label: 'Trung bình', color: 'bg-amber-400' },
    { label: 'Khá mạnh', color: 'bg-lime-500' },
    { label: 'Rất mạnh', color: 'bg-emerald-500' },
  ];
  return { score, ...levels[score] };
};

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = ['info', 'avatar', 'role', 'password'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'info';

  const [name, setName] = useState(user.name);
  const [infoError, setInfoError] = useState('');
  const [nameFieldError, setNameFieldError] = useState('');
  const [infoSuccess, setInfoSuccess] = useState('');
  const [savingInfo, setSavingInfo] = useState(false);

  const fileInputRef = useRef(null);
  const [cropFile, setCropFile] = useState(null);
  const [draftAvatar, setDraftAvatar] = useState(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [avatarSuccess, setAvatarSuccess] = useState('');

  const [pendingTab, setPendingTab] = useState(null);

  const [pendingRoleCount, setPendingRoleCount] = useState(0);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [pwFieldErrors, setPwFieldErrors] = useState({});
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    setName(user.name);
  }, [user.name]);

  useEffect(() => {
    const url = draftAvatar?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [draftAvatar?.previewUrl]);

  const infoDirty = name !== user.name;
  const avatarDirty = Boolean(draftAvatar);
  const pwDirty = Boolean(pwForm.currentPassword || pwForm.newPassword || pwForm.confirmPassword);
  const hasUnsaved = infoDirty || avatarDirty || pwDirty;

  const discardAllDrafts = useCallback(() => {
    setName(user.name);
    setNameFieldError('');
    setInfoError('');
    setDraftAvatar(null);
    setAvatarError('');
    setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPwFieldErrors({});
    setPwError('');
  }, [user.name]);

  const { UnsavedDialog } = useUnsavedChangesGuard({
    isDirty: hasUnsaved,
    onDiscard: discardAllDrafts,
    message: 'Bạn có thay đổi trong tài khoản chưa bấm Lưu. Nếu rời khỏi trang này, toàn bộ thay đổi sẽ không được lưu.',
  });

  useEffect(() => {
    if (user.role !== 'admin') {
      setPendingRoleCount(0);
      return undefined;
    }
    let cancelled = false;
    roleRequestsApi
      .adminList({ status: 'pending' })
      .then((res) => {
        if (!cancelled) setPendingRoleCount(res.meta?.pendingCount ?? 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user.role]);

  const applyTabSwitch = (id) => {
    setSearchParams(id === 'info' ? {} : { tab: id }, { replace: true });
  };

  const switchTab = (id) => {
    if (id === activeTab) return;
    if (hasUnsaved) {
      setPendingTab(id);
      return;
    }
    applyTabSwitch(id);
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    setInfoError('');
    setInfoSuccess('');
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      setNameFieldError('Tên từ 2 đến 60 ký tự');
      return;
    }
    setNameFieldError('');
    setSavingInfo(true);
    try {
      const { data } = await usersApi.updateMe({ name: trimmed });
      updateUser(data.user);
      setName(data.user.name);
      setInfoSuccess('Đã cập nhật tên hiển thị thành công!');
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setNameFieldError(err.details?.find((d) => d.field === 'name')?.message ?? '');
      setInfoError(err.message);
    } finally {
      setSavingInfo(false);
    }
  };

  const selectDraftAvatarPreset = (preset) => {
    setAvatarError('');
    setAvatarSuccess('');
    if ((user.avatarUrl ?? '') === preset.key) {
      setDraftAvatar(null);
    } else {
      setDraftAvatar({ type: 'preset', avatarUrl: preset.key, label: preset.label });
    }
  };

  const selectDraftAvatarReset = () => {
    setAvatarError('');
    setAvatarSuccess('');
    if (!user.avatarUrl) {
      setDraftAvatar(null);
    } else {
      setDraftAvatar({ type: 'reset', avatarUrl: '' });
    }
  };

  const handleSelectAvatarFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type)) {
      setAvatarError('Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc WEBP');
      return;
    }
    if (file.size > MAX_RAW_AVATAR_BYTES) {
      setAvatarError('Ảnh gốc quá lớn (tối đa 10 MB)');
      return;
    }
    setAvatarError('');
    setAvatarSuccess('');
    setCropFile(file);
  };

  const handleCroppedAvatar = (croppedFile) => {
    setCropFile(null);
    if (croppedFile.size > MAX_UPLOAD_BYTES) {
      setAvatarError('Ảnh sau khi cắt vẫn vượt quá 2 MB, vui lòng chọn vùng cắt nhỏ hơn');
      return;
    }
    setAvatarError('');
    setAvatarSuccess('');
    setDraftAvatar({
      type: 'file',
      file: croppedFile,
      previewUrl: URL.createObjectURL(croppedFile),
      avatarUrl: '',
    });
  };

  const handleSaveAvatar = async () => {
    if (!draftAvatar) return;
    setAvatarError('');
    setAvatarSuccess('');
    setAvatarBusy(true);
    try {
      let nextUrl = draftAvatar.avatarUrl ?? '';
      if (draftAvatar.type === 'file' && draftAvatar.file) {
        const uploaded = await uploadsApi.uploadImage(draftAvatar.file);
        nextUrl = uploaded.data.url;
      }
      const { data } = await usersApi.updateMe({ avatarUrl: nextUrl });
      updateUser(data.user);
      setDraftAvatar(null);
      if (draftAvatar.type === 'file') {
        setAvatarSuccess('Đã lưu ảnh đại diện mới!');
      } else if (draftAvatar.type === 'reset') {
        setAvatarSuccess('Đã đặt lại về avatar chữ cái mặc định!');
      } else {
        setAvatarSuccess(`Đã lưu avatar "${draftAvatar.label}"!`);
      }
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setAvatarError(err.details?.[0]?.message ?? err.message);
    } finally {
      setAvatarBusy(false);
    }
  };

  const previewAvatarUrl = draftAvatar
    ? draftAvatar.type === 'file'
      ? draftAvatar.previewUrl
      : draftAvatar.avatarUrl
    : user.avatarUrl;
  const previewUser = draftAvatar ? { ...user, avatarUrl: previewAvatarUrl } : user;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    const nextErr = {};
    if (!pwForm.currentPassword) nextErr.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    if (pwForm.newPassword.length < 8 || pwForm.newPassword.length > 100) {
      nextErr.newPassword = 'Mật khẩu mới từ 8 đến 100 ký tự';
    } else if (pwForm.newPassword === pwForm.currentPassword) {
      nextErr.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại';
    }
    if (pwForm.confirmPassword !== pwForm.newPassword) {
      nextErr.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }
    setPwFieldErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setSavingPw(true);
    try {
      const res = await usersApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwSuccess(res.data?.message ?? 'Đổi mật khẩu thành công!');
    } catch (err) {
      const fieldMap = (err.details ?? []).reduce((acc, d) => ({ ...acc, [d.field]: d.message }), {});
      setPwFieldErrors(fieldMap);
      setPwError(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const strength = getPasswordStrength(pwForm.newPassword);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Thẻ đầu trang hồ sơ kính lỏng */}
      <section className="liquid-glass animate-fade-up relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <UserAvatar user={previewUser} size="xl" />
            {avatarDirty && (
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                Chưa lưu
              </span>
            )}
            <button
              type="button"
              onClick={() => switchTab('avatar')}
              aria-label="Đổi ảnh đại diện"
              title="Đổi ảnh đại diện"
              className="liquid-glass-pill absolute -bottom-1 -right-1 inline-flex h-10 w-10 items-center justify-center rounded-full shadow-md"
            >
              <CameraIcon size={22} />
            </button>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-50">
                {user.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-3 py-0.5 text-xs font-bold text-brand-700 dark:bg-brand-500/25 dark:text-brand-200">
                <CheckShieldIcon size={15} />
                {ROLE_LABEL[user.role] ?? user.role}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-stone-600 dark:text-stone-300">{user.email}</p>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              Tham gia Bếp Nhà từ ngày {formatDate(user.createdAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Thanh chuyển tab lướt mượt: [Thông tin tài khoản] [Đổi ảnh đại diện] [Đổi vai trò] [Đổi mật khẩu] */}
      <SlidingPillGroup
        role="tablist"
        aria-label="Quản lý tài khoản"
        variant="brand"
        activeKey={activeTab}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(id)}
              className={`relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
                active
                  ? 'text-white'
                  : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
              {id === 'role' && pendingRoleCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
                  {pendingRoleCount}
                </span>
              )}
            </button>
          );
        })}
      </SlidingPillGroup>

      {/* TAB 1: THÔNG TIN TÀI KHOẢN */}
      {activeTab === 'info' && (
        <div key="tab-info" className="animate-tab-glide grid gap-6 md:grid-cols-5">
          <form
            onSubmit={handleSaveName}
            noValidate
            className="liquid-glass space-y-4 rounded-3xl p-6 md:col-span-3"
          >
            <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">Cập nhật thông tin</h2>
            <FormField
              label="Tên hiển thị"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={nameFieldError}
              required
            />
            <div>
              <span className="mb-1 block text-sm font-semibold text-stone-700 dark:text-stone-300">Email đăng nhập</span>
              <div className="rounded-xl border border-stone-200/80 bg-stone-100/70 px-4 py-2.5 text-sm text-stone-500 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-400">
                {user.email}
              </div>
            </div>
            {infoError && <Alert type="error">{infoError}</Alert>}
            {infoSuccess && (
              <Alert type="success" onClose={() => setInfoSuccess('')}>
                {infoSuccess}
              </Alert>
            )}
            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              {infoDirty && (
                <Button
                  variant="secondary"
                  disabled={savingInfo}
                  onClick={() => {
                    setName(user.name);
                    setNameFieldError('');
                    setInfoError('');
                  }}
                  className="w-full min-h-[44px] sm:w-auto"
                >
                  Hủy thay đổi
                </Button>
              )}
              <Button
                type="submit"
                loading={savingInfo}
                disabled={!infoDirty}
                className="w-full min-w-[10.5rem] px-7 py-3 text-[15px] font-bold sm:w-auto"
              >
                Lưu thay đổi
              </Button>
            </div>
          </form>

          <div className="liquid-glass space-y-3 rounded-3xl p-6 md:col-span-2">
            <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">Lối tắt nhanh</h2>
            <div className="space-y-2">
              <Link
                to="/favorites"
                className="liquid-glass-pill flex items-center gap-3 rounded-2xl p-3 text-sm font-bold text-stone-800 dark:text-stone-100"
              >
                <HeartIcon size={24} filled />
                <span>Món ăn yêu thích</span>
              </Link>
              <Link
                to="/my-recipes"
                className="liquid-glass-pill flex items-center gap-3 rounded-2xl p-3 text-sm font-bold text-stone-800 dark:text-stone-100"
              >
                <ChefHatIcon size={24} />
                <span>Công thức đã đăng</span>
              </Link>
              <Link
                to="/meal-plan"
                className="liquid-glass-pill flex items-center gap-3 rounded-2xl p-3 text-sm font-bold text-stone-800 dark:text-stone-100"
              >
                <CalendarIcon size={24} />
                <span>Thực đơn tuần của tôi</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ĐỔI ẢNH ĐẠI DIỆN (HỖ TRỢ CẮT ẢNH TRỰC QUAN) */}
      {activeTab === 'avatar' && (
        <section key="tab-avatar" className="liquid-glass animate-tab-glide space-y-6 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                Tải &amp; cắt ảnh đại diện từ máy
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Chọn ảnh JPG, PNG hoặc WEBP — bạn có thể kéo khung cắt, phóng to thu nhỏ hoặc xoay ảnh theo ý thích trước khi lưu.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_MIME.join(',')}
                onChange={handleSelectAvatarFile}
                className="sr-only"
                aria-label="Chọn ảnh đại diện từ máy"
              />
              <Button
                variant="secondary"
                disabled={avatarBusy}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-4 py-2.5"
              >
                <CameraIcon size={18} />
                <span>Chọn &amp; cắt ảnh</span>
              </Button>
              {previewAvatarUrl && (
                <Button
                  variant="secondary"
                  disabled={avatarBusy}
                  onClick={selectDraftAvatarReset}
                  className="min-h-[42px] px-4 py-2.5"
                >
                  Dùng chữ cái
                </Button>
              )}
            </div>
          </div>

          {avatarDirty && (
            <Alert type="info">
              Bạn đang xem trước ảnh đại diện mới — nhớ bấm <strong>“Lưu thay đổi”</strong> bên dưới để lưu lại.
            </Alert>
          )}
          {avatarError && (
            <Alert type="error" onClose={() => setAvatarError('')}>
              {avatarError}
            </Alert>
          )}
          {avatarSuccess && (
            <Alert type="success" onClose={() => setAvatarSuccess('')}>
              {avatarSuccess}
            </Alert>
          )}

          <div className="border-t border-stone-900/[0.07] pt-5 dark:border-white/[0.08]">
            <h3 className="mb-3 text-sm font-extrabold text-stone-800 dark:text-stone-100">
              Hoặc chọn nhanh bộ Avatar Bếp Nhà
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATAR_PRESETS.map((preset) => {
                const PresetIcon = preset.Icon;
                const selected = previewAvatarUrl === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => selectDraftAvatarPreset(preset)}
                    className={`group flex flex-col items-center gap-2 rounded-2xl p-4 transition-all duration-200 ${
                      selected
                        ? 'bg-brand-50 ring-2 ring-brand-500 shadow-sm dark:bg-brand-500/20 dark:ring-brand-400'
                        : 'liquid-glass-pill'
                    }`}
                  >
                    <span
                      className={`relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${preset.bg} shadow-sm ring-2 ring-white/85 transition-transform duration-300 group-hover:scale-105`}
                    >
                      <PresetIcon size={36} className="relative z-10" />
                    </span>
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-100">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-stone-900/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-end dark:border-white/[0.08]">
            {avatarDirty && (
              <Button
                variant="secondary"
                disabled={avatarBusy}
                onClick={() => {
                  setDraftAvatar(null);
                  setAvatarError('');
                }}
                className="w-full min-h-[44px] px-5 py-2.5 sm:w-auto"
              >
                Hủy thay đổi
              </Button>
            )}
            <Button
              loading={avatarBusy}
              disabled={!avatarDirty}
              onClick={handleSaveAvatar}
              className="w-full min-w-[11.5rem] px-7 py-3 text-[15px] font-bold sm:w-auto sm:px-8 sm:py-3.5 sm:text-base"
            >
              Lưu thay đổi
            </Button>
          </div>
        </section>
      )}

      {/* TAB 3: ĐỔI VAI TRÒ (NẰM NGAY BÊN TRÁI ĐỔI MẬT KHẨU) */}
      {activeTab === 'role' && (
        <div key="tab-role" className="animate-tab-glide">
          <RoleManagementPanel onPendingCountChange={setPendingRoleCount} />
        </div>
      )}

      {/* TAB 4: ĐỔI MẬT KHẨU */}
      {activeTab === 'password' && (
        <form
          key="tab-password"
          onSubmit={handleChangePassword}
          noValidate
          className="liquid-glass animate-tab-glide max-w-xl space-y-4 rounded-3xl p-6 sm:p-8"
        >
          <div>
            <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">Đổi mật khẩu tài khoản</h2>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Nên dùng mật khẩu từ 8 ký tự trở lên kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.
            </p>
          </div>

          {[
            {
              key: 'currentPassword',
              toggle: 'current',
              label: 'Mật khẩu hiện tại',
              autoComplete: 'current-password',
            },
            {
              key: 'newPassword',
              toggle: 'next',
              label: 'Mật khẩu mới',
              autoComplete: 'new-password',
            },
            {
              key: 'confirmPassword',
              toggle: 'confirm',
              label: 'Xác nhận mật khẩu mới',
              autoComplete: 'new-password',
            },
          ].map((field) => (
            <div key={field.key}>
              <label htmlFor={field.key} className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-stone-200">
                {field.label} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id={field.key}
                  name={field.key}
                  type={showPw[field.toggle] ? 'text' : 'password'}
                  autoComplete={field.autoComplete}
                  value={pwForm[field.key]}
                  onChange={(e) => {
                    setPwForm((f) => ({ ...f, [field.key]: e.target.value }));
                    setPwFieldErrors((err) => ({ ...err, [field.key]: '' }));
                  }}
                  className={`liquid-input pr-11 ${pwFieldErrors[field.key] ? 'border-rose-500 focus:ring-rose-500/20' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => ({ ...s, [field.toggle]: !s[field.toggle] }))}
                  aria-label={showPw[field.toggle] ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition hover:text-brand-600 dark:hover:text-brand-300"
                >
                  <EyeIcon size={20} off={showPw[field.toggle]} />
                </button>
              </div>
              {pwFieldErrors[field.key] && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {pwFieldErrors[field.key]}
                </p>
              )}

              {field.key === 'newPassword' && pwForm.newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                          strength.score >= step ? strength.color : 'bg-stone-200 dark:bg-stone-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                    Độ mạnh: <span className="text-stone-800 dark:text-stone-200">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>
          ))}

          {pwError && <Alert type="error">{pwError}</Alert>}
          {pwSuccess && (
            <Alert type="success" onClose={() => setPwSuccess('')}>
              {pwSuccess}
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            {pwDirty && (
              <Button
                variant="secondary"
                disabled={savingPw}
                onClick={() => {
                  setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  setPwFieldErrors({});
                  setPwError('');
                }}
                className="w-full min-h-[44px] sm:w-auto"
              >
                Hủy
              </Button>
            )}
            <Button
              type="submit"
              loading={savingPw}
              disabled={!pwDirty}
              className="w-full min-w-[11.5rem] px-7 py-3 text-[15px] font-bold sm:w-auto"
            >
              <KeyLockIcon size={18} />
              <span>Lưu mật khẩu</span>
            </Button>
          </div>
        </form>
      )}

      {/* Trình cắt ảnh đại diện */}
      <ImageCropModal
        file={cropFile}
        title="Cắt ảnh đại diện"
        circular
        defaultAspect="1:1"
        maxOutputSize={600}
        onConfirm={handleCroppedAvatar}
        onCancel={() => setCropFile(null)}
      />

      {/* Xác nhận khi chuyển tab mà còn thay đổi chưa bấm Lưu */}
      <ConfirmDialog
        open={Boolean(pendingTab)}
        title="Thay đổi chưa được lưu"
        message="Bạn chưa bấm Lưu thay đổi. Chuyển sang mục khác sẽ hủy các chỉnh sửa chưa lưu."
        confirmText="Chuyển mục (không lưu)"
        cancelText="Ở lại"
        onConfirm={() => {
          const target = pendingTab;
          setPendingTab(null);
          discardAllDrafts();
          if (target) applyTabSwitch(target);
        }}
        onCancel={() => setPendingTab(null)}
      />

      {UnsavedDialog}
    </div>
  );
};

export default ProfilePage;
