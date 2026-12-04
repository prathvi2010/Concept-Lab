const key = 'conceptlab-lab-return';

export function saveLabReturn(route) {
  try {
    if (route) sessionStorage.setItem(key, JSON.stringify({ ...route, expires: Date.now() + 30 * 60_000 }));
    else sessionStorage.removeItem(key);
  } catch {
    // The account page is still available when browser storage is disabled.
  }
}

export function takeLabReturn() {
  try {
    const value = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    return value?.expires > Date.now() ? value : null;
  } catch {
    return null;
  }
}
