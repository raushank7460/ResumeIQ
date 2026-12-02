export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        Last updated: 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            1. Service Scope
          </h2>
          <p className="mt-2">
            CareerFit provides automated AI-powered resume feedback, quality scoring, and estimated
            ATS compatibility evaluations based strictly on the document you upload.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            2. Estimated ATS Evaluation
          </h2>
          <p className="mt-2">
            The ATS Compatibility Score and recommendations are informational estimates only and do
            not guarantee interviews, shortlisting, or employment outcomes.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            3. Acceptable Use
          </h2>
          <p className="mt-2">
            You agree to upload only valid PDF or DOCX resume documents up to 5 MB in size and to
            keep your account credentials secure.
          </p>
        </section>
      </div>
    </div>
  );
}
