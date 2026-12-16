import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, CircleAlert, Plus } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { categories, classifications } from '../../data/taxonomy';
import { useLibrary } from '../../hooks/useLibrary';
import { buildLocalDiscovery, LIMITS, validateSubmission } from '../../lib/validation';
import type { Discovery, SubmissionErrors, SubmissionValues } from '../../types';

const EMPTY_VALUES: SubmissionValues = {
  name: '',
  url: '',
  description: '',
  category: '',
  classification: '',
  tags: '',
};

const FIELD_ORDER: (keyof SubmissionValues)[] = [
  'name',
  'url',
  'description',
  'category',
  'classification',
  'tags',
];

const FIELD_IDS: Record<keyof SubmissionValues, string> = {
  name: 'submission-name',
  url: 'submission-url',
  description: 'submission-description',
  category: 'submission-category',
  classification: 'submission-classification',
  tags: 'submission-tags',
};

interface FieldErrorProps {
  id: string;
  message?: string;
}

function FieldError({ id, message }: FieldErrorProps) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          className="field-error"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          <CircleAlert size={13} strokeWidth={1.9} className="mt-0.5 flex-none" aria-hidden="true" />
          <span>{message}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function SubmitForm() {
  const { allDiscoveries, addSubmission } = useLibrary();
  const [values, setValues] = useState<SubmissionValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<SubmissionErrors>({});
  const [created, setCreated] = useState<Discovery | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Refs keep rapid edits (paste, autofill, fast typing) from validating stale field values.
  const valuesRef = useRef<SubmissionValues>(EMPTY_VALUES);
  const attemptedRef = useRef(false);

  // Bring the confirmation into view after a successful add.
  useEffect(() => {
    if (!created) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rootRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }, [created]);

  const handleChange = <K extends keyof SubmissionValues>(key: K, value: SubmissionValues[K]) => {
    const next = { ...valuesRef.current, [key]: value };
    valuesRef.current = next;
    setValues(next);
    // After the first submit attempt, keep errors in sync as the user fixes them.
    if (attemptedRef.current) setErrors(validateSubmission(next, allDiscoveries).errors);
  };

  const focusField = (field: keyof SubmissionValues) => {
    window.requestAnimationFrame(() => {
      const id =
        field === 'classification' ? `${FIELD_IDS.classification}-LOST` : FIELD_IDS[field];
      const element = document.getElementById(id);
      if (element) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        element.focus({ preventScroll: true });
        element.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    attemptedRef.current = true;

    const current = valuesRef.current;
    const result = validateSubmission(current, allDiscoveries);
    setErrors(result.errors);

    if (!result.valid || !result.normalized) {
      const firstInvalid = FIELD_ORDER.find((field) => result.errors[field]);
      if (firstInvalid) focusField(firstInvalid);
      return;
    }

    const discovery = buildLocalDiscovery(current, result.normalized, allDiscoveries);
    addSubmission(discovery);

    setCreated(discovery);
    valuesRef.current = EMPTY_VALUES;
    setValues(EMPTY_VALUES);
    setErrors({});
    attemptedRef.current = false;
  };

  const startAnother = () => {
    setCreated(null);
    valuesRef.current = EMPTY_VALUES;
    setValues(EMPTY_VALUES);
    setErrors({});
    attemptedRef.current = false;
  };

  const tagPreview = values.tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  return (
    <div ref={rootRef} className="scroll-mt-28">
      <AnimatePresence mode="wait" initial={false}>
        {created ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="border border-line bg-surface p-6 sm:p-10"
            role="status"
            aria-live="polite"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lime text-lime-ink">
              <Check size={26} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-6 text-lime">Submission confirmed</p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-ink sm:text-4xl">
              Signal added to <span className="font-serif font-normal italic">your archive.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted">
              <span className="text-ink">“{created.title}”</span> is now part of your local collection. You can
              find it in the explorer, on its detail page and in search results.
            </p>

            <div className="mt-6 border border-line bg-bg p-4 text-sm leading-relaxed text-muted">
              <span className="font-medium text-ink">Local only.</span> This submission is stored in this browser
              with LocalStorage. It is not shared with other visitors and does not appear on other devices.
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={`/discoveries/${created.slug}`} className="btn btn-primary">
                View discovery
                <ArrowUpRight size={16} strokeWidth={1.9} aria-hidden="true" />
              </Link>
              <button type="button" onClick={startAnother} className="btn btn-outline">
                <Plus size={16} strokeWidth={2} aria-hidden="true" />
                Add another
              </button>
              <Link to="/explore" className="btn btn-ghost">
                Open explorer
                <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="border border-line bg-surface p-5 sm:p-8"
            aria-label="Submit a discovery"
          >
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Name */}
              <div>
                <label htmlFor={FIELD_IDS.name} className="field-label">
                  <span>
                    Website name <span className="text-lime">*</span>
                  </span>
                  <span className="normal-case tracking-normal text-faint">
                    {values.name.length}/{LIMITS.nameMax}
                  </span>
                </label>
                <input
                  id={FIELD_IDS.name}
                  type="text"
                  value={values.name}
                  onChange={(event) => handleChange('name', event.target.value)}
                  placeholder="e.g. The Session"
                  maxLength={LIMITS.nameMax}
                  autoComplete="off"
                  aria-required="true"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'submission-name-error' : undefined}
                  className="field-input"
                />
                <FieldError id="submission-name-error" message={errors.name} />
              </div>

              {/* URL */}
              <div>
                <label htmlFor={FIELD_IDS.url} className="field-label">
                  <span>
                    Website URL <span className="text-lime">*</span>
                  </span>
                </label>
                <input
                  id={FIELD_IDS.url}
                  type="text"
                  inputMode="url"
                  value={values.url}
                  onChange={(event) => handleChange('url', event.target.value)}
                  placeholder="thesession.org"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-required="true"
                  aria-invalid={Boolean(errors.url)}
                  aria-describedby={errors.url ? 'submission-url-error' : 'submission-url-hint'}
                  className="field-input"
                />
                {errors.url ? (
                  <FieldError id="submission-url-error" message={errors.url} />
                ) : (
                  <p id="submission-url-hint" className="field-hint">
                    https:// is added if you leave it out. Duplicate links are rejected.
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label htmlFor={FIELD_IDS.category} className="field-label">
                  <span>
                    Category <span className="text-lime">*</span>
                  </span>
                </label>
                <select
                  id={FIELD_IDS.category}
                  value={values.category}
                  onChange={(event) => handleChange('category', event.target.value as SubmissionValues['category'])}
                  aria-required="true"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? 'submission-category-error' : undefined}
                  className="field-select"
                >
                  <option value="" disabled>
                    Choose a territory
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <FieldError id="submission-category-error" message={errors.category} />
              </div>

              {/* Tags */}
              <div>
                <label htmlFor={FIELD_IDS.tags} className="field-label">
                  <span>
                    Tags <span className="text-lime">*</span>
                  </span>
                  <span className="normal-case tracking-normal text-faint">
                    {tagPreview.length}/{LIMITS.tagsMax}
                  </span>
                </label>
                <input
                  id={FIELD_IDS.tags}
                  type="text"
                  value={values.tags}
                  onChange={(event) => handleChange('tags', event.target.value)}
                  placeholder="music, archive, ireland"
                  autoComplete="off"
                  aria-required="true"
                  aria-invalid={Boolean(errors.tags)}
                  aria-describedby={errors.tags ? 'submission-tags-error' : 'submission-tags-hint'}
                  className="field-input"
                />
                {errors.tags ? (
                  <FieldError id="submission-tags-error" message={errors.tags} />
                ) : (
                  <p id="submission-tags-hint" className="field-hint">
                    Up to 5 tags, separated by commas.
                  </p>
                )}
                {tagPreview.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5" aria-hidden="true">
                    {tagPreview.slice(0, 6).map((tag, i) => (
                      <span
                        key={`${tag}-${i}`}
                        className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
                      >
                        #{tag.toLowerCase().replace(/\s+/g, '-')}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="sm:col-span-2">
                <label htmlFor={FIELD_IDS.description} className="field-label">
                  <span>
                    Description <span className="text-lime">*</span>
                  </span>
                  <span className="normal-case tracking-normal text-faint">
                    {values.description.length}/{LIMITS.descriptionMax}
                  </span>
                </label>
                <textarea
                  id={FIELD_IDS.description}
                  value={values.description}
                  onChange={(event) => handleChange('description', event.target.value)}
                  placeholder="What is it, and why would someone want to open it?"
                  rows={4}
                  maxLength={LIMITS.descriptionMax}
                  aria-required="true"
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? 'submission-description-error' : 'submission-description-hint'
                  }
                  className="field-textarea"
                />
                {errors.description ? (
                  <FieldError id="submission-description-error" message={errors.description} />
                ) : (
                  <p id="submission-description-hint" className="field-hint">
                    {LIMITS.descriptionMin}–{LIMITS.descriptionMax} characters. Tell us what it is and why it is
                    worth a visit.
                  </p>
                )}
              </div>

              {/* Classification */}
              <fieldset
                className="sm:col-span-2"
                aria-describedby={errors.classification ? 'submission-classification-error' : undefined}
              >
                <legend className="field-label w-full">
                  <span>
                    Classification <span className="text-lime">*</span>
                  </span>
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {classifications.map((classification) => {
                    const selected = values.classification === classification.id;
                    return (
                      <label
                        key={classification.id}
                        className={`choice-card relative flex cursor-pointer items-start gap-3 border p-3.5 transition-colors duration-200 ${
                          selected
                            ? 'border-lime bg-lime/[0.06]'
                            : 'border-line bg-bg hover:border-line-strong'
                        }`}
                      >
                        <input
                          id={`${FIELD_IDS.classification}-${classification.id}`}
                          type="radio"
                          name="classification"
                          value={classification.id}
                          checked={selected}
                          onChange={() => handleChange('classification', classification.id)}
                          className="sr-only"
                          aria-required="true"
                          aria-invalid={Boolean(errors.classification)}
                        />
                        <span
                          className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full border"
                          style={{ borderColor: selected ? classification.color : 'var(--color-line-strong)' }}
                          aria-hidden="true"
                        >
                          {selected && (
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: classification.color }}
                            />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span
                            className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em]"
                            style={{ color: selected ? classification.color : 'var(--color-ink)' }}
                          >
                            {classification.label}
                          </span>
                          <span className="mt-1 block text-xs leading-snug text-muted">
                            {classification.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <FieldError id="submission-classification-error" message={errors.classification} />
              </fieldset>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" className="btn btn-primary btn-lg w-full sm:w-auto">
                <Plus size={17} strokeWidth={2} aria-hidden="true" />
                Add to archive
              </button>
              <p className="max-w-xs text-xs leading-relaxed text-faint">
                Stored in this browser only. Nothing is uploaded or shared.
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
