import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button, Field, Input } from '@/components/ui';
import { authApi } from '@/api/services';

const ForgotPasswordPage: React.FC = () => {
  const emailId = useId();
  const tokenId = useId();
  const passwordId = useId();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [demoToken, setDemoToken] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [loading, setLoading] = useState(false);

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const response = await authApi.requestPasswordReset(email.trim());
      setDemoToken(response.data.demo_reset_token ?? '');
      setMessage(response.data.message);
      setStep('reset');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not request a reset token.');
    } finally { setLoading(false); }
  };

  const confirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Use at least 8 characters.'); return; }
    setLoading(true);
    try {
      const response = await authApi.confirmPasswordReset(token, password);
      setMessage(response.data.message);
      setStep('done');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not reset the password.');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout>
      {step === 'request' && <>
        <div className="mb-6"><h2 className="text-h3 font-semibold text-white">Reset password</h2><p className="text-caption text-soc-muted mt-1">Request a single use reset token for your account.</p></div>
        <form onSubmit={requestReset} className="space-y-5">
          <Field id={emailId} label="Email address" required><Input id={emailId} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} leftElement={<Mail size={16} />} required /></Field>
          <Button type="submit" size="lg" loading={loading} className="w-full">{loading ? 'Requesting…' : 'Request reset token'}</Button>
        </form>
      </>}
      {step === 'reset' && <>
        <div className="mb-6"><h2 className="text-h3 font-semibold text-white">Choose a new password</h2><p className="text-caption text-soc-muted mt-1">{message}</p></div>
        {demoToken && <div className="mb-4 rounded-xl border border-soc-primary/30 bg-soc-primary/10 p-3 text-caption text-soc-primary">Local demo reset token<div className="mt-1 break-all font-mono text-white">{demoToken}</div></div>}
        <form onSubmit={confirmReset} className="space-y-5">
          <Field id={tokenId} label="Reset token" required><Input id={tokenId} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your reset token" leftElement={<KeyRound size={16} />} required /></Field>
          <Field id={passwordId} label="New password" required hint="Use 8–72 bytes"><Input id={passwordId} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></Field>
          <Button type="submit" size="lg" loading={loading} className="w-full">Update password</Button>
        </form>
      </>}
      {step === 'done' && <div className="text-center py-4"><CheckCircle2 size={44} className="text-soc-success mx-auto mb-4"/><h2 className="text-h3 font-semibold text-white mb-2">Password updated</h2><p className="text-caption text-soc-muted">{message}</p></div>}
      {error && <p role="alert" className="mt-4 rounded-lg border border-soc-danger/30 bg-soc-danger/10 p-3 text-caption text-soc-danger">{error}</p>}
      <div className="mt-6 pt-6 border-t border-soc-border"><Link to="/login" className="flex items-center justify-center gap-2 text-caption text-soc-muted hover:text-white"><ArrowLeft size={14}/>Back to sign in</Link></div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
