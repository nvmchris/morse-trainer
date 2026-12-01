import { join, normalize, sep } from 'node:path';

// Maps a request URL to a file path under `root`, or null when it must not be served
// (malformed encoding, NUL byte, escape from root, a dotfile such as .git, or
// anything outside the app: only index.html, styles.css and src/ are served).
// shortcut: fixed allowlist; add an entry if index.html starts referencing a new file.
const PUBLIC_FILES = new Set(['index.html', 'styles.css']);

export function resolveRequestPath(root, rawUrl) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(rawUrl, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (urlPath.includes('\0')) return null;
  const filePath = normalize(join(root, urlPath.endsWith('/') ? `${urlPath}index.html` : urlPath));
  if (filePath !== root && !filePath.startsWith(root + sep)) return null;
  const relative = filePath.slice(root.length);
  if (relative.split(sep).some((part) => part.startsWith('.'))) return null;
  const parts = relative.split(sep).slice(1);
  if (
    !(parts.length === 1 && PUBLIC_FILES.has(parts[0])) &&
    !(parts.length > 1 && parts[0] === 'src')
  ) {
    return null;
  }
  return filePath;
}
