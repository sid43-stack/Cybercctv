/**
 * ForgotPasswordPage — UI-only password reset request form.
 *
 * NOTE: The backend does not implement email-based reset (out of scope).
 * This page provides the professional UI and shows a confirmation message
 * after submission. No API call is made.
 */
import React, { useState, useId } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button, Field, Input } from '@/components/ui';

const ForgotPasswordPage: React.FC = () => {
  const emailId = useId();
  const [email, setEmail]       = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { setError('Email is required.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.'); return;
    }
    setLoading(true);
    // Simulate API delay
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <AuthLayout>
      {!submitted ? (
        <>
          <div className="mb-6">
            <h2 className="text-h3 font-semibold text-white">Reset password</h2>
            <p className="text-caption text-soc-muted mt-1">
              Enter your email and we'll send instructions to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Field id={emailId} label="Email address" required error={error}>
              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="analyst@soc.internal"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                error={error}
                leftElement={<Mail size={16} />}
                disabled={loading}
              />
            </Field>

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              {loading ? 'Sending…' : 'Send reset instructions'}
            </Button>
          </form>
        </>
      ) : (
        /* Confirmation state */
        <div className="text-center py-4">
          <div className="w-14 h-14 rounded-full bg-soc-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={28} className="text-soc-success" aria-hidden="true" />
          </div>
          <h2 className="text-h3 font-semibold text-white mb-2">Check your inbox</h2>
          <p className="text-caption text-soc-muted leading-relaxed">
            If an account exists for <span className="text-white font-medium">{email}</span>,
            you'll receive a password reset link within a few minutes.
          </p>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-soc-border">
        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-caption text-soc-muted hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:underline"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
