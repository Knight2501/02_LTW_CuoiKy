import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import { PanLogoIcon } from '../../components/icons/BepNhaIcons.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    <div className="mx-auto max-w-md py-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="liquid-glass-strong animate-fade-up space-y-5 rounded-[32px] p-7 sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <PanLogoIcon size={54} className="mb-3" />
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Đăng nhập Bếp Nhà
          </h1>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Chào mừng bạn quay lại căn bếp đầy hương vị!
          </p>
        </div>

        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          required
        />
        <FormField
          label="Mật khẩu"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
          required
        />
        {formError && <Alert type="error">{formError}</Alert>}
        <Button type="submit" loading={submitting} className="w-full py-2.5">
          Đăng nhập
        </Button>
        <p className="text-center text-sm text-stone-600 dark:text-stone-300">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-bold text-brand-600 hover:underline dark:text-brand-300">
            Đăng ký ngay
          </Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
