// Firebase Functions shim — stubs out Cloud Functions calls.
// Without Firebase Cloud Functions, these operations are no-ops.
export const getFunctions = () => null
export const httpsCallable = (_functions, _name) => async (_data) => ({ data: null })
export const connectFunctionsEmulator = () => {}
