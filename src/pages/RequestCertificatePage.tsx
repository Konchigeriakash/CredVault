import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ChevronDown, Loader2 } from 'lucide-react';
import { CitizenLayout } from '../components/CitizenLayout';
import { INDIAN_STATES, INDIAN_UNION_TERRITORIES } from '../data/indianStates';
import { ApiError, credVaultService } from '../services/credVaultService';
import type { CreateApplicationResult, Gender } from '../types';

interface FormErrors {
  name?: string;
  phone?: string;
  gender?: string;
  city?: string;
  state?: string;
}

const GENDERS: readonly Gender[] = ['Male', 'Female', 'Other'];

export function RequestCertificatePage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    result: CreateApplicationResult;
    applicantName: string;
    location: string;
  } | null>(null);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Name is required.';

    const trimmedPhone = phone.trim().replace(/[\s-]/g, '');
    if (!trimmedPhone) {
      next.phone = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(trimmedPhone)) {
      next.phone = 'Enter a valid 10-digit phone number.';
    }

    if (!gender) next.gender = 'Please select a gender.';
    if (!city.trim()) next.city = 'City is required.';
    if (!state.trim()) next.state = 'State is required.';
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || !gender) return;

    setSubmitting(true);
    try {
      const cleanedPhone = phone.trim().replace(/[\s-]/g, '');
      const result = await credVaultService.createApplication({
        name: name.trim(),
        phone: cleanedPhone,
        gender,
        city: city.trim(),
        state: state.trim(),
      });
      setSubmitted({
        result,
        applicantName: name.trim(),
        location: `${city.trim()}, ${state.trim()}`,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) setErrors(err.fieldErrors as FormErrors);
        setApiError(err.message);
      } else {
        setApiError('Something went wrong while submitting your request.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setName('');
    setPhone('');
    setGender('');
    setCity('');
    setState('');
    setErrors({});
    setApiError(null);
    setSubmitted(null);
  }

  return (
    <CitizenLayout>
      <div className="mx-auto w-full max-w-2xl flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[36px] sm:leading-[44px] tracking-[-0.5px] font-bold text-on-surface">
            Request Certificate
          </h1>
          <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
            Complete the citizen details below to submit a new certificate application.
          </p>
        </div>

        {submitted ? (
          <article
            role="status"
            className="animate-surface-enter rounded-[12px] border border-success bg-surface-container-lowest p-6 sm:p-8 shadow-[0_4px_20px_-2px_rgba(29,27,26,0.06)] flex flex-col gap-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-container text-on-success-container">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface">
                  Application submitted successfully!
                </h2>
                <p className="font-mono text-[15px] leading-[22px] font-bold text-primary">
                  Application ID: {submitted.result.applicationId}
                </p>
                <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                  Save this Application ID to check your review status on the Track Application page.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-[8px] bg-surface-container-low p-4">
              <div>
                <dt className="font-label text-[12px] font-semibold text-on-surface-variant">Applicant</dt>
                <dd className="font-body text-[14px] text-on-surface">{submitted.applicantName}</dd>
              </div>
              <div>
                <dt className="font-label text-[12px] font-semibold text-on-surface-variant">Location</dt>
                <dd className="font-body text-[14px] text-on-surface">{submitted.location}</dd>
              </div>
              <div>
                <dt className="font-label text-[12px] font-semibold text-on-surface-variant">Status</dt>
                <dd className="font-body text-[14px] font-semibold text-warning">{submitted.result.status}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/track?id=${encodeURIComponent(submitted.result.applicationId)}`}
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 font-label text-[14px] font-semibold text-on-primary transition-colors duration-120 hover:bg-primary-container"
              >
                Track Application
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-2.5 font-label text-[14px] font-semibold text-on-surface transition-colors duration-120 hover:bg-surface-container-low"
              >
                Submit Another
              </button>
            </div>
          </article>
        ) : (
          <article className="rounded-[12px] border border-outline-variant/60 bg-surface-container-lowest p-6 sm:p-8 shadow-[0_4px_20px_-2px_rgba(29,27,26,0.06)]">
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
              {apiError && (
                <div
                  role="alert"
                  className="animate-surface-enter rounded-[8px] border border-error bg-error-container/40 px-4 py-3 flex items-start gap-2.5"
                >
                  <AlertCircle className="h-[18px] w-[18px] text-error shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="font-body text-[13px] leading-[18px] text-on-error-container">
                    {apiError}
                  </span>
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                  Name
                </span>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Enter full name"
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full rounded-[8px] border bg-surface-container-lowest px-4 py-2.5 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 transition-colors ${
                    errors.name
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-outline-variant focus:border-primary focus:ring-primary/20'
                  }`}
                />
                {errors.name && (
                  <span role="alert" className="font-body text-[13px] text-error">
                    {errors.name}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                  Phone
                </span>
                <input
                  type="tel"
                  name="phone"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="e.g., 9876543210"
                  aria-invalid={Boolean(errors.phone)}
                  className={`w-full rounded-[8px] border bg-surface-container-lowest px-4 py-2.5 font-mono text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 transition-colors ${
                    errors.phone
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-outline-variant focus:border-primary focus:ring-primary/20'
                  }`}
                />
                {errors.phone && (
                  <span role="alert" className="font-body text-[13px] text-error">
                    {errors.phone}
                  </span>
                )}
              </label>

              <fieldset className="flex flex-col gap-2">
                <legend className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface mb-1">
                  Gender
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {GENDERS.map((option) => {
                    const selected = gender === option;
                    return (
                      <label
                        key={option}
                        className={`flex items-center gap-2.5 rounded-[8px] border px-4 py-2.5 cursor-pointer transition-colors ${
                          selected
                            ? 'border-primary bg-surface-container-low'
                            : 'border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={option}
                          checked={selected}
                          onChange={() => {
                            setGender(option);
                            if (errors.gender) {
                              setErrors((prev) => ({ ...prev, gender: undefined }));
                            }
                          }}
                          className="h-4 w-4 border-outline-variant text-primary focus:ring-primary"
                        />
                        <span className="font-body text-[15px] text-on-surface">{option}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.gender && (
                  <span role="alert" className="font-body text-[13px] text-error">
                    {errors.gender}
                  </span>
                )}
              </fieldset>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                    City
                  </span>
                  <input
                    type="text"
                    name="city"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                    }}
                    placeholder="Enter city"
                    aria-invalid={Boolean(errors.city)}
                    className={`w-full rounded-[8px] border bg-surface-container-lowest px-4 py-2.5 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 transition-colors ${
                      errors.city
                        ? 'border-error focus:border-error focus:ring-error/20'
                        : 'border-outline-variant focus:border-primary focus:ring-primary/20'
                    }`}
                  />
                  {errors.city && (
                    <span role="alert" className="font-body text-[13px] text-error">
                      {errors.city}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                    State
                  </span>
                  <div className="relative">
                    <select
                      name="state"
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        if (errors.state) setErrors((prev) => ({ ...prev, state: undefined }));
                      }}
                      aria-invalid={Boolean(errors.state)}
                      className={`w-full appearance-none rounded-[8px] border bg-surface-container-lowest pl-4 pr-10 py-2.5 font-body text-[15px] focus:outline-none focus:ring-2 transition-colors ${
                        state ? 'text-on-surface' : 'text-on-surface-variant/70'
                      } ${
                        errors.state
                          ? 'border-error focus:border-error focus:ring-error/20'
                          : 'border-outline-variant focus:border-primary focus:ring-primary/20'
                      }`}
                    >
                      <option value="">Select state</option>
                      <optgroup label="States">
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s} className="text-on-surface">
                            {s}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Union Territories">
                        {INDIAN_UNION_TERRITORIES.map((ut) => (
                          <option key={ut} value={ut} className="text-on-surface">
                            {ut}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.state && (
                    <span role="alert" className="font-body text-[13px] text-error">
                      {errors.state}
                    </span>
                  )}
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-4">
                <Link
                  to="/"
                  className="font-label text-[13px] leading-[18px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-label text-[15px] leading-[20px] font-semibold text-on-primary transition-colors duration-120 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{submitting ? 'Submitting...' : 'Submit'}</span>
                </button>
              </div>
            </form>
          </article>
        )}
      </div>
    </CitizenLayout>
  );
}
