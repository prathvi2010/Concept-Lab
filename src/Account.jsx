import { useId, useState } from 'react';
import { supabase } from './lib/supabase';
import { saveLabReturn } from './labReturn';
import googleLogo from './assets/google-g.png';
import './Account.css';

function getSignInError() {
  const url = new URL(window.location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const error = url.searchParams.get('error') ?? fragment.get('error');
  if (!error) return '';
  return error === 'access_denied'
    ? 'Sign-in was canceled. You can try again.'
    : 'Sign-in could not be completed. Please try again.';
}

function StudentProfile({ user, pending, onSignOut, onExplore }) {
  const metadata = user.user_metadata;
  const name = [metadata?.full_name, metadata?.name].find(value => typeof value === 'string' && value.trim())?.trim();
  const joined = new Date(user.created_at);
  const providers = user.app_metadata?.providers ?? [user.app_metadata?.provider].filter(Boolean);
  const methods = providers.map(provider => ({ email: 'Email and password', google: 'Google' })[provider] ?? provider);
  return <>
    <header className="student-account-header">
      <span className="student-avatar" aria-hidden="true">{(name || user.email || 'S').slice(0, 1).toUpperCase()}</span>
      <div><h1>Your account</h1><p>{name || 'ConceptLab student'}</p></div>
    </header>
    <dl className="student-account-details">
      <div><dt>Email address</dt><dd>{user.email || 'Unavailable'}</dd></div>
      <div><dt>Email verification</dt><dd>{user.email_confirmed_at ? 'Verified' : 'Pending'}</dd></div>
      {methods.length > 0 && <div><dt>Sign-in methods</dt><dd>{methods.join(' · ')}</dd></div>}
      {!Number.isNaN(joined.getTime()) && <div><dt>Member since</dt>
        <dd>{new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(joined)}</dd></div>}
    </dl>
    <div className="student-account-actions">
      <button type="button" className="hero-button" onClick={onExplore}>Explore labs</button>
      <button type="button" className="back-button" onClick={onSignOut} disabled={pending}>Sign out</button>
    </div>
  </>;
}

export function AccountPanel({ user, recovering = false, onRecoveryComplete, onExplore, lab, titleId }) {
  const fieldId = useId();
  const [authMode, setMode] = useState('login');
  const mode = recovering ? 'reset' : authMode;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(getSignInError);
  const [notice, setNotice] = useState('');
  const redirectTo = new URL('/?account=', window.location.origin).href;

  async function run(action) {
    setPending(true);
    setError('');
    setNotice('');
    try {
      await action();
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setPending(false);
    }
  }

  function continueWithGoogle() {
    void run(async () => {
      saveLabReturn(lab);
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
      if (error) {
        saveLabReturn(null);
        throw error;
      }
    });
  }

  function submit(event) {
    event.preventDefault();
    void run(async () => {
      if (mode === 'reset') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setPassword('');
        onRecoveryComplete();
        setNotice('Password updated.');
        return;
      }

      if (mode === 'forgot') {
        saveLabReturn(null);
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
        if (error) throw error;
        setNotice('If an account exists for this email, a password reset link will be sent.');
        return;
      }

      const credentials = { email: email.trim(), password };
      const registering = mode === 'register';
      saveLabReturn(registering ? lab : null);
      const result = registering
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: redirectTo } })
        : await supabase.auth.signInWithPassword(credentials);
      if (result.error) {
        saveLabReturn(null);
        throw result.error;
      }
      setPassword('');
      if (registering && !result.data.session) setNotice('Check your email to confirm your account.');
      else saveLabReturn(null);
    });
  }

  function signOut() {
    void run(async () => {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
      setMode('login');
      setEmail('');
      setPassword('');
    });
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
    setPassword('');
  }

  if (user === undefined && !lab) {
    return <section className="account-panel"><h1>Account</h1><p role="status">Checking your sign-in…</p></section>;
  }

  if (user && !recovering) {
    return <section className="account-panel student-account">
      <StudentProfile user={user} pending={pending} onSignOut={signOut} onExplore={onExplore} />
      {notice && <p role="status">{notice}</p>}
      {error && <p className="account-error" role="alert">{error}</p>}
    </section>;
  }

  const heading = { reset: 'Set a new password', register: 'Create an account', forgot: 'Reset your password',
    login: lab ? 'Sign in to open this lab' : 'Sign in' }[mode];
  const submitLabel = { reset: 'Update password', register: 'Create account', forgot: 'Send reset link', login: 'Sign in' }[mode];

  const Title = lab ? 'h2' : 'h1';

  return <section className="account-panel">
    <Title id={titleId}>{heading}</Title>
    {lab && <p className="lab-sign-in-target">{lab.name} · Class {lab.grade}</p>}
    {mode === 'login' && <>
      <button type="button" className="account-google-button" onClick={continueWithGoogle} disabled={pending}>
        <img src={googleLogo} width="18" height="18" alt="" /> Continue with Google
      </button>
      <div className="account-divider">or use email</div>
    </>}
    <form onSubmit={submit}>
      {mode !== 'reset' && <>
        <label htmlFor={fieldId + '-email'}>Email</label>
        <input id={fieldId + '-email'} type="email" autoComplete="email" required value={email}
          onChange={event => setEmail(event.target.value)} />
      </>}
      {mode !== 'forgot' && <>
        <label htmlFor={fieldId + '-password'}>{mode === 'reset' ? 'New password' : 'Password'}</label>
        <input id={fieldId + '-password'} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          minLength={mode === 'login' ? undefined : 6} required value={password} onChange={event => setPassword(event.target.value)} />
      </>}
      <button className="hero-button" disabled={pending || (mode === 'reset' && !user)}>{submitLabel}</button>
    </form>
    {mode !== 'reset' && <div className="account-links">
      {mode === 'login' && <button type="button" className="back-button" disabled={pending} onClick={() => changeMode('forgot')}>Forgot password?</button>}
      <button type="button" className="back-button" disabled={pending} onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Create an account' : 'Back to sign in'}
      </button>
    </div>}
    {error && <p className="account-error" role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}

export default function Account(props) {
  return <main className="account-page"><AccountPanel {...props} /></main>;
}
