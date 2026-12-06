export default function EditorialPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs mb-3">
        Standards
      </span>
      <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#0F172A] mb-6">
        Editorial Policy
      </h1>
      <div className="editorial-body">
        <p>
          Every report published on <strong>New Political Era</strong> adheres to
          strict standards of accuracy, fairness, and editorial independence.
        </p>
        <h2>Verification &amp; Fact-Checking</h2>
        <p>
          Claims of fact—especially those involving public officials, legislation,
          or citizen complaints—are cross-checked against primary documents,
          official records, or multiple independent sources before publication.
        </p>
        <h2>Corrections Policy</h2>
        <p>
          When an error is identified, we correct it promptly and transparently
          with an editorial note detailing what was updated.
        </p>
        <h2>Independence</h2>
        <p>
          Our newsroom operates independently of political parties, corporate
          lobbyists, and advertisers. Opinion and analysis pieces are clearly
          distinguished from straight news reporting.
        </p>
      </div>
    </div>
  );
}
