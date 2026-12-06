export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs mb-3">
        Legal
      </span>
      <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#0F172A] mb-6">
        Privacy Policy
      </h1>
      <div className="editorial-body">
        <p>
          <strong>New Political Era</strong> respects the privacy of our readers,
          subscribers, and citizen-desk contributors.
        </p>
        <h2>Data We Collect</h2>
        <ul>
          <li>
            <strong>Reader Alerts:</strong> Email addresses submitted for
            newsletter alerts are used solely to deliver editorial updates.
          </li>
          <li>
            <strong>Citizen Issue Submissions:</strong> Contact details provided
            on the Submit Your Issue page are used only by our editorial team for
            story verification. Confidential submissions are never disclosed
            publicly.
          </li>
          <li>
            <strong>Comments &amp; Polls:</strong> Reader comments display the
            name you choose to submit. Weekly poll votes are recorded anonymously
            in aggregate.
          </li>
        </ul>
      </div>
    </div>
  );
}
