// client/src/pages/auth/LoginPage.jsx
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// details từ server: [{ field, message }] -> { field: message }
const detailsToErrors = (details = []) =>
  details.reduce((acc, { field, message }) => ({ ...acc, [field]: message }), {});

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Email không hợp lệ';
    if (!form.password) next.password = 'Vui lòng nhập mật khẩu';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      const from = location.state?.from;
      navigate(from ? `${from.pathname}${from.search ?? ''}` : '/', { replace: true });
    } catch (err) {
      setErrors(detailsToErrors(err.details));
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-sm space-y-4 rounded-xl border border-stone-200 p-6 dark:border-stone-700"
    >
      <h1 className="text-2xl font-bold">Đăng nhập</h1>
      <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" required />
      <FormField label="Mật khẩu" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="current-password" required />
      {formError && <Alert type="error">{formError}</Alert>}
      <Button type="submit" loading={submitting} className="w-full">Đăng nhập</Button>
      <p className="text-center text-sm">
        Chưa có tài khoản? <Link to="/register" className="font-semibold text-brand-600">Đăng ký</Link>
      </p>
    </form>
  );
};

export default LoginPage;
