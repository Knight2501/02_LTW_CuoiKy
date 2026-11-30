// client/src/pages/auth/ProfilePage.jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { usersApi } from '../../api/users.api.js';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import { formatDate } from '../../utils/format.js';

const ROLE_LABEL = { member: 'Thành viên', admin: 'Quản trị viên' };

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      setFieldError('Tên từ 2 đến 60 ký tự');
      return;
    }
    setFieldError('');
    setSubmitting(true);
    try {
      const { data } = await usersApi.updateMe({ name: trimmed });
      updateUser(data.user);
      setName(data.user.name);
      setSuccess('Đã cập nhật hồ sơ');
    } catch (err) {
      setFieldError(err.details?.find((d) => d.field === 'name')?.message ?? '');
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Hồ sơ của tôi</h1>
      <dl className="space-y-1 text-sm">
        <div className="flex gap-2"><dt className="font-medium">Email:</dt><dd>{user.email}</dd></div>
        <div className="flex gap-2"><dt className="font-medium">Vai trò:</dt><dd>{ROLE_LABEL[user.role] ?? user.role}</dd></div>
        <div className="flex gap-2"><dt className="font-medium">Tham gia:</dt><dd>{formatDate(user.createdAt)}</dd></div>
      </dl>
      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-stone-200 p-6 dark:border-stone-700">
        <FormField label="Tên hiển thị" name="name" value={name} onChange={(e) => setName(e.target.value)} error={fieldError} required />
        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>}
        <Button type="submit" loading={submitting}>Lưu thay đổi</Button>
      </form>
    </div>
  );
};

export default ProfilePage;
