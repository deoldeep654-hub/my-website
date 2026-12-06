export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs mb-3">
        About Us
      </span>
      <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#0F172A] mb-6">
        New Political Era — Independent Analysis. Fearless Voices.
      </h1>
      <div className="editorial-body">
        <p>
          <strong>New Political Era</strong> is an independent English-language
          political news portal and investigative commentary platform committed to
          rigorous, non-partisan reporting on governance, society, elections, and
          public accountability.
        </p>
        <h2>Our Four Editorial Desks</h2>
        <ul>
          <li>
            <strong>Political Issues:</strong> Parliamentary legislation,
            constitutional checks and balances, fiscal federalism, and foreign
            policy.
          </li>
          <li>
            <strong>Social Issues:</strong> Labor rights, healthcare access,
            education policy, and civil liberties.
          </li>
          <li>
            <strong>Election Issues:</strong> Campaign finance transparency,
            voter registration, polling methodology, and constituency dynamics.
          </li>
          <li>
            <strong>Public Issues:</strong> Municipal infrastructure, transit
            accountability, utility governance, and citizen-submitted grievances.
          </li>
        </ul>
        <p>
          We believe democracy thrives when citizens have access to clear,
          evidence-backed journalism free from partisan spin.
        </p>
      </div>
    </div>
  );
}
