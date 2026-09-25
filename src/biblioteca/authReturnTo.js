export const authReturnTo = {
  set: (path) => sessionStorage.setItem('returnTo', path),
  get: () => sessionStorage.getItem('returnTo') || '/',
  clear: () => sessionStorage.removeItem('returnTo'),
};