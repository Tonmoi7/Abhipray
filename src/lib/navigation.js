export function appBasePath() {
  const base = import.meta.env.BASE_URL || '/'
  return base === '/' ? '' : base.replace(/\/$/, '')
}

export function appUrl(path = '') {
  let normalizedPath = path.startsWith('/') ? path : `/${path}`
  const base = appBasePath()
  if (base && normalizedPath.startsWith(`${base}/`)) {
    normalizedPath = normalizedPath.slice(base.length)
  }
  if (!normalizedPath.startsWith('/')) normalizedPath = `/${normalizedPath}`
  return `${window.location.origin}${appBasePath()}${normalizedPath}`
}
