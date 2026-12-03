/**
 * fetch con tiempo límite para que la web pública no espere a Supabase
 * indefinidamente. Si expira, getContent() usa el respaldo local.
 */
export function fetchWithTimeout(timeoutMs = 2500): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer));
  };
}
