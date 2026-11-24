
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import './Account.css';

export default function Account({
  session,
  recoveryMode,
  onRecoveryComplete
}) {
  const [mode, setMode] = useState('login');
  useEffect(() => {
  if (recoveryMode) {
    setMode('reset');
  }
}, [recoveryMode]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const handleRecovery = (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('reset');
        setError('');
      }
    };

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange(handleRecovery);

    // Handle a recovery event that arrived before
    // this component mounted.
    const params = new URLSearchParams(
      window.location.hash.slice(1)
    );

    return () => subscription.unsubscribe();
  }, []);

  async function run(action) {
    setPending(true);
    setError('');
    setNotice('');

    try {
      await action();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setPending(false);
    }
  }

  function submit(event) {
    event.preventDefault();

    run(async () => {
      const credentials = {
        email: email.trim(),
        password,
      };

      const result = mode === 'register'
        ? await supabase.auth.signUp({
            ...credentials,
            options: {
              emailRedirectTo:
                `${window.location.origin}/?account`,
            },
          })
        : await supabase.auth.signInWithPassword(credentials);

      if (result.error) throw result.error;

      setPassword('');

      if (mode === 'register' && !result.data.session) {
        setNotice(
          'Check your email to confirm your account.'
        );
      }
    });
  }

  function forgotPassword(event) {
    event.preventDefault();

    run(async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo:
            `${window.location.origin}/?account`,
        }
      );

      if (error) throw error;

      setNotice(
        'If an account exists for this email, a password reset link will be sent.'
      );
    });
  }

  
  function updatePassword(event) {
    event.preventDefault();

    run(async () => {
      if (!recoveryMode) {
        throw new Error(
          'No active password recovery request. Please request a new reset link.'
        );
      }

      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session) {
        throw new Error(
          'Your recovery session has expired. Please request a new reset link.'
      );
      }

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setPassword('');
      setMode('login');
      onRecoveryComplete();
      setNotice('Password updated successfully!');
    });
  }


  function signOut() {
    run(async () => {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setMode('login');
      setEmail('');
    });
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
    setPassword('');
  }

  return (
    <main className="account-page">
      <section className="account-panel">

        <h1>
          {mode === 'reset'
            ? 'Set New Password'
            : session && mode !== 'forgot'
            ? 'Your Account'
            : mode === 'register'
            ? 'Create an Account'
            : mode === 'forgot'
            ? 'Forgot Password'
            : 'Sign In'}
        </h1>

        {mode === 'reset' ? (
          <form onSubmit={updatePassword}>
            <label>New Password</label>
            <input
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              className="hero-button"
              disabled={pending}
            >
              Update Password
            </button>
          </form>
        ) : session ? (
          <>
            <p>
              Signed in as <strong>{session.user.email}</strong>
            </p>

            <button
              className="hero-button"
              onClick={signOut}
              disabled={pending}
            >
              Sign Out
            </button>
          </>
        ) : mode === 'forgot' ? (
          <form onSubmit={forgotPassword}>
            <label>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              className="hero-button"
              disabled={pending}
            >
              Send Reset Link
            </button>

            <button
              type="button"
              className="back-button"
              onClick={() => changeMode('login')}
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <>
            <form onSubmit={submit}>
              <label>Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label>Password</label>
              <input
                type="password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                className="hero-button"
                disabled={pending}
              >
                {mode === 'register'
                  ? 'Create Account'
                  : 'Sign In'}
              </button>
            </form>

            {mode === 'login' && (
              <button
                className="back-button"
                onClick={() => changeMode('forgot')}
              >
                Forgot Password?
              </button>
            )}

            <button
              className="back-button"
              onClick={() =>
                changeMode(
                  mode === 'register' ? 'login' : 'register'
                )
              }
            >
              {mode === 'register'
                ? 'Already have an account? Sign In'
                : 'Create an Account'}
            </button>
          </>
        )}

        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}

        {notice && <p role="status">{notice}</p>}

      </section>
    </main>
  );
}
