/**
 * RegisterPage — new user registration form.
 *
 * Fields: Full name, email, password, confirm password, role (User/Admin)
 * Validates all fields client-side before submitting.
 * On success, auto-logs in via the login endpoint and redirects to dashboard.
 */
import React, { useState, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button, Field, Input, Select } from '@/components/ui';
import { authApi } from '@/api/services';
import { useAuthContext } from '@/contexts/AuthContext';

interface FormState {
  name: string;
  email: string;
  password: string;
  confirm: string;
  role: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
  form?: string;
}

function validate(v: FormState): FormErrors {
  const e: FormErrors = {};
  if (!v.name.trim()) e.name = 'Full name is required.';
  if (!v.email) {
    e.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) {
    e.email = 'Enter a valid email address.';
  }
  if (!v.password) {
    e.password = 'Password is required.';
  } else if (v.password.length < 8) {
    e.password = 'Password must be at least 8 characters.';
  } else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(v.password)) {
    e.password = 'Password must contain an uppercase letter and a number.';
  }
  if (!v.confirm) {
    e.confirm = 'Please confirm your password.';
  } else if (v.confirm !== v.password) {
    e.confirm = 'Passwords do not match.';
  }
  return e;
}

const RegisterPage: React.FC = () => {
  const nameId     = useId();
  const emailId    = useId();
  const passwordId = useId();
  const confirmId  = useId();
  const navigate   = useNavigate();
  const { login }  = useAuthContext();

  const [values, setValues] = useState<FormState>({
    name: '', email: '', password: '', confirm: '', role: 'User',
  });
  const [errors, setErrors]   = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  function set(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (errors[key as keyof FormErrors]) setErrors((prev) => ({ ...prev, [key]: undefined }));
      if (errors.form) setErrors((prev) => ({ ...prev, form: undefined }));
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      await authApi.register({
        name: values.name.trim(),
        email: values.email,
        password: values.password,
        role: values.role,
      });
      // Auto-login after registration
      const loginRes = await authApi.login({ email: values.email, password: values.password });
      login(loginRes.data);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Registration failed. Please try again.';
      setErrors({ form: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h2 className="text-h3 font-semibold text-white">Create account</h2>
        <p className="text-caption text-soc-muted mt-1">
          Get started with the SOC platform
        </p>
      </div>

      {errors.form && (
        <div role="alert" className="mb-5 px-4 py-3 rounded-lg bg-soc-danger/10 border border-soc-danger/30 text-caption text-soc-danger">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full name */}
        <Field id={nameId} label="Full name" required error={errors.name}>
          <Input
            id={nameId}
            type="text"
            autoComplete="name"
            placeholder="Jane Analyst"
            value={values.name}
            onChange={set('name')}
            error={errors.name}
            leftElement={<User size={16} />}
            disabled={loading}
          />
        </Field>

        {/* Email */}
        <Field id={emailId} label="Email address" required error={errors.email}>
          <Input
            id={emailId}
            type="email"
            autoComplete="email"
            placeholder="analyst@soc.internal"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
            leftElement={<Mail size={16} />}
            disabled={loading}
          />
        </Field>

        {/* Role */}
        <div>
          <label className="block text-caption font-semibold text-soc-muted mb-2" htmlFor="role-select">
            Role
          </label>
          <Select
            id="role-select"
            value={values.role}
            onValueChange={(v) => setValues((prev) => ({ ...prev, role: v }))}
            options={[
              { value: 'User',  label: 'Analyst (User)' },
              { value: 'Admin', label: 'Administrator'  },
            ]}
          />
        </div>

        {/* Password */}
        <Field id={passwordId} label="Password" required error={errors.password}
          hint="Min 8 characters, one uppercase, one number">
          <Input
            id={passwordId}
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            leftElement={<Lock size={16} />}
            rightElement={
              <button type="button" onClick={() => setShowPw((p) => !p)}
                className="text-soc-muted hover:text-white transition-colors pointer-events-auto focus-visible:outline-none"
                aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            disabled={loading}
          />
        </Field>

        {/* Confirm password */}
        <Field id={confirmId} label="Confirm password" required error={errors.confirm}>
          <Input
            id={confirmId}
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            value={values.confirm}
            onChange={set('confirm')}
            error={errors.confirm}
            leftElement={<Lock size={16} />}
            disabled={loading}
          />
        </Field>

        <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-2">
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="text-center text-caption text-soc-muted mt-6">
        Already have an account?{' '}
        <Link to="/login"
          className="text-soc-primary font-semibold hover:brightness-125 transition-all duration-200 focus-visible:outline-none focus-visible:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
