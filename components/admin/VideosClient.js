'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminIcon } from './AdminIcons';
import { formatBytes } from '../../lib/utils';

const MAX_VIDEO = 500 * 1024 * 1024;
const MAX_IMAGE = 8 * 1024 * 1024;
const ALLOWED_EXT = ['mp4', 'webm', 'mov'];

function extOf(name) {
  return String(name || '').split('.').pop().toLowerCase();
}

function ytThumb(id) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}

function YouTubeFrame({ id }) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${encodeURIComponent(id)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="video-yt-link"
    >
      YouTube&apos;da ochish <AdminIcon name="external" size={14} />
    </a>
  );
}

export default function VideosClient({ initialVideos }) {
  const router = useRouter();
  const [videos, setVideos] = useState(initialVideos);
  useEffect(() => setVideos(initialVideos), [initialVideos]);

  const [mode, setMode] = useState('file');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [file, setFile] = useState(null);
  const [makeActive, setMakeActive] = useState(true);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [edit, setEdit] = useState({ title: '', description: '', youtubeUrl: '', posterUrl: '' });
  const [thumbFailed, setThumbFailed] = useState({});
  const fileInputRef = useRef(null);
  const posterInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (posterPreview) URL.revokeObjectURL(posterPreview);
    };
  }, [posterPreview]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setYoutubeUrl('');
    setFile(null);
    setPosterFile(null);
    if (posterPreview) URL.revokeObjectURL(posterPreview);
    setPosterPreview('');
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (posterInputRef.current) posterInputRef.current.value = '';
  };

  const chooseVideoFile = (f) => {
    setError('');
    setOkMsg('');
    if (!f) return;
    if (!ALLOWED_EXT.includes(extOf(f.name))) {
      setError('Faqat MP4, WebM yoki MOV formatidagi videoni yuklash mumkin.');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (f.size > MAX_VIDEO) {
      setError(`Video 500 MB dan oshmasligi kerak. Tanlangan fayl: ${formatBytes(f.size)}.`);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setFile(f);
    if (!title.trim()) setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim());
  };

  const choosePoster = (f) => {
    setError('');
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(f.type)) {
      setError('Muqova uchun JPG, PNG, WebP yoki AVIF rasm tanlang.');
      return;
    }
    if (f.size > MAX_IMAGE) {
      setError('Muqova rasmi 8 MB dan oshmasligi kerak.');
      return;
    }
    if (posterPreview) URL.revokeObjectURL(posterPreview);
    setPosterFile(f);
    setPosterPreview(URL.createObjectURL(f));
  };

  const uploadImage = async (imageFile, kind, videoId) => {
    const fd = new FormData();
    fd.append('file', imageFile);
    fd.append('kind', kind);
    if (videoId) fd.append('videoId', String(videoId));
    const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Rasmni yuklab bo\'lmadi.');
    return data;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setOkMsg('');
    if (!title.trim()) {
      setError('Video sarlavhasini kiriting.');
      return;
    }
    if (mode === 'file') {
      if (!file) {
        setError('Avval video faylni tanlang yoki sudrab tashlang.');
        return;
      }
      setBusy(true);
      setProgress(0);
      try {
        let posterUrl = '';
        if (posterFile) {
          const img = await uploadImage(posterFile, 'poster');
          posterUrl = img.url;
        }
        const xhr = new XMLHttpRequest();
        const done = new Promise((resolve, reject) => {
          xhr.open('POST', '/api/admin/videos/upload');
          xhr.setRequestHeader('x-file-name', encodeURIComponent(file.name));
          xhr.setRequestHeader('x-title', encodeURIComponent(title.trim()));
          xhr.setRequestHeader('x-description', encodeURIComponent(description.trim()));
          xhr.setRequestHeader('x-poster-url', posterUrl);
          xhr.setRequestHeader('x-make-active', makeActive ? '1' : '0');
          xhr.setRequestHeader('x-file-mime', file.type || 'application/octet-stream');
          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) setProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
          };
          xhr.onload = () => {
            let data = {};
            try {
              data = JSON.parse(xhr.responseText || '{}');
            } catch {
              data = {};
            }
            if (xhr.status >= 200 && xhr.status < 300) resolve(data);
            else reject(new Error(data.error || `Yuklashda xatolik (${xhr.status}).`));
          };
          xhr.onerror = () => reject(new Error('Tarmoq xatosi. Fayl yuklanmadi.'));
          xhr.onabort = () => reject(new Error('Yuklash to\'xtatildi.'));
          xhr.send(file);
        });
        const data = await done;
        setProgress(100);
        setVideos((prev) => [data.video, ...prev.map((v) => (makeActive ? { ...v, is_active: 0 } : v))]);
        setOkMsg('Video yuklandi va saytga joylandi.');
        resetForm();
        setBusy(false);
        router.refresh();
      } catch (err) {
        setError(err.message || 'Videoni yuklab bo\'lmadi.');
        setBusy(false);
      }
      return;
    }

    // YouTube havolasi
    setBusy(true);
    try {
      let posterUrl = '';
      if (posterFile) {
        const img = await uploadImage(posterFile, 'poster');
        posterUrl = img.url;
      }
      const res = await fetch('/api/admin/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ youtubeUrl: youtubeUrl.trim(), title: title.trim(), description: description.trim(), posterUrl, makeActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Video qo\'shilmadi.');
      setVideos((prev) => [data.video, ...prev.map((v) => (makeActive ? { ...v, is_active: 0 } : v))]);
      setOkMsg('YouTube videosi qo\'shildi va saytga joylandi.');
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err.message || 'Video qo\'shilmadi.');
    } finally {
      setBusy(false);
    }
  };

  const patchVideo = async (id, payload, message) => {
    setBusyId(id);
    setError('');
    setOkMsg('');
    try {
      const res = await fetch(`/api/admin/videos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'O\'zgartirish saqlanmadi.');
      if (message) setOkMsg(message);
      return data.video;
    } catch (err) {
      setError(err.message || 'Xatolik yuz berdi.');
      return null;
    } finally {
      setBusyId(null);
    }
  };

  const makeMain = async (v) => {
    const updated = await patchVideo(v.id, { isActive: true }, 'Asosiy video almashtirildi.');
    if (updated) {
      setVideos((prev) => prev.map((x) => (x.id === v.id ? updated : { ...x, is_active: 0 })));
      router.refresh();
    }
  };

  const toggleVisible = async (v) => {
    const updated = await patchVideo(v.id, { isVisible: !v.is_visible }, !v.is_visible ? 'Video saytda ko\'rinadi.' : 'Video saytdan yashirildi.');
    if (updated) {
      setVideos((prev) => prev.map((x) => (x.id === v.id ? updated : x)));
      router.refresh();
    }
  };

  const moveVideo = async (v, direction) => {
    setBusyId(v.id);
    const res = await fetch(`/api/admin/videos/${v.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ move: direction }),
    });
    if (res.ok) {
      setVideos((prev) => {
        const list = [...prev];
        const idx = list.findIndex((x) => x.id === v.id);
        const to = idx + (direction === 'up' ? -1 : 1);
        if (idx >= 0 && to >= 0 && to < list.length) [list[idx], list[to]] = [list[to], list[idx]];
        return list;
      });
      router.refresh();
    } else {
      setError('Tartibni o\'zgartirib bo\'lmadi.');
    }
    setBusyId(null);
  };

  const removeVideo = async (v) => {
    if (!window.confirm(`"${v.title}" o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.`)) return;
    setBusyId(v.id);
    try {
      const res = await fetch(`/api/admin/videos/${v.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'O\'chirilmadi.');
      setVideos((prev) => prev.filter((x) => x.id !== v.id));
      setOkMsg('Video o\'chirildi.');
      router.refresh();
    } catch (err) {
      setError(err.message || 'O\'chirilmadi.');
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (v) => {
    setError('');
    setOkMsg('');
    setEditId(v.id);
    setEdit({
      title: v.title,
      description: v.description || '',
      youtubeUrl: v.source_type === 'youtube' && v.youtube_id ? `https://www.youtube.com/watch?v=${v.youtube_id}` : '',
      posterUrl: v.poster_url || '',
    });
  };

  const saveEdit = async (v) => {
    const payload = { title: edit.title, description: edit.description };
    if (v.source_type === 'youtube') payload.youtubeUrl = edit.youtubeUrl;
    const updated = await patchVideo(v.id, payload, 'Video ma\'lumotlari saqlandi.');
    if (updated) {
      setVideos((prev) => prev.map((x) => (x.id === v.id ? updated : x)));
      setEditId(null);
      router.refresh();
    }
  };

  const replacePoster = async (v, imageFile) => {
    if (!imageFile) return;
    if (imageFile.size > MAX_IMAGE) {
      setError('Muqova rasmi 8 MB dan oshmasligi kerak.');
      return;
    }
    setBusyId(v.id);
    setError('');
    try {
      const data = await uploadImage(imageFile, 'poster', v.id);
      setVideos((prev) => prev.map((x) => (x.id === v.id ? data.video : x)));
      setEdit((e) => ({ ...e, posterUrl: data.video.poster_url }));
      setThumbFailed((prev) => ({ ...prev, [v.id]: false }));
      setOkMsg('Muqova rasmi yangilandi.');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Muqovani yuklab bo\'lmadi.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="video-admin-layout">
      <section className="acard upload-card">
        <div className="acard-head">
          <div>
            <h2>Yangi video qo&apos;shish</h2>
            <p className="acard-sub">Fayl yuklang yoki YouTube havolasini kiriting. Yangi asosiy video saytda darhol ko&apos;rinadi.</p>
          </div>
        </div>

        <div className="seg-tabs" role="tablist" aria-label="Video manbasi">
          <button type="button" role="tab" aria-selected={mode === 'file'} className={mode === 'file' ? 'is-active' : undefined} onClick={() => { setMode('file'); setError(''); }}>
            Fayl yuklash
          </button>
          <button type="button" role="tab" aria-selected={mode === 'youtube'} className={mode === 'youtube' ? 'is-active' : undefined} onClick={() => { setMode('youtube'); setError(''); }}>
            YouTube havolasi
          </button>
        </div>

        <form className="admin-form" onSubmit={submit} noValidate>
          {mode === 'file' ? (
            <div
              className={`dropzone${drag ? ' is-drag' : ''}${file ? ' has-file' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); chooseVideoFile(e.dataTransfer.files?.[0]); }}
            >
              <input
                ref={fileInputRef}
                id="video-file"
                type="file"
                accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                className="sr-only"
                onChange={(e) => chooseVideoFile(e.target.files?.[0])}
              />
              <span className="dropzone-icon">
                <AdminIcon name="upload" size={24} />
              </span>
              {file ? (
                <>
                  <strong>{file.name}</strong>
                  <span>{formatBytes(file.size)} · {extOf(file.name).toUpperCase()} · yuklashga tayyor</span>
                  <label htmlFor="video-file" className="text-link dropzone-change">Boshqa fayl tanlash</label>
                </>
              ) : (
                <>
                  <strong>Videoni shu yerga sudrab tashlang</strong>
                  <span>MP4, WebM yoki MOV · eng ko&apos;p 500 MB</span>
                  <label htmlFor="video-file" className="btn btn-outline btn-sm dropzone-btn">
                    Fayl tanlash
                  </label>
                </>
              )}
            </div>
          ) : (
            <div className="field">
              <label htmlFor="video-yt">YouTube havolasi</label>
              <input
                id="video-yt"
                type="url"
                inputMode="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                required={mode === 'youtube'}
              />
              <p className="field-hint">Havola video bosilganda yuklanadi. YouTube&apos;dagi video «Ommaviy» bo&apos;lishi kerak.</p>
            </div>
          )}

          <div className="field">
            <label htmlFor="video-title">Sarlavha</label>
            <input
              id="video-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masalan: ExaMock qanday ishlaydi"
              maxLength={180}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="video-desc">Qisqa tavsif</label>
            <textarea
              id="video-desc"
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Video nima haqida? (ixtiyoriy)"
              maxLength={800}
            />
          </div>

          <div className="field">
            <label htmlFor="video-poster">Muqova rasmi <span className="alabel-optional">(ixtiyoriy)</span></label>
            <div className="poster-row">
              <div className="poster-preview">
                {posterPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={posterPreview} alt="Muqova ko'rinishi" />
                ) : (
                  <span>16:9 rasm</span>
                )}
              </div>
              <div>
                <input
                  ref={posterInputRef}
                  id="video-poster"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  onChange={(e) => choosePoster(e.target.files?.[0])}
                />
                <label htmlFor="video-poster" className="btn btn-outline btn-sm">Rasm tanlash</label>
                <p className="field-hint">JPG, PNG, WebP yoki AVIF · 8 MB gacha. Bo&apos;sh qoldirsangiz, video&apos;dan olingan kadr yoki standart muqova ishlatiladi.</p>
              </div>
            </div>
          </div>

          <label className="acheck">
            <input type="checkbox" checked={makeActive} onChange={(e) => setMakeActive(e.target.checked)} />
            <span className="acheck-box" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span>Asosiy video qilish — saytda birinchi bo&apos;lib shu ko&apos;rinadi</span>
          </label>

          {busy && (
            <div className="upload-progress" aria-live="polite">
              <div className="upload-progress-head">
                <span>{progress >= 100 ? 'Serverga joylanmoqda...' : 'Yuklanmoqda...'}</span>
                <strong>{progress}%</strong>
              </div>
              <div className="upload-progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          {error && <div className="admin-alert admin-alert--error" role="alert">{error}</div>}
          {okMsg && <div className="admin-alert admin-alert--ok" role="status">{okMsg}</div>}

          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Yuklanmoqda...' : mode === 'file' ? 'Videoni yuklash' : 'YouTube videosini qo\'shish'}
            </button>
          </div>
        </form>
      </section>

      <section className="video-list-col">
        <div className="acard-head video-list-head">
          <div>
            <h2>Saqlangan videolar <span className="acount">{videos.length}</span></h2>
            <p className="acard-sub">Asosiysi saytda katta pleyerda chiqadi. Tartibni o&apos;zgartirish, yashirish yoki o&apos;chirish mumkin.</p>
          </div>
        </div>

        {videos.length === 0 ? (
          <div className="acard aempty">
            <strong>Hozircha video yo&apos;q</strong>
            <p>Chapdagi forma orqali birinchi demo videoni yuklang.</p>
          </div>
        ) : (
          <div className="video-list">
            {videos.map((v, idx) => {
              const isYt = v.source_type === 'youtube';
              const cover = v.poster_url || (isYt && v.youtube_id ? ytThumb(v.youtube_id) : '');
              const isEditing = editId === v.id;
              const working = busyId === v.id;
              return (
                <article key={v.id} className={`video-item${v.is_active ? ' is-active' : ''}${!v.is_visible ? ' is-hidden' : ''}`}>
                  <div className="video-thumb">
                    {cover && !thumbFailed[v.id] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover} alt="" loading="lazy" onError={() => setThumbFailed((prev) => ({ ...prev, [v.id]: true }))} />
                    ) : (
                      <span className="video-thumb-fallback">
                        <AdminIcon name="video" size={26} />
                      </span>
                    )}
                    <span className="video-thumb-type">{isYt ? 'YouTube' : extOf(v.file_url || 'mp4').toUpperCase()}</span>
                  </div>
                  <div className="video-body">
                    <div className="video-title-row">
                      <h3>{v.title}</h3>
                      <div className="video-badges">
                        {v.is_active ? <span className="abadge abadge--violet">Asosiy</span> : null}
                        {!v.is_visible ? <span className="abadge abadge--muted">Yashirin</span> : null}
                      </div>
                    </div>
                    {v.description && <p className="video-desc-text">{v.description}</p>}
                    <p className="video-meta">
                      {isYt ? 'YouTube havolasi' : `${formatBytes(v.size)} · ${v.original_name || 'video'}`}
                    </p>

                    {isEditing ? (
                      <div className="video-edit">
                        <div className="field">
                          <label htmlFor={`ve-title-${v.id}`}>Sarlavha</label>
                          <input id={`ve-title-${v.id}`} type="text" value={edit.title} onChange={(e) => setEdit((p) => ({ ...p, title: e.target.value }))} maxLength={180} />
                        </div>
                        <div className="field">
                          <label htmlFor={`ve-desc-${v.id}`}>Tavsif</label>
                          <textarea id={`ve-desc-${v.id}`} rows="2" value={edit.description} onChange={(e) => setEdit((p) => ({ ...p, description: e.target.value }))} maxLength={800} />
                        </div>
                        {isYt && (
                          <div className="field">
                            <label htmlFor={`ve-yt-${v.id}`}>YouTube havolasi</label>
                            <input id={`ve-yt-${v.id}`} type="url" value={edit.youtubeUrl} onChange={(e) => setEdit((p) => ({ ...p, youtubeUrl: e.target.value }))} />
                          </div>
                        )}
                        <div className="video-edit-poster">
                          <span>Muqova:</span>
                          <label className="btn btn-outline btn-sm" htmlFor={`ve-poster-${v.id}`}>
                            {working ? 'Yuklanmoqda...' : 'Rasmni almashtirish'}
                          </label>
                          <input
                            id={`ve-poster-${v.id}`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            className="sr-only"
                            onChange={(e) => replacePoster(v, e.target.files?.[0])}
                          />
                          {edit.posterUrl && (
                            <button type="button" className="abtn-link abtn-link--danger" disabled={working} onClick={async () => {
                              const updated = await patchVideo(v.id, { posterUrl: '' }, 'Muqova olib tashlandi.');
                              if (updated) { setVideos((prev) => prev.map((x) => (x.id === v.id ? updated : x))); setEdit((p) => ({ ...p, posterUrl: '' })); router.refresh(); }
                            }}>
                              Olib tashlash
                            </button>
                          )}
                        </div>
                        <div className="video-actions">
                          <button type="button" className="btn btn-primary btn-sm" disabled={working} onClick={() => saveEdit(v)}>Saqlash</button>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>Bekor qilish</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {isYt && v.youtube_id && <YouTubeFrame id={v.youtube_id} />}
                        <div className="video-actions">
                          {!v.is_active && (
                            <button type="button" className="btn btn-primary btn-sm" disabled={working} onClick={() => makeMain(v)}>
                              Asosiy qilish
                            </button>
                          )}
                          <button type="button" className="btn btn-outline btn-sm" disabled={working} onClick={() => toggleVisible(v)}>
                            {v.is_visible ? 'Yashirish' : 'Ko\'rsatish'}
                          </button>
                          <button type="button" className="btn btn-outline btn-sm" disabled={working} onClick={() => startEdit(v)}>
                            Tahrirlash
                          </button>
                          <button type="button" className="abtn-icon" disabled={working || idx === 0} onClick={() => moveVideo(v, 'up')} aria-label="Yuqoriga surish" title="Yuqoriga">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          </button>
                          <button type="button" className="abtn-icon" disabled={working || idx === videos.length - 1} onClick={() => moveVideo(v, 'down')} aria-label="Pastga surish" title="Pastga">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          </button>
                          <button type="button" className="abtn-icon abtn-icon--danger" disabled={working} onClick={() => removeVideo(v)} aria-label="O'chirish" title="O'chirish">
                            <AdminIcon name="trash" size={16} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
