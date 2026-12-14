import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, Trash2, X, Check, Image as Picture } from 'lucide-react';

const choices = ['luana', 'teresa', 'alex', 'nuno'];
const maxSize = 12 * 1024 * 1024;

export function portraitOf(profile) {
  if (profile?.avatarData?.startsWith('data:image/jpeg;base64,')) return profile.avatarData;
  if (profile?.avatar === null) return null;
  const name = choices.map((k) => 'estudante-' + k).includes(profile?.avatar)
    ? profile.avatar
    : 'estudante-luana';
  return 'academia/media/' + name + '-360.webp';
}
export function initials(name) {
  return (
    (name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join('')
      .toUpperCase() || 'E'
  );
}

// Só a cópia redimensionada é guardada no perfil de demonstração, sem o ficheiro original.
function thumbnail(source, width, height) {
  if (!width || !height) throw Error('empty');
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 480;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#eadcc3';
  ctx.fillRect(0, 0, 384, 480);
  const crop = Math.min(width / 4, height / 5);
  ctx.drawImage(
    source,
    (width - crop * 4) / 2,
    (height - crop * 5) / 2,
    4 * crop,
    5 * crop,
    0,
    0,
    384,
    480,
  );
  return canvas.toDataURL('image/jpeg', 0.87);
}

export function PhotoPicker({ profile, change, onBusy }) {
  const [error, warn] = useState('');
  const [mode, setMode] = useState('idle');
  const file = useRef(null),
    capture = useRef(null),
    video = useRef(null),
    stream = useRef(null);
  const active = useRef(true);
  const src = portraitOf(profile);
  const busy = mode !== 'idle';
  const live = mode === 'camera';
  function stop() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  }
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      stop();
      onBusy(false);
    };
  }, [onBusy]);
  function status(next) {
    setMode(next);
    onBusy(next !== 'idle');
  }
  function select(avatar = null, avatarData = null) {
    stop();
    status('idle');
    warn('');
    change({ avatar, avatarData });
  }
  async function load(event) {
    const image = event.target.files?.[0];
    event.target.value = '';
    if (!image) return;
    warn('');
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(image.type) || image.size > maxSize) {
      warn('Escolha uma fotografia de até 12 MB em JPEG, PNG, WebP ou HEIC compatível.');
      return;
    }
    status('file');
    let bitmap;
    try {
      bitmap = await createImageBitmap(image);
      if (!active.current) return;
      select(null, thumbnail(bitmap, bitmap.width, bitmap.height));
    } catch {
      if (active.current) {
        warn('Não foi possível ler a fotografia. Experimente um ficheiro JPEG ou PNG.');
        status('idle');
      }
    } finally {
      bitmap?.close();
    }
  }
  async function startCamera() {
    warn('');
    if (matchMedia('(pointer:coarse)').matches || !navigator.mediaDevices?.getUserMedia) {
      capture.current.click();
      return;
    }
    status('opening');
    try {
      const cam = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user' },
      });
      if (!active.current) {
        cam.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = cam;
      video.current.srcObject = cam;
      await video.current.play();
      if (active.current) status('camera');
    } catch {
      stop();
      if (active.current) {
        status('idle');
        warn('Câmara indisponível. Pode permitir o acesso ou carregar um ficheiro.');
      }
    }
  }
  function shoot() {
    const camera = video.current;
    try {
      select(null, thumbnail(camera, camera.videoWidth, camera.videoHeight));
    } catch {
      warn('Aguarde que a câmara esteja pronta e tente de novo.');
    }
  }
  return (
    <div className="photo-picker" aria-busy={busy}>
      <div className="photo-choice">
        <div className="photo-preview">
          <video hidden={!live} playsInline muted ref={video} aria-label="Pré-visualização da câmara" />
          {!live &&
            (src ? (
              <img src={src} alt="Foto escolhida" data-source={profile.avatarData ? 'local' : 'sample'} />
            ) : (
              <span>{initials(profile.name)}</span>
            ))}
        </div>
        <div className="photo-tools">
          <strong aria-live="polite">
            {{ opening: 'A abrir a câmara…', camera: 'Enquadre o rosto', file: 'A preparar a foto…' }[
              mode
            ] || (src ? 'Foto de perfil' : 'Ainda sem foto')}
          </strong>
          <input
            ref={file}
            data-photo-file=""
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={load}
          />
          <input ref={capture} hidden type="file" accept="image/*" capture="user" onChange={load} />
          {live ? (
            <>
              <button type="button" onClick={shoot}>
                <Check /> Usar foto
              </button>
              <button
                type="button"
                onClick={() => {
                  stop();
                  status('idle');
                }}
              >
                <X />
                Cancelar
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={startCamera}>
                <Camera />
                Tirar foto
              </button>
              <button type="button" disabled={busy} onClick={() => file.current.click()}>
                <Upload />
                {src ? (
                  'Trocar foto'
                ) : (
                  <span>
                    Carregar<span className="photo-file-word"> ficheiro</span>
                  </span>
                )}
              </button>
              {src && (
                <button type="button" className="remove-photo" disabled={busy} onClick={() => select()}>
                  <Trash2 /> Remover foto
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <small>A foto é opcional e fica apenas neste navegador. Use uma imagem de ensaio.</small>
      <details className="portraits">
        <summary>
          <Picture /> Usar um retrato de exemplo
        </summary>
        <div>
          {choices.map((person) => (
            <button
              type="button"
              key={person}
              disabled={busy}
              aria-pressed={profile.avatar === 'estudante-' + person}
              onClick={() => select('estudante-' + person)}
            >
              <img alt={person} src={'academia/media/estudante-' + person + '-96.webp'} />
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
