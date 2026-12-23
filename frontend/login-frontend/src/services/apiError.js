export function readApiError(err, fallback) {
  const data = err.response?.data;
  if (!data) return fallback;
  if (data.fieldErrors) {
    const first = Object.values(data.fieldErrors)[0];
    if (first) return first;
  }
  return data.message || fallback;
}
