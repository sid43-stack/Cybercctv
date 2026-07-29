/**
 * LoginPage — JWT authentication login form.
 *
 * Features:
 *   - Email + password validation (client-side)
 *   - Loading state during API call
 *   - Error message display from backend
 *   - Redirects to intended route after login (or /dashboard)
 *   - Link to Register and Forgot Password
 */
import React, { useState, useId } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button, Field, Input } from '@/components/ui';
import { authApi } from '@/api/services';
import { useAuthContext } from '@/contexts/AuthContext';

interface FormState {
  email: string;
  password: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  form?: string;
}

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!values.email) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

const LoginPage: React.FC = () => {
  const emailId    = useId();
  const passwordId = useId();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { login }  = useAuthContext();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';

  const [values, setValues]   = useState<FormState>({ email: '', password: '' });
  const [errors, setErrors]   = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  function set(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
      if (errors.form)  setErrors((prev) => ({ ...prev, form: undefined }));
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const res = await authApi.login({ email: values.email, password: values.password });
      login(res.data);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Invalid email or password.';
      setErrors({ form: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h2 className="text-h3 font-semibold text-white">Sign in</h2>
        <p className="text-caption text-soc-muted mt-1">
          Access your security operations center
        </p>
      </div>

      {/* Form-level error */}
      {errors.form && (
        <div
          role="alert"
          className="mb-5 px-4 py-3 rounded-lg bg-soc-danger/10 border border-soc-danger/30 text-caption text-soc-danger"
        >
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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

        {/* Password */}
        <Field id={passwordId} label="Password" required error={errors.password}>
          <Input
            id={passwordId}
            type={showPw ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            leftElement={<Lock size={16} />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="text-soc-muted hover:text-white transition-colors pointer-events-auto focus-visible:outline-none"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            disabled={loading}
          />
        </Field>

        {/* Forgot password */}
        <div className="flex justify-end -mt-2">
          <Link
            to="/forgot-password"
            className="text-caption text-soc-muted hover:text-soc-primary transition-colors duration-200 focus-visible:outline-none focus-visible:underline"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="w-full mt-2"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      {/* Register link */}
      <p className="text-center text-caption text-soc-muted mt-6">
        Don't have an account?{' '}
        <Link
          to="/register"
          className="text-soc-primary font-semibold hover:brightness-125 transition-all duration-200 focus-visible:outline-none focus-visible:underline"
        >
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
