import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { roleRequestsApi } from '../../api/roleRequests.api.js';
import Button from './Button.jsx';
import Alert from './Alert.jsx';
import Spinner from './Spinner.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import UserAvatar from './UserAvatar.jsx';
import SlidingPillGroup from './SlidingPillGroup.jsx';
import { formatDate } from '../../utils/format.js';
import {
  ShieldAdminIcon,
  UserIcon,
} from '../icons/BepNhaIcons.jsx';

const STATUS_BADGE = {
  pending: {
    label: 'Đang chờ duyệt',
    cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  },
  approved: {
    label: 'Đã chấp nhận',
    cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
  },
  rejected: {
    label: 'Đã từ chối',
    cls: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
  },
};

const ADMIN_TABS = [
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Đã từ chối' },
];

const RoleManagementPanel = ({ adminOnlyView = false, onPendingCountChange }) => {
  const { user, isAdmin, updateUser, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [myRequests, setMyRequests] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [adminCount, setAdminCount] = useState(1);

  const [selectedRole, setSelectedRole] = useState('admin');
  const [reason, setReason] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);

  const [adminTab, setAdminTab] = useState('pending');
  const [incoming, setIncoming] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const [confirmDemote, setConfirmDemote] = useState(false);
  const [demoting, setDemoting] = useState(false);

  const [notice, setNotice] = useState({ type: 'success', text: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const latestUser = await refreshUser();
      const effectiveIsAdmin = (latestUser?.role ?? user?.role) === 'admin';

      const mineRes = await roleRequestsApi.mine();
      setMyRequests(mineRes.data?.requests ?? []);
      setAdmins(mineRes.data?.admins ?? []);
      setAdminCount(mineRes.data?.adminCount ?? 1);

      if (effectiveIsAdmin) {
        const listRes = await roleRequestsApi.adminList({ status: adminTab });
        setIncoming(listRes.data ?? []);
        const count = listRes.meta?.pendingCount ?? 0;
        setPendingCount(count);
        onPendingCountChange?.(count);
      } else {
        setIncoming([]);
        setPendingCount(0);
        onPendingCountChange?.(0);
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [adminTab, refreshUser, user?.role, onPendingCountChange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activePendingRequest = myRequests.find((r) => r.status === 'pending');

  const handleRequestAdmin = async (e) => {
    e.preventDefault();
    setNotice({ type: 'success', text: '' });
    if (selectedRole !== 'admin') {
      setNotice({ type: 'info', text: 'Bạn hiện đang là Thành viên.' });
      return;
    }
    setSubmittingReq(true);
    try {
      await roleRequestsApi.create({ reason: reason.trim() });
      setReason('');
      setNotice({
        type: 'success',
        text: `Đã gửi yêu cầu nâng lên Quản trị viên tới ${adminCount > 1 ? `toàn bộ ${adminCount} Admin hiện tại` : 'Admin hiện tại'}!`,
      });
      await loadData();
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleCancelRequest = async (id) => {
    setBusyId(id);
    setNotice({ type: 'success', text: '' });
    try {
      await roleRequestsApi.cancelMine(id);
      setNotice({ type: 'info', text: 'Đã hủy yêu cầu nâng quyền.' });
      await loadData();
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleApprove = async (reqItem) => {
    setBusyId(reqItem._id);
    setNotice({ type: 'success', text: '' });
    try {
      await roleRequestsApi.adminApprove(reqItem._id);
      setNotice({
        type: 'success',
        text: `Đã chấp nhận! ${reqItem.user?.name ?? 'Thành viên'} hiện đã trở thành Quản trị viên.`,
      });
      await loadData();
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejecting) return;
    setBusyId(rejecting.req._id);
    setNotice({ type: 'success', text: '' });
    try {
      await roleRequestsApi.adminReject(rejecting.req._id, {
        rejectReason: rejecting.reason.trim(),
      });
      setRejecting(null);
      setNotice({ type: 'info', text: 'Đã từ chối yêu cầu nâng quyền.' });
      await loadData();
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleSelfDemote = async () => {
    setConfirmDemote(false);
    setDemoting(true);
    setNotice({ type: 'success', text: '' });
    try {
      const { data } = await roleRequestsApi.selfDemote();
      updateUser(data.user);
      setNotice({
        type: 'success',
        text: 'Bạn đã chuyển về vai trò Thành viên. Nếu muốn quay lại làm Admin, hãy gửi yêu cầu mới.',
      });
      await loadData();
      window.dispatchEvent(new Event('rb:notify-refresh'));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setDemoting(false);
    }
  };

  if (loading && myRequests.length === 0 && incoming.length === 0 && admins.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice.text && (
        <Alert type={notice.type} onClose={() => setNotice({ type: 'success', text: '' })}>
          {notice.text}
        </Alert>
      )}

      {/* PHẦN 1: GIAO DIỆN ĐỔI VAI TRÒ CHO THÀNH VIÊN (MEMBER) */}
      {!isAdmin && !adminOnlyView && (
        <section className="liquid-glass animate-fade-up space-y-5 rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldAdminIcon size={32} />
              <div>
                <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                  Đổi vai trò tài khoản
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Chọn vai trò Quản trị viên (Admin) để gửi yêu cầu xét duyệt tới toàn bộ Admin hiện tại ({adminCount} Admin).
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={loadData} loading={loading}>
              Làm mới trạng thái
            </Button>
          </div>

          {activePendingRequest ? (
            <div className="rounded-2xl border border-amber-300/80 bg-amber-50/75 p-5 dark:border-amber-700/60 dark:bg-amber-950/40">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center rounded-full bg-amber-200/80 px-3 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-800/70 dark:text-amber-100">
                    Đang chờ Quản trị viên duyệt
                  </span>
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    Yêu cầu nâng lên vai trò Quản trị viên (Admin)
                  </p>
                  <p className="text-xs text-stone-600 dark:text-stone-300">
                    Gửi ngày {formatDate(activePendingRequest.createdAt)} tới tất cả {adminCount} Quản trị viên hiện tại.
                    {activePendingRequest.reason && ` · Lý do: "${activePendingRequest.reason}"`}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  loading={busyId === activePendingRequest._id}
                  onClick={() => handleCancelRequest(activePendingRequest._id)}
                >
                  Hủy yêu cầu
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRequestAdmin} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('member')}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    selectedRole === 'member'
                      ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/15'
                      : 'border-stone-900/10 bg-white/60 hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.04]'
                  }`}
                >
                  <UserIcon size={28} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                        Thành viên (Member)
                      </span>
                      <span className="rounded-full bg-stone-200/80 px-2 py-0.5 text-[10px] font-bold text-stone-700 dark:bg-stone-700 dark:text-stone-200">
                        Hiện tại
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                      Đăng công thức, lưu yêu thích, đánh giá và lên thực đơn tuần.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('admin')}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    selectedRole === 'admin'
                      ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/25 dark:border-brand-400 dark:bg-brand-500/15'
                      : 'border-stone-900/10 bg-white/60 hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.04]'
                  }`}
                >
                  <ShieldAdminIcon size={28} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                        Quản trị viên (Admin)
                      </span>
                      <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-200">
                        Cần duyệt
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                      Duyệt công thức, quản lý danh mục, bình luận và xét duyệt yêu cầu lên Admin.
                    </p>
                  </div>
                </button>
              </div>

              {selectedRole === 'admin' && (
                <div>
                  <label htmlFor="role-reason" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-stone-200">
                    Lời nhắn gửi Quản trị viên (tùy chọn)
                  </label>
                  <textarea
                    id="role-reason"
                    rows={2}
                    maxLength={300}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Ví dụ: Mình muốn hỗ trợ duyệt công thức và quản lý danh mục món ăn..."
                    className="liquid-input"
                  />
                </div>
              )}

              <Button type="submit" loading={submittingReq} disabled={selectedRole !== 'admin'}>
                <ShieldAdminIcon size={18} />
                <span>Gửi yêu cầu chuyển lên Admin</span>
              </Button>
            </form>
          )}

          {/* Lịch sử yêu cầu của Member */}
          {myRequests.length > 0 && (
            <div className="border-t border-stone-900/[0.07] pt-4 dark:border-white/[0.08]">
              <h3 className="mb-2.5 text-sm font-extrabold text-stone-800 dark:text-stone-100">
                Lịch sử yêu cầu của bạn
              </h3>
              <ul className="space-y-2">
                {myRequests.map((item) => {
                  const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.pending;
                  return (
                    <li
                      key={item._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-900/[0.06] bg-white/55 px-4 py-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-stone-800 dark:text-stone-100">
                          Xin nâng lên Quản trị viên · {formatDate(item.createdAt)}
                        </span>
                        {item.reason && (
                          <p className="text-stone-500 dark:text-stone-400">Lời nhắn: {item.reason}</p>
                        )}
                        {item.reviewer && (
                          <p className="text-stone-500 dark:text-stone-400">
                            Xử lý bởi <strong>{item.reviewer.name}</strong>
                            {item.rejectReason ? ` · Lý do từ chối: ${item.rejectReason}` : ''}
                          </p>
                        )}
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* PHẦN 2: HỘP THƯ DUYỆT YÊU CẦU CHO TẤT CẢ ADMIN HIỆN TẠI */}
      {isAdmin && (
        <section className="liquid-glass animate-fade-up space-y-5 rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldAdminIcon size={32} />
              <div>
                <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                  Yêu cầu nâng quyền Admin từ Thành viên
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Mọi Quản trị viên hiện tại đều nhận và có quyền duyệt yêu cầu từ Thành viên.
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={loadData} loading={loading}>
              Làm mới
            </Button>
          </div>

          <SlidingPillGroup
            role="tablist"
            aria-label="Trạng thái yêu cầu vai trò"
            variant="brand"
            activeKey={adminTab}
            className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
          >
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={adminTab === tab.value}
                onClick={() => setAdminTab(tab.value)}
                className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] sm:text-sm ${
                  adminTab === tab.value
                    ? 'text-white'
                    : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {tab.value === 'pending' && pendingCount > 0 && (
                  <span className="rounded-full bg-white/25 px-1.5 py-0.2 text-[11px] font-extrabold">
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </SlidingPillGroup>

          {incoming.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300/80 bg-white/40 p-8 text-center text-sm text-stone-500 dark:border-stone-700 dark:bg-white/[0.02] dark:text-stone-400">
              {adminTab === 'pending'
                ? 'Hiện không có yêu cầu nâng quyền nào đang chờ duyệt.'
                : 'Chưa có dữ liệu trong mục này.'}
            </div>
          ) : (
            <ul className="space-y-3">
              {incoming.map((reqItem) => {
                const badge = STATUS_BADGE[reqItem.status] ?? STATUS_BADGE.pending;
                return (
                  <li
                    key={reqItem._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-900/[0.07] bg-white/65 p-4 sm:flex-row sm:items-center dark:border-white/[0.09] dark:bg-white/[0.04]"
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar user={reqItem.user ?? { name: 'Thành viên' }} size="md" />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                            {reqItem.user?.name ?? 'Tài khoản đã xóa'}
                          </strong>
                          <span className="text-xs text-stone-500 dark:text-stone-400">
                            ({reqItem.user?.email})
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          Gửi ngày {formatDate(reqItem.createdAt)} · Xin chuyển lên <strong>Admin</strong>
                        </p>
                        {reqItem.reason && (
                          <p className="text-sm text-stone-700 dark:text-stone-200">“{reqItem.reason}”</p>
                        )}
                        {reqItem.reviewer && (
                          <p className="text-xs text-stone-500 dark:text-stone-400">
                            Duyệt bởi <strong>{reqItem.reviewer.name}</strong>
                            {reqItem.rejectReason ? ` · Lý do: ${reqItem.rejectReason}` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    {reqItem.status === 'pending' && (
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                          loading={busyId === reqItem._id}
                          onClick={() => handleApprove(reqItem)}
                        >
                          Chấp nhận
                        </Button>
                        <Button
                          variant="danger"
                          disabled={busyId === reqItem._id}
                          onClick={() => setRejecting({ req: reqItem, reason: '' })}
                        >
                          Từ chối
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* PHẦN 3: ADMIN TỰ CHUYỂN VỀ THÀNH VIÊN (CHỈ TỰ ĐỔI CỦA CHÍNH MÌNH) */}
      {isAdmin && !adminOnlyView && (
        <section className="liquid-glass animate-fade-up space-y-4 rounded-3xl p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-50">
                Chuyển vai trò của bạn về Thành viên (Member)
              </h3>
              <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                Bạn có thể tự hạ tài khoản của mình về <strong>Thành viên</strong>. Lưu ý: nếu muốn quay lại làm
                Quản trị viên, bạn sẽ phải gửi yêu cầu mới để Admin khác chấp nhận.
              </p>
              {adminCount <= 1 && (
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                  Hiện bạn là Quản trị viên duy nhất nên cần duyệt thêm ít nhất 1 Admin khác trước khi chuyển về Thành viên.
                </p>
              )}
            </div>
            <Button
              variant="secondary"
              disabled={adminCount <= 1}
              loading={demoting}
              onClick={() => setConfirmDemote(true)}
            >
              <UserIcon size={18} />
              <span>Chuyển về Thành viên</span>
            </Button>
          </div>
        </section>
      )}

      {/* PHẦN 4: DANH SÁCH QUẢN TRỊ VIÊN HIỆN TẠI (KHÔNG AI XÓA QUYỀN ADMIN CỦA NHAU) */}
      <section className="liquid-glass animate-fade-up space-y-3 rounded-3xl p-6">
        <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
          Quản trị viên hiện tại ({admins.length})
        </h3>
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {admins.map((adm) => (
            <li
              key={adm._id}
              className="flex items-center gap-3 rounded-2xl border border-stone-900/[0.06] bg-white/60 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]"
            >
              <UserAvatar user={adm} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-stone-900 dark:text-stone-50">
                  {adm.name}
                  {adm._id === user?._id && (
                    <span className="ml-1.5 rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-200">
                      Bạn
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-stone-500 dark:text-stone-400">{adm.email}</p>
              </div>
              <ShieldAdminIcon size={20} />
            </li>
          ))}
        </ul>
      </section>

      {/* Hộp thoại xác nhận Admin tự chuyển về Member */}
      <ConfirmDialog
        open={confirmDemote}
        title="Chuyển về vai trò Thành viên?"
        message="Bạn sẽ mất quyền Quản trị viên ngay lập tức. Khi muốn quay lại làm Admin, bạn sẽ phải gửi yêu cầu mới và chờ Admin khác đồng ý."
        confirmText="Chuyển về Thành viên"
        onConfirm={handleSelfDemote}
        onCancel={() => setConfirmDemote(false)}
      />

      {/* Hộp thoại từ chối yêu cầu */}
      {rejecting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-md"
          role="presentation"
          onClick={() => setRejecting(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Từ chối yêu cầu lên Admin"
            className="liquid-glass-strong animate-spring-in w-full max-w-md space-y-4 rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
              Từ chối yêu cầu của {rejecting.req.user?.name}
            </h3>
            <div>
              <label htmlFor="reject-role-reason" className="mb-1.5 block text-sm font-semibold text-stone-700 dark:text-stone-200">
                Lý do từ chối (tùy chọn)
              </label>
              <textarea
                id="reject-role-reason"
                rows={3}
                maxLength={300}
                value={rejecting.reason}
                onChange={(e) => setRejecting((r) => ({ ...r, reason: e.target.value }))}
                placeholder="Nhập lý do gửi lại cho thành viên..."
                className="liquid-input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRejecting(null)}>
                Hủy
              </Button>
              <Button variant="danger" loading={busyId === rejecting.req._id} onClick={handleConfirmReject}>
                Từ chối
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleManagementPanel;
