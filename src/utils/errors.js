/** Map Firebase error codes to friendly, translatable messages (never show raw errors). */
const MAP = {
  'auth/invalid-credential': 'errors.invalidCredentials',
  'auth/wrong-password': 'errors.invalidCredentials',
  'auth/user-not-found': 'errors.invalidCredentials',
  'auth/invalid-email': 'validation.email',
  'auth/email-already-in-use': 'errors.emailInUse',
  'auth/weak-password': 'validation.passwordLength',
  'auth/too-many-requests': 'errors.tooManyRequests',
  'auth/network-request-failed': 'errors.network',
  'auth/requires-recent-login': 'errors.recentLogin',
  'auth/user-disabled': 'errors.userDisabled',
  'auth/operation-not-allowed': 'errors.operationNotAllowed',
  'permission-denied': 'errors.permission',
  'storage/unauthorized': 'errors.permission',
  'storage/canceled': 'errors.uploadCanceled',
  'storage/quota-exceeded': 'errors.generic',
  unavailable: 'errors.network',
  'functions/not-found': 'errors.functionsMissing',
  'functions/internal': 'errors.functionsMissing',
  'functions/permission-denied': 'errors.permission',
  'functions/failed-precondition': 'errors.selfDemote',
  'firebase/not-configured': 'errors.notConfigured',
};

export function errorKey(err) {
  if (!err) return 'errors.generic';
  if (import.meta.env?.DEV) console.error(err);
  return MAP[err.code] || 'errors.generic';
}
