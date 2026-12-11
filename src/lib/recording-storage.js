import { tmpdir } from 'node:os';
import { readFile } from 'node:fs/promises';
import { basename, resolve, sep } from 'node:path';

/** Resolve the writable root directory for session/quiz recording chunks. */
export function recordingsRoot(...parts) {
  const base = process.env.RECORDINGS_DIR
    ? resolve(process.env.RECORDINGS_DIR)
    : process.env.VERCEL
      ? resolve(tmpdir(), 'hirelens-recordings')
      : resolve(process.cwd(), 'storage', 'session-recordings');
  return resolve(base, ...parts);
}

/** Check whether targetPath is strictly inside root (case-insensitive on Windows). */
export function isWithinRoot(root, targetPath) {
  const normalizedRoot = resolve(root) + sep;
  const normalizedTarget = resolve(targetPath);
  if (process.platform === 'win32') {
    return normalizedTarget.toLowerCase().startsWith(normalizedRoot.toLowerCase());
  }
  return normalizedTarget.startsWith(normalizedRoot);
}

/** Read and concatenate stored video chunks, returning null if any file is missing on disk. */
export async function readRecordingChunks(roots, chunks) {
  const allowedRoots = [...new Set(roots.filter(Boolean).map(root => resolve(root)))];
  try {
    const buffers = await Promise.all(chunks.map(async chunk => {
      const target = resolve(chunk.filePath);
      if (allowedRoots.some(root => isWithinRoot(root, target))) {
        try {
          return await readFile(target);
        } catch (error) {
          if (error?.code !== 'ENOENT') throw error;
        }
      }
      const fallbackName = basename(target);
      for (const root of allowedRoots) {
        const candidate = resolve(root, fallbackName);
        if (!isWithinRoot(root, candidate)) continue;
        try {
          return await readFile(candidate);
        } catch (error) {
          if (error?.code !== 'ENOENT') throw error;
        }
      }
      const missing = new Error('Recording chunk missing on disk');
      missing.code = 'ENOENT';
      throw missing;
    }));
    return Buffer.concat(buffers);
  } catch (error) {
    if (error?.code === 'ENOENT') return null;
    throw error;
  }
}
