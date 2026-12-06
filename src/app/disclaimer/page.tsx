export default function DisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs mb-3">
        Legal
      </span>
      <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#0F172A] mb-6">
        Disclaimer
      </h1>
      <div className="editorial-body">
        <p>
          The information, analysis, and commentary published on{" "}
          <strong>New Political Era</strong> are provided for general
          informational and journalistic purposes only.
        </p>
        <p>
          Views expressed in opinion columns, reader comments, and citizen
          submissions belong solely to their respective authors and do not
          necessarily reflect the official position of New Political Era.
        </p>
        <p>
          While we strive for complete accuracy and timely updates, New Political
          Era makes no warranties regarding the completeness or absolute accuracy
          of third-party data or external links referenced in our reporting.
        </p>
      </div>
    </div>
  );
}
