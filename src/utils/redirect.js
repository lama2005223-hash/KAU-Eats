/** Where to go after login: the originally requested page, if any. */
export function redirectTarget(state) {
  const from = state?.from;
  if (!from?.pathname || ['/login', '/register', '/forgot-password'].includes(from.pathname)) return '/';
  return `${from.pathname}${from.search || ''}${from.hash || ''}`;
}
