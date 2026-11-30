import { join, normalize, sep } from 'node:path';

// Maps a request URL to a file path under `root`, or null when it must not be served
// (malformed encoding, NUL byte, escape from root, or a dotfile such as .git).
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
  return filePath;
}
