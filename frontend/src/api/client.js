export async function apiFetch(url, options = {}) {
  const finalOptions = {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  };

  const fullUrl = import.meta.env.VITE_BACKEND_URL + url;

  try {
    const res = await fetch(fullUrl, finalOptions);

    // Handle network errors
    if (!res.ok) {
      // 401/403 - Authentication/Authorization failed
      if (res.status === 401 || res.status === 403) {
        // Don't automatically logout - let component decide
        // based on actual error response
      }
      
      // Try to parse error message from response
      let errorData;
      try {
        errorData = await res.json();
      } catch {
        errorData = { message: `HTTP ${res.status} Error` };
      }
      
      const error = new Error(errorData.message || `API Error: ${res.status}`);
      error.status = res.status;
      error.data = errorData;
      throw error;
    }

    return res;
  } catch (error) {
    // Re-throw with context
    console.error('[API Error]', url, error.message);
    throw error;
  }
}
