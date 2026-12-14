import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import { ChefHatIcon } from '../../components/icons/BepNhaIcons.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const detailsToErrors = (details = []) =>
  details.reduce((acc, { field, message }) => ({ ...acc, [field]: message }), {});

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    if (name.length < 2 || name.length > 60) next.name = 'Tên từ 2 đến 60 ký tự';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Email không hợp lệ';
    if (form.password.length < 8 || form.password.length > 100) next.password = 'Mật khẩu từ 8 đến 100 ký tự';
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
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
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
          <ChefHatIcon size={54} className="mb-3" />
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Tạo tài khoản Bếp Nhà
          </h1>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Lưu công thức ngon, chia sẻ món tủ và lên thực đơn tuần!
          </p>
        </div>

        <FormField
          label="Tên hiển thị"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          required
        />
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
          autoComplete="new-password"
          required
        />
        {formError && <Alert type="error">{formError}</Alert>}
        <Button type="submit" loading={submitting} className="w-full py-2.5">
          Đăng ký
        </Button>
        <p className="text-center text-sm text-stone-600 dark:text-stone-300">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-bold text-brand-600 hover:underline dark:text-brand-300">
            Đăng nhập
          </Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
