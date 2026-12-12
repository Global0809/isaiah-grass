const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const playback = new WeakMap();
const backings = new WeakMap();
let preferAttachedVideo = false;

export function createSceneVideo() {
  const video = document.createElement('video');
  video.loop = true;
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  return video;
}

function hasVideoFrame(video) {
  return !video.error && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
    video.videoWidth > 0 && video.videoHeight > 0;
}

export function setSceneVideoPlayback(video, active) {
  if (!video.getAttribute('src')) return;

  let state = playback.get(video);
  if (!state) {
    state = { active: false, stillSource: null };
    state.apply = () => {
      if (!reducedMotion.matches) {
        state.stillSource = null;
        if (state.active && document.visibilityState === 'visible') {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
        return;
      }
      video.pause();
      const source = video.currentSrc;
      if (!source || !hasVideoFrame(video) || state.stillSource === source) return;
      state.stillSource = source;
      const frame = Number.isFinite(video.duration)
        ? Math.min(0.85, Math.max(0, video.duration - 0.05))
        : 0.85;
      try { video.currentTime = frame; } catch {}
    };
    playback.set(video, state);
    reducedMotion.addEventListener('change', state.apply);
    document.addEventListener('visibilitychange', state.apply);
    video.addEventListener('loadeddata', state.apply);
  }
  state.active = active;
  state.apply();
}

function attachSceneVideo(video) {
  if (backings.has(video)) return;
  // WebKit can advance unattached native media without uploading visible frames to WebGL.
  const holder = document.createElement('div');
  holder.dataset.sceneMediaBacking = '';
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:fixed;inset:auto auto 0 0;width:2px;height:2px;overflow:hidden;opacity:0;pointer-events:none';
  const resize = () => {
    video.style.cssText = `display:block;width:${video.videoWidth}px;height:${video.videoHeight}px;max-width:none`;
  };
  video.addEventListener('loadedmetadata', resize);
  holder.append(video);
  document.body.append(holder);
  backings.set(video, { holder, resize });
}

export function clearSceneVideo(screen, video) {
  const state = playback.get(video);
  if (state) {
    reducedMotion.removeEventListener('change', state.apply);
    document.removeEventListener('visibilitychange', state.apply);
    video.removeEventListener('loadeddata', state.apply);
    playback.delete(video);
  }

  const backing = backings.get(video);
  if (backing) {
    video.removeEventListener('loadedmetadata', backing.resize);
    backing.holder.remove();
    backings.delete(video);
  }

  const source = video.getAttribute('src');
  if (!source) return;
  video.pause();
  video.removeAttribute('src');
  video.load();

  const blob = screen.objetosBlob.indexOf(source);
  if (blob !== -1) {
    URL.revokeObjectURL(source);
    screen.objetosBlob.splice(blob, 1);
  }
}

function waitForVideoFrame(video, pending, deadlineMs) {
  if (hasVideoFrame(video) || video.error) return Promise.resolve(hasVideoFrame(video));

  return new Promise(resolve => {
    const events = ['loadeddata', 'canplay', 'error'];
    const finish = () => {
      clearTimeout(timeout);
      for (const event of events) video.removeEventListener(event, finish);
      pending.delete(finish);
      resolve(hasVideoFrame(video));
    };
    const timeout = setTimeout(finish, deadlineMs);
    pending.add(finish);
    for (const event of events) video.addEventListener(event, finish);
  });
}

export async function downloadSceneVideo(screen, url, loadBlob, onProgress) {
  if (preferAttachedVideo) {
    if (!screen.disposed) onProgress?.(1);
    return url;
  }

  const controller = new AbortController();
  screen.abortos.add(controller);
  try {
    const blob = await loadBlob(url, {
      prioridad: 'video',
      signal: controller.signal,
      obligatoria: false,
      onProgress,
    });
    if (screen.disposed) return url;
    const source = URL.createObjectURL(blob.type ? blob : new Blob([blob], { type: 'video/mp4' }));
    screen.objetosBlob.push(source);
    return source;
  } catch {
    return url;
  } finally {
    screen.abortos.delete(controller);
    if (!screen.disposed) onProgress?.(1);
  }
}

export async function prepareSceneVideo(screen, video, url, downloaded, updatePlayback, deadlineMs) {
  if (screen.disposed) return false;

  if (downloaded === url) attachSceneVideo(video);
  video.src = downloaded;
  updatePlayback();

  const decoded = await waitForVideoFrame(video, screen.limpiezasCarga, deadlineMs);
  if (screen.disposed) return false;
  if (decoded) return true;
  if (downloaded === url) return false;

  clearSceneVideo(screen, video);
  attachSceneVideo(video);
  video.src = url;
  updatePlayback();
  const nativeDecoded = await waitForVideoFrame(video, screen.limpiezasCarga, deadlineMs);
  if (screen.disposed) return false;
  if (nativeDecoded) preferAttachedVideo = true;
  return nativeDecoded;
}

export async function loadScenePoster(screen, url, loadTexture) {
  if (screen.disposed) return null;
  const controller = new AbortController();
  screen.abortos.add(controller);
  try {
    const path = url.replace(/\.mp4(?=\?|#|$)/i, '.webp');
    if (path === url) return null;
    const texture = await loadTexture(path, { signal: controller.signal, obligatoria: false });
    if (!screen.disposed) return texture;
    texture.dispose();
    return null;
  } catch {
    return null;
  } finally {
    screen.abortos.delete(controller);
  }
}
