import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

export function useAuthSession() {
  const [user, setUser] = useState(undefined);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    let revision = 0;
    let verifiedUser = null;
    let verifiedToken = null;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && verifiedUser && verifiedToken === session?.access_token) return;
      const current = ++revision;

      if (event === 'PASSWORD_RECOVERY') {
        setRecovering(true);
        window.history.replaceState(null, '', '/?account=');
        window.dispatchEvent(new Event('popstate'));
      }

      if (!session) {
        verifiedUser = null;
        setUser(null);
        setRecovering(false);
        return;
      }

      // Verify a restored or newly signed-in session with Auth before opening labs.
      if (verifiedUser?.id !== session.user?.id) setUser(undefined);
      void supabase.auth.getUser(session.access_token).then(({ data, error }) => {
        if (current !== revision) return;
        verifiedUser = error || data.user?.is_anonymous ? null : (data.user ?? null);
        verifiedToken = verifiedUser ? session.access_token : null;
        setUser(verifiedUser);
      }).catch(() => {
        if (current !== revision) return;
        verifiedUser = null;
        setUser(null);
      });
    });

    return () => {
      ++revision;
      subscription.unsubscribe();
    };
  }, []);

  return { user, recovering, finishRecovery: () => setRecovering(false) };
}
