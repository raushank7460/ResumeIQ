export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        Last updated: 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            CareerFit collects your account registration details (name and email address) and
            stores the structured resume analysis reports generated from your uploaded documents.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            2. Resume File Handling
          </h2>
          <p className="mt-2">
            Uploaded PDF and DOCX resume files are processed in memory solely to extract text for
            AI evaluation. Original resume files are not permanently stored on our servers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            3. Data Retention &amp; Deletion
          </h2>
          <p className="mt-2">
            Your analysis reports remain accessible in your Dashboard until you choose to delete
            them. Deleting an analysis permanently removes that report from the database.
          </p>
        </section>
      </div>
    </div>
  );
}
