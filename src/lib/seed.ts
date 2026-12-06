import type Database from "better-sqlite3";

const SEED_ARTICLES = [
  {
    title: "Parliamentary Reform Bill Sparks Fierce Debate Over Executive Accountability",
    slug: "parliamentary-reform-bill-sparks-fierce-debate",
    category: "Political Issues",
    category_slug: "political-issues",
    author: "Eleanor Vance",
    excerpt:
      "Lawmakers clashed during a marathon session over proposed transparency mandates that would require real-time disclosure of ministerial briefings.",
    content: `## A Turning Point for Legislative Oversight

In a tense six-hour floor debate, members across party lines squared off over the **Parliamentary Accountability and Transparency Bill**, legislation designed to restore committee subpoena powers and mandate public release of executive policy memos within thirty days.

Proponents argue that decades of executive centralization have eroded the constitutional balance of power. "When committees cannot compel testimony from senior secretaries, oversight becomes ceremonial," noted the bill's lead sponsor during closing remarks.

### Key Provisions Under Scrutiny

- **Mandatory Briefings:** Cabinet departments would be required to publish impact assessments before major regulatory orders take effect.
- **Independent Budget Office Expansion:** Grants non-partisan analysts direct access to procurement contracts exceeding \$10 million.
- **Whistleblower Safeguards:** Establishes an independent tribunal to hear retaliation claims from civil servants.

### What Happens Next

The bill now advances to the Joint Constitutional Committee, where amendments regarding national security exemptions are expected to dominate next week's hearings. Political analysts view the upcoming vote as a bellwether for coalition stability ahead of the autumn legislative calendar.`,
    featured_image: "/images/seed/political-1.svg",
    is_pinned: 1,
    status: "published",
    views: 1420,
    hoursAgo: 2,
  },
  {
    title: "Coalition Politics Enter Uncharted Territory as Regional Parties Demand Fiscal Autonomy",
    slug: "coalition-politics-regional-parties-fiscal-autonomy",
    category: "Political Issues",
    category_slug: "political-issues",
    author: "Marcus Sterling",
    excerpt:
      "Regional bloc leaders have conditioned their support for the upcoming budget on a sweeping renegotiation of federal tax-sharing formulas.",
    content: `## Shifting Power in the Capital

Regional parties holding the balance of power in the upper chamber have issued a joint charter demanding a **42% direct revenue share** from national consumption taxes, up from the current 32% baseline.

### Economic and Political Stakes

Finance Ministry officials warn that an abrupt reallocation could widen the central deficit unless paired with spending cuts. Meanwhile, state premiers argue that unfunded mandates in healthcare and transit have pushed municipal budgets to the brink.

> "Federalism is not a slogan—it is a fiscal contract," declared the coalition spokesperson at Tuesday's press briefing.

Behind closed doors, party whips are drafting compromise language that would phase in the revenue adjustment over four fiscal years while establishing a joint infrastructure fund.`,
    featured_image: "/images/seed/political-2.svg",
    is_pinned: 0,
    status: "published",
    views: 980,
    hoursAgo: 10,
  },
  {
    title: "Foreign Policy Reset: Trade Corridors and Energy Security Take Center Stage",
    slug: "foreign-policy-reset-trade-corridors-energy-security",
    category: "Political Issues",
    category_slug: "political-issues",
    author: "Dr. Aris Thorne",
    excerpt:
      "Diplomatic envoys concluded three days of talks aimed at diversifying critical mineral supply chains and stabilizing maritime shipping lanes.",
    content: `## Pragmatism Over Ideology

The newly unveiled diplomatic framework prioritizes resilient supply chains, clean-energy technology transfers, and joint maritime patrols across key international straits.

### Three Pillars of the New Accord

1. **Critical Minerals Compact:** Eliminates tariffs on processed lithium and rare-earth inputs among signatory nations.
2. **Grid Interconnectivity:** Commits \$4.2 billion in sovereign guarantees for cross-border high-voltage transmission corridors.
3. **Digital Trade Rules:** Establishes mutual recognition for data privacy standards while prohibiting arbitrary localization mandates.

Policy observers note that the agreement reflects a bipartisan consensus toward strategic autonomy without retreating from multilateral trade institutions.`,
    featured_image: "/images/seed/political-3.svg",
    is_pinned: 0,
    status: "published",
    views: 760,
    hoursAgo: 24,
  },
  {
    title: "The Gig Economy Reckoning: Court Ruling Forces National Debate on Worker Protections",
    slug: "gig-economy-reckoning-court-ruling-worker-protections",
    category: "Social Issues",
    category_slug: "social-issues",
    author: "Priya Nair",
    excerpt:
      "A landmark appellate decision classifying app-based couriers as statutory employees has triggered urgent labor reform talks.",
    content: `## Redefining Work in the Algorithmic Age

More than 4.5 million platform workers could soon qualify for paid sick leave, minimum-wage guarantees, and collective bargaining rights following Thursday's unanimous appellate ruling.

### Why This Ruling Matters

For nearly a decade, major delivery and ride-hailing platforms maintained that algorithmic dispatchers merely connected independent micro-entrepreneurs with consumers. The court rejected that framing, citing strict shift penalties and unilateral fare-setting as hallmarks of traditional employment.

- **Labor Unions:** Celebrated the decision as a long-overdue correction to wage stagnation.
- **Tech Platforms:** Warned of higher consumer fees and potential service reductions in smaller towns.
- **Policy Experts:** Point to portable benefits accounts as a middle-ground legislative model.

The Labor Ministry has convened a tripartite task force to draft statutory guidelines within 90 days.`,
    featured_image: "/images/seed/social-1.svg",
    is_pinned: 0,
    status: "published",
    views: 1185,
    hoursAgo: 5,
  },
  {
    title: "Rural Healthcare Clinics Face Staffing Crisis Despite Record Budget Allocations",
    slug: "rural-healthcare-clinics-face-staffing-crisis",
    category: "Social Issues",
    category_slug: "social-issues",
    author: "Clara Jenkins",
    excerpt:
      "New audit data reveals that nearly one in three district health centers lack full-time specialists, leaving millions reliant on long-distance travel.",
    content: `## Funding Without Personnel

While parliamentary appropriations for rural health rose 18% over the past two years, recruitment data tells a starkly different story. High burnout, outdated diagnostic equipment, and limited housing continue to deter young physicians from rural postings.

### Voices from the Districts

In interviews across six agricultural counties, clinic directors reported waiting up to fourteen months to fill vacant obstetric and pediatric positions.

> "Building a modern clinic means little if the examination rooms stay locked three days a week," said Dr. Samuel Okafor, a senior district medical officer.

Health policy researchers recommend pairing student-loan forgiveness with regional residency tracks and expanded telemedicine hubs.`,
    featured_image: "/images/seed/social-2.svg",
    is_pinned: 0,
    status: "published",
    views: 640,
    hoursAgo: 32,
  },
  {
    title: "University Campus Free Speech Charter Gains Momentum Amid Nationwide Protests",
    slug: "university-campus-free-speech-charter-gains-momentum",
    category: "Social Issues",
    category_slug: "social-issues",
    author: "Julian Brooks",
    excerpt:
      "Academic senates at twelve major public universities have adopted a unified framework protecting peaceful dissent while curbing harassment.",
    content: `## Balancing Open Inquiry and Campus Safety

After months of contentious demonstrations and administrative crackdowns, a coalition of faculty leaders and student unions has drafted a model **Charter for Open Inquiry**.

### Core Commitments

- **Content-Neutral Rules:** Time, place, and manner restrictions must apply equally regardless of political viewpoint.
- **Institutional Neutrality:** University administrations will refrain from issuing official political statements on non-academic controversies.
- **Due Process:** Disciplinary proceedings must guarantee transparent hearings and independent appeals.

Civil liberties advocates have praised the charter as a practical blueprint for restoring trust on campuses.`,
    featured_image: "/images/seed/social-3.svg",
    is_pinned: 0,
    status: "published",
    views: 520,
    hoursAgo: 48,
  },
  {
    title: "Campaign Finance Overhaul: Voters Demand Real-Time Disclosure of Dark Money Donors",
    slug: "campaign-finance-overhaul-voters-demand-disclosure",
    category: "Election Issues",
    category_slug: "election-issues",
    author: "David Chen",
    excerpt:
      "A new bipartisan poll shows 79% of voters support mandatory 48-hour reporting for independent expenditure committees ahead of next year's vote.",
    content: `## Following the Money Trail

With election spending projected to shatter previous records, watchdogs are sounding the alarm over shell nonprofits channeling undisclosed funds into targeted digital attack ads.

### What the Reform Proposal Does

1. **48-Hour Digital Ledger:** Requires any committee spending over \$25,000 on electioneering communications to disclose top contributors within two days.
2. **Foreign Influence Ban:** Closes loopholes allowing subsidiaries of state-owned enterprises to fund issue-advocacy groups.
3. **Small-Donor Matching:** Introduces a 4-to-1 public matching program for grassroots contributions under \$100.

"Voters have a fundamental right to know who is trying to buy their attention," said the Election Integrity Commission chair.`,
    featured_image: "/images/seed/election-1.svg",
    is_pinned: 0,
    status: "published",
    views: 1310,
    hoursAgo: 4,
  },
  {
    title: "Youth Voter Registration Surges 34% in Key Swing Constituencies",
    slug: "youth-voter-registration-surges-swing-constituencies",
    category: "Election Issues",
    category_slug: "election-issues",
    author: "Hannah Alverez",
    excerpt:
      "Automated registration drives at community colleges and online portals have reshaped electoral demographics in twelve battleground districts.",
    content: `## A New Electoral Force

Updated electoral roll figures released Friday show a **34% jump in first-time voters aged 18 to 24** across suburban and university-town constituencies compared to the previous cycle.

### Top Issues Driving Young Voters

- **Housing Affordability:** Zoning reform and first-time buyer tax credits rank #1 in exit surveys.
- **Climate & Transit:** Clean-energy jobs and reliable regional rail dominate town-hall Q&As.
- **Student Debt & Skills:** Demand for vocational training subsidies rivals traditional university relief.

Campaign strategists on both sides are rapidly recalibrating digital outreach to address economic anxieties among younger households.`,
    featured_image: "/images/seed/election-2.svg",
    is_pinned: 0,
    status: "published",
    views: 890,
    hoursAgo: 18,
  },
  {
    title: "Urban Water Grid Audit Exposes Decades of Deferred Maintenance in Major Cities",
    slug: "urban-water-grid-audit-exposes-deferred-maintenance",
    category: "Public Issues",
    category_slug: "public-issues",
    author: "Rebecca Lindqvist",
    excerpt:
      "An independent engineering review estimates nearly 22% of treated municipal water is lost to aging underground mains before reaching households.",
    content: `## The Invisible Infrastructure Crisis

Residents in fourteen metropolitan corridors faced unplanned pressure drops and boil-water advisories this quarter—symptoms of a pipe network where some cast-iron mains date back nearly a century.

### Findings from the National Civic Audit

- **22% Non-Revenue Water Loss:** Billions of liters of treated water leak annually due to unmonitored fractures.
- **Smart Sensor Deficit:** Fewer than 15% of municipalities deploy acoustic leak-detection telemetry.
- **Funding Bottleneck:** Federal infrastructure grants require matching municipal bonds that smaller cities struggle to issue.

Civic coalitions are urging city councils to publish quarterly pipe-replacement scorecards alongside utility rate hikes.`,
    featured_image: "/images/seed/public-1.svg",
    is_pinned: 0,
    status: "published",
    views: 1050,
    hoursAgo: 7,
  },
  {
    title: "Commuter Rail Delays Prompt Citizen Petition for Independent Transit Ombudsman",
    slug: "commuter-rail-delays-citizen-petition-transit-ombudsman",
    category: "Public Issues",
    category_slug: "public-issues",
    author: "Omar Farooq",
    excerpt:
      "More than 45,000 daily riders have signed a civic petition demanding binding punctuality penalties and transparent maintenance logs.",
    content: `## Accountability on the Rails

After three consecutive months of signal failures and peak-hour cancellations, commuter associations have formally submitted a petition to the Regional Transport Authority.

### What Riders Are Demanding

1. **Automatic Fare Rebates:** Any delay exceeding 20 minutes triggers an instant smart-card credit.
2. **Open Maintenance Dashboards:** Real-time publication of rolling-stock inspection records and contractor penalties.
3. **Independent Ombudsman:** A citizen-appointed advocate empowered to audit procurement and scheduling decisions.

Transport officials have agreed to hold a public hearing next Thursday to respond to the petition.`,
    featured_image: "/images/seed/public-2.svg",
    is_pinned: 0,
    status: "published",
    views: 710,
    hoursAgo: 28,
  },
];

export function seedDatabase(db: Database.Database): void {
  const existingCount = db
    .prepare("SELECT COUNT(*) as count FROM articles")
    .get() as { count: number };

  if (existingCount.count === 0) {
    const insertArticle = db.prepare(`
      INSERT INTO articles (
        title, slug, category, category_slug, author, excerpt, content,
        featured_image, is_pinned, status, views, created_at, updated_at
      ) VALUES (
        @title, @slug, @category, @category_slug, @author, @excerpt, @content,
        @featured_image, @is_pinned, @status, @views, @created_at, @updated_at
      )
    `);

    const now = Date.now();
    const insertMany = db.transaction(() => {
      for (const item of SEED_ARTICLES) {
        const ts = new Date(now - item.hoursAgo * 3600 * 1000).toISOString();
        insertArticle.run({
          title: item.title,
          slug: item.slug,
          category: item.category,
          category_slug: item.category_slug,
          author: item.author,
          excerpt: item.excerpt,
          content: item.content,
          featured_image: item.featured_image,
          is_pinned: item.is_pinned,
          status: item.status,
          views: item.views,
          created_at: ts,
          updated_at: ts,
        });
      }
    });
    insertMany();

    // Seed initial reader comments on the first article
    const firstArticle = db
      .prepare("SELECT id FROM articles ORDER BY id ASC LIMIT 1")
      .get() as { id: number } | undefined;

    if (firstArticle) {
      const insertComment = db.prepare(
        "INSERT INTO comments (article_id, author_name, content, created_at) VALUES (?, ?, ?, ?)"
      );
      insertComment.run(
        firstArticle.id,
        "Jonathan Miller",
        "Restoring committee subpoena powers is long overdue. Without real enforcement, hearings turn into pure political theater.",
        new Date(now - 3600 * 1000).toISOString()
      );
      insertComment.run(
        firstArticle.id,
        "Sarah Kensington",
        "Agreed, though national security exemptions need clear judicial review so they aren't abused to hide routine policy failures.",
        new Date(now - 1800 * 1000).toISOString()
      );
    }
  }

  // Seed initial Weekly Political Poll if none exists
  const pollCount = db
    .prepare("SELECT COUNT(*) as count FROM polls")
    .get() as { count: number };

  if (pollCount.count === 0) {
    const nowIso = new Date().toISOString();
    const pollResult = db
      .prepare("INSERT INTO polls (question, is_active, created_at) VALUES (?, 1, ?)")
      .run(
        "Which policy priority should Parliament address first in the upcoming session?",
        nowIso
      );
    const pollId = pollResult.lastInsertRowid;
    const insertOption = db.prepare(
      "INSERT INTO poll_options (poll_id, label, votes) VALUES (?, ?, ?)"
    );
    insertOption.run(pollId, "Campaign finance & election transparency", 142);
    insertOption.run(pollId, "Cost-of-living & housing affordability", 218);
    insertOption.run(pollId, "Public infrastructure & water/transit upgrades", 96);
    insertOption.run(pollId, "Healthcare staffing & labor protections", 124);
  }
}
