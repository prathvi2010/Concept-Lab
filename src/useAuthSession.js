import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

export { supabase };

export function useAuthSession() {
  const [session, setSession] = useState(supabase ? undefined : null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    // Check whether the user is already signed in.
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      if (error) {
        console.error('Session error:', error.message);
        setSession(null);
      } else {
        setSession(data.session);
      }
    });

    // Listen for login, logout, and token changes.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        window.history.replaceState({}, '', '/?account');
        window.dispatchEvent(new Event('conceptlab-password-recovery'));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return session;
}
