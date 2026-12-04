import { supabase } from './lib/supabase';

export async function studyCompletion(labId, grade, history, quiz, signal) {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new Error('Sign in again to use the tutor.');
  const response = await fetch('/api/study', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + data.session.access_token },
    body: JSON.stringify({ labId, grade, history, mode: quiz ? 'quiz' : 'ask' }),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Sign in again to use the tutor.');
  if (!response.ok || !result) throw new Error(result?.error || 'The tutor is temporarily unavailable. Try again shortly.');
  return result;
}
