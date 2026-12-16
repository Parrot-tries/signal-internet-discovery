import { SubmitForm } from '../components/forms/SubmitForm';
import { PageTransition } from '../components/ui/PageTransition';
import { Reveal } from '../components/ui/Reveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const GUIDELINES = [
  'It does one thing with care, or tries something odd on purpose.',
  'It is public and reachable without an account or a paywall.',
  'You would actually send it to a curious friend.',
];

export function SubmitPage() {
  useDocumentTitle('Submit a discovery');

  return (
    <PageTransition>
      <section className="shell pb-20 pt-10 lg:pb-28 lg:pt-14">
        <Reveal immediate className="grid gap-8 border-b border-line pb-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <p className="eyebrow flex items-center gap-3">
              <span className="text-lime">(04)</span>
              <span>Contribute a signal</span>
            </p>
            <h1 className="mt-4 text-[clamp(2.75rem,6.4vw,5.5rem)] font-medium leading-[0.94] tracking-[-0.055em] text-ink">
              Know a corner <span className="font-serif font-normal italic">we missed?</span>
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted lg:col-span-4 lg:pb-1">
            Send in a website worth a second look. In this MVP, your submission is saved to your own browser and
            appears instantly in your archive.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <SubmitForm />
          </div>

          <aside className="lg:col-span-4" aria-label="About submissions">
            <div className="border border-line bg-surface p-6">
              <p className="eyebrow text-lime">How this works</p>
              <h2 className="mt-3 text-xl font-medium tracking-[-0.025em] text-ink">A local-first MVP.</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Submissions are stored in this browser with LocalStorage. They appear in the Explorer and on their
                own detail pages, but they are not uploaded and not shared with other visitors.
              </p>

              <div className="mt-6 border-t border-line pt-5">
                <p className="eyebrow">What makes a good signal</p>
                <ul className="mt-4 space-y-3">
                  {GUIDELINES.map((guideline, i) => (
                    <li key={guideline} className="flex gap-3 text-sm leading-relaxed text-muted">
                      <span className="mt-0.5 font-mono text-[10px] text-lime" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{guideline}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-line pt-5">
                <p className="eyebrow">Before you submit</p>
                <p className="mt-2 text-xs leading-relaxed text-faint">
                  Use the public address of the site, for example{' '}
                  <span className="font-mono text-muted">thesession.org</span>. Duplicate links are checked against
                  the whole archive.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
