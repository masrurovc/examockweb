'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { APPLICATION_TOPICS, APPLICATION_FORMATS } from '../lib/defaults';
import { formatPhoneUz, isValidUzPhone, telHref } from '../lib/utils';
import { ArrowIcon, CheckIcon, MailIcon, PhoneIcon } from './PhoneIcon';

const EMPTY = {
  topic: APPLICATION_TOPICS[0],
  school: '',
  district: '',
  name: '',
  phone: '',
  students: '',
  format: '',
  subjects: '',
  comment: '',
  consent: false,
  website: '',
};

export default function ApplicationForm({ phone, email, heading, compact = false, labels }) {
  const searchParams = useSearchParams();
  const topicParam = searchParams.get('mavzu');
  const initialTopic = useMemo(() => {
    if (topicParam && APPLICATION_TOPICS.includes(topicParam)) return topicParam;
    return APPLICATION_TOPICS[0];
  }, [topicParam]);

  const [form, setForm] = useState({ ...EMPTY, topic: initialTopic });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [serverError, setServerError] = useState('');
  const [sentName, setSentName] = useState('');
  const formRef = useRef(null);
  const successRef = useRef(null);

  useEffect(() => {
    setForm((f) => ({ ...f, topic: initialTopic }));
  }, [initialTopic]);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next = {};
    if (!form.school.trim()) next.school = labels.errSchool;
    if (!form.name.trim()) next.name = labels.errName;
    if (!form.phone.trim()) next.phone = labels.errPhone;
    else if (!isValidUzPhone(form.phone)) next.phone = labels.errPhoneFormat;
    if (form.students && (Number(form.students) < 1 || Number(form.students) > 10000 || !Number.isFinite(Number(form.students)))) {
      next.students = labels.errStudents;
    }
    if (!form.consent) next.consent = labels.errConsent;
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      const firstKey = Object.keys(next)[0];
      formRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) {
          const mapped = {};
          for (const [k, v] of Object.entries(data.errors)) {
            if (k === 'school') mapped.school = labels.errSchool;
            else if (k === 'name') mapped.name = labels.errName;
            else if (k === 'phone') mapped.phone = labels.errPhoneFormat;
            else if (k === 'students') mapped.students = labels.errStudents;
            else if (k === 'consent') mapped.consent = labels.errConsent;
            else mapped[k] = v;
          }
          setErrors(mapped);
        }
        setServerError(data.error && !data.errors ? data.error : labels.errSend);
        setStatus('error');
        return;
      }
      setSentName(form.name.trim().split(' ')[0] || '');
      setStatus('success');
    } catch {
      setServerError(labels.errNet);
      setStatus('error');
    }
  };

  const reset = () => {
    setForm({ ...EMPTY, topic: initialTopic });
    setErrors({});
    setServerError('');
    setStatus('idle');
  };

  return (
    <div className={`app-form-wrap${compact ? ' is-compact' : ''}`}>
      {status === 'success' ? (
        <div className="form-success" role="status" tabIndex={-1} ref={successRef}>
          <span className="form-success-icon">
            <CheckIcon size={34} strokeWidth={2.2} />
          </span>
          <p className="eyebrow eyebrow--plain">{labels.okEyebrow}</p>
          <h2>{sentName ? labels.okTitleName.replaceAll('{name}', sentName) : labels.okTitle}</h2>
          <p>{labels.okText}</p>
          <div className="form-success-actions">
            <a href={telHref(phone)} className="btn btn-primary">
              <PhoneIcon size={17} /> {phone}
            </a>
            <a href={`mailto:${email}`} className="btn btn-outline">
              <MailIcon size={17} /> {labels.okEmail}
            </a>
          </div>
          <button type="button" className="text-link form-again" onClick={reset}>
            {labels.okAgain}
          </button>
        </div>
      ) : (
        <>
          {heading && (
            <div className="app-form-heading">
              <h2>{heading}</h2>
              <p>{labels.requiredNote}</p>
            </div>
          )}
          <form className="app-form" onSubmit={onSubmit} noValidate ref={formRef}>
            <div className="form-grid">
              <div className="field field--full">
                <label htmlFor="af-topic">{labels.topic}</label>
                <div className="select-wrap">
                  <select id="af-topic" name="topic" value={form.topic} onChange={(e) => update('topic', e.target.value)}>
                    {APPLICATION_TOPICS.map((value, i) => (
                      <option key={value} value={value}>
                        {labels.topics[i]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={`field field--full${errors.school ? ' has-error' : ''}`}>
                <label htmlFor="af-school">
                  {labels.school} <span aria-hidden="true">*</span>
                </label>
                <input
                  id="af-school"
                  name="school"
                  type="text"
                  autoComplete="organization"
                  placeholder={labels.schoolPh}
                  value={form.school}
                  onChange={(e) => update('school', e.target.value)}
                  maxLength={160}
                  aria-invalid={Boolean(errors.school)}
                  aria-describedby={errors.school ? 'af-school-err' : undefined}
                  required
                />
                {errors.school && <p className="field-error" id="af-school-err">{errors.school}</p>}
              </div>

              <div className="field">
                <label htmlFor="af-district">{labels.district}</label>
                <input
                  id="af-district"
                  name="district"
                  type="text"
                  placeholder={labels.districtPh}
                  value={form.district}
                  onChange={(e) => update('district', e.target.value)}
                  maxLength={120}
                />
              </div>

              <div className={`field${errors.name ? ' has-error' : ''}`}>
                <label htmlFor="af-name">
                  {labels.name} <span aria-hidden="true">*</span>
                </label>
                <input
                  id="af-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={labels.namePh}
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  maxLength={120}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'af-name-err' : undefined}
                  required
                />
                {errors.name && <p className="field-error" id="af-name-err">{errors.name}</p>}
              </div>

              <div className={`field${errors.phone ? ' has-error' : ''}`}>
                <label htmlFor="af-phone">
                  {labels.phone} <span aria-hidden="true">*</span>
                </label>
                <input
                  id="af-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+998 90 123 45 67"
                  value={form.phone}
                  onChange={(e) => update('phone', formatPhoneUz(e.target.value))}
                  onFocus={() => {
                    if (!form.phone) update('phone', '+998 ');
                  }}
                  maxLength={19}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'af-phone-err' : 'af-phone-hint'}
                  required
                />
                {errors.phone ? (
                  <p className="field-error" id="af-phone-err">{errors.phone}</p>
                ) : (
                  <p className="field-hint" id="af-phone-hint">{labels.phoneHint}</p>
                )}
              </div>

              <div className={`field${errors.students ? ' has-error' : ''}`}>
                <label htmlFor="af-students">{labels.students}</label>
                <input
                  id="af-students"
                  name="students"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="10000"
                  step="1"
                  placeholder="60"
                  value={form.students}
                  onChange={(e) => update('students', e.target.value)}
                  aria-invalid={Boolean(errors.students)}
                  aria-describedby={errors.students ? 'af-students-err' : undefined}
                />
                {errors.students && <p className="field-error" id="af-students-err">{errors.students}</p>}
              </div>

              <div className="field">
                <label htmlFor="af-format">{labels.format}</label>
                <div className="select-wrap">
                  <select id="af-format" name="format" value={form.format} onChange={(e) => update('format', e.target.value)}>
                    <option value="">{labels.formatNone}</option>
                    {APPLICATION_FORMATS.map((value, i) => (
                      <option key={value} value={value}>
                        {labels.formats[i]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="af-subjects">{labels.subjects}</label>
                <input
                  id="af-subjects"
                  name="subjects"
                  type="text"
                  placeholder={labels.subjectsPh}
                  value={form.subjects}
                  onChange={(e) => update('subjects', e.target.value)}
                  maxLength={200}
                />
              </div>

              <div className="field field--full">
                <label htmlFor="af-comment">{labels.comment}</label>
                <textarea
                  id="af-comment"
                  name="comment"
                  rows="3"
                  placeholder={labels.commentPh}
                  value={form.comment}
                  onChange={(e) => update('comment', e.target.value)}
                  maxLength={1200}
                />
              </div>

              {/* Spam qopqoni: odam bu maydonni ko'rmaydi va to'ldirmaydi. */}
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="af-website">Website</label>
                <input
                  id="af-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => update('website', e.target.value)}
                />
              </div>

              <div className={`field field--full field--consent${errors.consent ? ' has-error' : ''}`}>
                <label className="checkbox-line" htmlFor="af-consent">
                  <input
                    id="af-consent"
                    name="consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => update('consent', e.target.checked)}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? 'af-consent-err' : undefined}
                    required
                  />
                  <span className="checkbox-box" aria-hidden="true">
                    <CheckIcon size={13} strokeWidth={3} />
                  </span>
                  <span>
                    {labels.consent}{' '}
                    <Link href="/maxfiylik-siyosati" target="_blank">
                      {labels.privacy}
                    </Link>
                  </span>
                </label>
                {errors.consent && <p className="field-error" id="af-consent-err">{errors.consent}</p>}
              </div>
            </div>

            {status === 'error' && serverError && (
              <div className="form-alert" role="alert">
                {serverError}
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-lg" disabled={status === 'sending'}>
                {status === 'sending' ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> {labels.sending}
                  </>
                ) : (
                  <>
                    {labels.submit} <ArrowIcon size={18} />
                  </>
                )}
              </button>
              <p className="form-privacy">{labels.privacyNote}</p>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
