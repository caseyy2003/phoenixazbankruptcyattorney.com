/* eslint-disable */
import React from "react";
import makeStyles from "@mui/styles/makeStyles";
import dynamic from "next/dynamic";
import GridContainer from "/components/Grid/GridContainer.js";
import GridItem from "/components/Grid/GridItem.js";
import Button from "/components/CustomButtons/Button.js";
import Link from "next/link";
import sectionTextStyle from "/styles/jss/nextjs-material-kit-pro/pages/blogPostSections/sectionTextStyle.js";
import NextImage from "next/image";
import PageTopicSelector from "/components/page-topic-selector/PageTopicSelector.js";
import Chapter13PlanPaymentEstimator from 'components/chapter13/Chapter13PlanPaymentEstimator';
//import AzAreas from "/components/AzAreas/AzAreas.js";
const LiteYouTubeEmbed = dynamic(
  () =>
    import('react-lite-youtube-embed').then(
      (mod) => mod.LiteYouTubeEmbed ?? mod.default
    ),
  { ssr: false }
);

const useStyles = makeStyles((theme) => ({
  ...sectionTextStyle,
  videoItem: {
    marginTop: 32,
    marginBottom: 16,
    width: '100%',
    maxWidth: '100%',         
    marginLeft: 'auto',
    marginRight: 'auto',
    position: 'relative',
    contentVisibility: 'auto', 
    containIntrinsicSize: '700px 393px', 
    '&::before': {
      content: '""',
      display: 'block',
      paddingTop: '56.25%',    
    },
    '@media (min-width: 640px)': {
      maxWidth: 700,           
    },
  },


  iframeContainer: {
    width:  '95%',
    maxWidth: 750,
    margin: '1.5rem auto',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },

  moduleWrapper: {
    position: 'relative',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '100vw',
    background: '#fff',
    boxShadow:
      '0 16px 24px 2px rgba(0,0,0,0.14),' +
      '0 6px 30px 5px rgba(0,0,0,0.12),' +
      '0 8px 10px -5px rgba(0,0,0,0.2)',
    borderRadius: 6,
    padding: '20px 15px',
    margin: '32px 0',
  },
  imgContainer: {
    width: '95%',
    maxWidth: 600,
    margin: '1.5rem auto',
    
  },
  imgContainer1: {
    width: '95%',
    maxWidth: 550,
    margin: '1.5rem auto',
    
  },
  tableWrap: {
    width: '100%',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    margin: '16px 0 24px',
    borderRadius: 6,
    boxShadow:
      '0 1px 2px rgba(0,0,0,.06), 0 1px 3px rgba(0,0,0,.1)',
    background: '#fff',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    tableLayout: 'fixed',
    fontSize: '0.95rem',
    color: '#333',
  },
  th: {
    textAlign: 'left',
    fontWeight: 700,
    padding: '12px 10px',
    borderBottom: '2px solid #e5e7eb',
    background: '#f9fafb',
    whiteSpace: 'nowrap',
    color: '#111',  },
  td: {
    padding: '10px',
    borderBottom: '1px solid #eee',
    verticalAlign: 'top',
    color: '#333',
  },
  chapter13Glance: {
    margin: "24px 0 32px",
    overflow: "hidden",
    border: "1px solid #c8dce9",
    borderRadius: 14,
    backgroundColor: "#f4f8fb",
  },
  chapter13GlanceTitle: {
    margin: 0,
    padding: "18px clamp(16px, 4vw, 24px)",
    backgroundColor: "#0b3b60",
    color: "#fff",
    fontSize: "clamp(1.2rem, 2.8vw, 1.55rem)",
    fontWeight: 800,
    lineHeight: 1.25,
  },
  chapter13GlanceUpdate: {
    margin: 0,
    padding: "12px clamp(16px, 4vw, 24px)",
    borderBottom: "1px solid #c8dce9",
    backgroundColor: "#deedf8",
    color: "#163b58",
    lineHeight: 1.55,
  },
  chapter13GlanceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12,
    margin: 0,
    padding: "clamp(12px, 3vw, 20px)",
    "@media (max-width: 600px)": {
      gridTemplateColumns: "1fr",
      gap: 8,
    },
  },
  chapter13GlanceCard: {
    padding: "12px 14px",
    border: "1px solid #dbe6ee",
    borderRadius: 9,
    backgroundColor: "#fff",
    "& dt": {
      margin: "0 0 4px",
      color: "#0b3b60",
      fontWeight: 800,
      lineHeight: 1.35,
    },
    "& dd": {
      margin: 0,
      color: "#334155",
      lineHeight: 1.5,
    },
  },
}));

export default function Chapter13Az() {
  const classes = useStyles();

  return (
    <>
      <div className={classes.section}>
        <GridContainer justifyContent="center">
          <GridItem xs={12} sm={10} md={10}>


  <h1 className={classes.title}>Chapter 13 Bankruptcy in Arizona</h1>
  <div
  style={{
    display: "flex",
    alignItems: "center",
    gap: 12,
    margin: "0.5rem 0 1.25rem",
    color: "#555",
  }}
  aria-label="Attorney oversight and page update information"
>
  <NextImage
    src="/img/casey-yontz-headshot.webp"
    alt="Portrait of attorney Casey Yontz, bankruptcy lawyer"
    width={64}
    height={64}
    style={{ borderRadius: "50%" }}
    priority={false}
  />
  <div>
    <div>
      <strong>Reviewed by:</strong>{" "}
      <a
        href="/about-us#casey-yontz"
        rel="author"
        itemProp="author"
        style={{ color: "#0656d3", textDecoration: "underline" }}
      >
        Casey Yontz
      </a>
      , Attorney (18+ years of bankruptcy experience)
    </div>
    <div>
      <time dateTime="2025-04-24" itemProp="dateModified">
        Last updated: December 3, 2026
      </time>
    </div>
    <div style={{ marginTop: "0.5rem" }}>
      <a
        href="/about-us#casey-yontz"
        rel="author"
        style={{ color: "#0656d3", textDecoration: "underline" }}
      >
        About the Author
      </a>
    </div>
  </div>
</div>

<p>
When you file Chapter 13 bankruptcy in Arizona, you open the door to resolving several different kinds of debt issues. 
</p>
<p>
  Chapter 13 involves a court-supervised repayment plan that can help
  you catch up on missed payments, pay off certain secured debts,
  taxes, domestic support obligations, and ultimately discharge
  qualifying unsecured debts, if you finish your plan. 
</p>
<section
  className={classes.chapter13Glance}
  aria-labelledby="chapter-13-at-a-glance"
>
  <h2 id="chapter-13-at-a-glance" className={classes.chapter13GlanceTitle}>
    Chapter 13 Bankruptcy in Arizona: At a Glance
  </h2>

  <p className={classes.chapter13GlanceUpdate}>
    <strong>New debt limit:</strong> Less than <strong>$2,750,000</strong> in
    qualifying secured and unsecured debt combined for cases filed on or
    after November 10, 2026.
  </p>

  <dl className={classes.chapter13GlanceGrid}>
    <div className={classes.chapter13GlanceCard}>
      <dt>Who it’s for</dt>
      <dd>People with regular income who need more time to catch up on bills.</dd>
    </div>

    <div className={classes.chapter13GlanceCard}>
      <dt>How long it takes</dt>
      <dd><strong>Three to five years</strong> for most repayment plans.</dd>
    </div>

    <div className={classes.chapter13GlanceCard}>
      <dt>What it can do</dt>
      <dd>Pause most collection activity and give you time to catch up on missed mortgage payments.</dd>
    </div>

    <div className={classes.chapter13GlanceCard}>
      <dt>What it takes</dt>
      <dd>A plan payment you can afford and a budget that keeps your ongoing bills covered.</dd>
    </div>
  </dl>
</section>

<h2 className={classes.title}>How Does Chapter 13 Bankruptcy Work?</h2>

<p>
  When you file Chapter 13 bankruptcy, you enter into a three to five year repayment plan that is supervised by the bankruptcy court. In this Chapter 13 plan, or the "plan", you propose how each creditor you have is going to be treated or payed in your case. 
</p>
<p>
You can use the plan to catch up on missed mortgage or car vehicle payments. You can also use the plan to pay debts that cannot be discharged, like certain secured debts, certain taxes, and domestic support. 
At the end of your Chapter 13 plan, you can receive a discharge of debts like credit cards and personal loans. 
</p>
<h3 className={classes.title}>Example of a Chapter 13 Plan in Action</h3>
<p><strong>Example:</strong> Assume that Tim has $50,000 in credit card debt and $20,000 in mortgage arrears. Tim also has a foreclosure sale date scheduled so the bank can foreclose on his home.</p>
<p>
  Tim files a Chapter 13 bankruptcy case and his Chapter 13 plan 3 days before his scheduled foreclosure sale date. In his Chapter 13 plan, Tim proposes to pay all of his mortgage arrears. His plan only proposes to pay his credit card lenders only $1,000 because that is all his disposable income shows he can afford. 
  Tim's plan is confirmed by the court, and Tim makes all of his plan payments. 
</p>
<p><strong>Outcome:</strong> Tim filed his Chapter 13 case before his foreclosure date, and the automatic stay stopped the sale of his home. After Tim successfully completes his confirmed plan
  and meets the discharge requirements, the court enters a discharge that eliminates his remaining credit card debt. Tim comes out of Chapter 13 with no mortgage arrears.</p>

<h2 className={classes.title}>How Much Will I Have to Pay in My Chapter 13 Payment Plan?</h2>

<p>
  Your monthly plan payment is based on your budget and what you can realistically afford after reasonable living expenses.</p>

  <p><strong>Estimate your plan payments:</strong> We've created a free <Link
    href="/chapter-13-plan-payment-calculator"
    prefetch={false}
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Chapter 13 plan payment calculator
  </Link> to help you estimate what your payment could be based on your goals, income, expenses, and debts.</p>
  <p> Please feel free to use the calculator below as a starting point for understanding how your financial situation could translate into a Chapter 13 plan payment.
</p>
<Chapter13PlanPaymentEstimator />

<h2 className={classes.title}>When Chapter 13 Is a Good Fit in Arizona</h2>

<p>
  Sometimes people file Chapter 13 because something very specific is happening, like a foreclosure notice, a car that's at risk of repossession, a non-exempt asset, or debt payments that
  have become impossible to juggle. Chapter 13 can give you a structured plan so you can stabilize the situation and catch up over time.
</p>
<p><strong>Here are some common reasons people file Chapter 13:</strong></p>
<ul
  style={{
    listStyleType: "none",
    padding: 0,
    color: "#333",
  }}
>
  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>You’re behind on your mortgage and want to keep your home:</strong>{" "}
    Chapter 13 can often pause foreclosure and give you time to catch up on missed
    payments through the plan, while you keep paying the regular monthly mortgage
    payment going forward.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>You need to protect your vehicle and keep reliable transportation:</strong>{" "}
    If a repossession is looming or you’re behind on payments, a plan may help create
    a path to keep the car—depending on the loan, your budget, and your overall case.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>High-interest debt is crowding out your monthly budget:</strong>{" "}
    Credit cards, medical bills, and collections can feel endless when each creditor
    is demanding a separate payment. Chapter 13 can consolidate the pressure into one
    structured plan payment.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>You’re worried about a co-signer:</strong>{" "}
    In some consumer-debt situations, Chapter 13 can provide protections that reduce
    collection pressure against a co-signer while the case is active.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>You want a court-backed “pause button” while you reorganize:</strong>{" "}
    Once a case is filed, the automatic stay generally stops most collection actions,
    which can give you breathing room to make decisions with a clear head.
  </li>
</ul>
<div
  style={{
    margin: "1.25rem 0 0",
    padding: "14px 16px",
    border: "1px solid #e6e6e6",
    borderRadius: 12,
    background: "#fafafa",
    textAlign: "center",
  }}
>
  <p style={{ margin: "0 0 10px" }}>
    If you’d like, tell us what’s going on and we’ll help you identify the best
    next step—whether that’s bankruptcy or another option.
  </p>

  <Button color="primary" size="lg" href="/consultation-request">
    Request a Free Consultation
  </Button>

</div>
<h2 className={classes.title}>
  Who Qualifies for Chapter 13 Bankruptcy in Arizona?
</h2>

<p>
  To file Chapter 13, you generally need regular income and debts below the
  federal debt limit. Your income doesn't have to come from a paycheck, but it
  needs to be reliable enough to support a repayment plan.
</p>


<div
  className={classes.tableWrap}
  role="region"
  aria-label="Chapter 13 bankruptcy eligibility requirements in Arizona"
>
  <table className={classes.table}>
    <thead>
      <tr>
        <th className={classes.th} scope="col">Requirement</th>
        <th className={classes.th} scope="col">What It Means in Plain English</th>
        <th className={classes.th} scope="col">Bankruptcy Code Authority</th>
      </tr>
    </thead>

    <tbody>
      <tr>
        <th className={classes.td} scope="row" style={{ textAlign: "left" }}>
          Regular Income
        </th>
        <td className={classes.td}>
          Chapter 13 is for individuals. Your income must be stable and
          regular enough to make plan payments.
        </td>
        <td className={classes.td}>11 U.S.C. §§ 101(30), 109(e)</td>
      </tr>

      <tr>
        <th className={classes.td} scope="row" style={{ textAlign: "left" }}>
          Combined Debt Limit
        </th>
        <td className={classes.td}>
          Your <strong>noncontingent, liquidated debts</strong> must total{" "}
          <strong>less than $2,750,000</strong> when you file. In plain
          English, these are debts you already owe and whose amounts can be
          readily determined.
        </td>
        <td className={classes.td}>
          <a
            href="https://www.govinfo.gov/content/pkg/PLAW-119publ142/html/PLAW-119publ142.htm"
            target="_blank"
            rel="noreferrer noopener"
            style={{ color: "#0656d3", textDecoration: "underline" }}
          >
            11 U.S.C. § 109(e), as amended
          </a>
        </td>
      </tr>

      <tr>
        <th className={classes.td} scope="row" style={{ textAlign: "left" }}>
          Credit Counseling
        </th>
        <td className={classes.td}>
          You generally must complete credit counseling with an approved
          provider within the 180 days before you file, unless an exception
          applies.
        </td>
        <td className={classes.td}>11 U.S.C. § 109(h)</td>
      </tr>

      <tr>
        <th className={classes.td} scope="row" style={{ textAlign: "left" }}>
          U.S. Connection
        </th>
        <td className={classes.td}>
          You must reside or be domiciled in the United States, or have a
          place of business or property here.
        </td>
        <td className={classes.td}>11 U.S.C. § 109(a)</td>
      </tr>
    </tbody>
  </table>
</div>

<h3 className={classes.title}>
  New Chapter 13 Debt Limit: $2.75 Million
</h3>

<p>
  <strong>December 2, 2026 update:</strong> The Arizona Bankruptcy Court
  announced a new federal debt limit of $2.75 million for Chapter 13 cases filed on or after November 10, 2026. To qualify under the new dent limit, your secured and unsecured debts must total <strong>less than $2,750,000</strong>{" "}
  when you file. There are no longer separate limits for secured and unsecured debt. 
  See the{" "}
  <a
    href="https://www.azb.uscourts.gov/news/bankruptcy-threshold-adjustment-act-signed-law-and-adoption-go-26-8-re-interim-bankruptcy-rule"
    target="_blank"
    rel="noreferrer noopener"
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Arizona Bankruptcy Court's announcement
  </a>.
</p>

<p>
  <strong>Example:</strong> If you owe $1.7 million on your mortgage and
  $100,000 in other qualifying debts, your $1.8 million total is below the
  new limit. The mortgage alone would have exceeded the prior secured-debt
  cap. You still have to meet the other Chapter 13 requirements and be able
  to afford the plan.
</p>
<h2 className={classes.title}>How Chapter 13 Works in Arizona</h2>

<p>
  Chapter 13 usually follows a predictable timeline. The exact details depend on your
  income, your debts, and what you’re trying to protect (like a home or vehicle), but
  most cases move through the same core steps.
</p>

<ol
  style={{
    listStyleType: "none",
    padding: 0,
    color: "#333",
  }}
>
  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>1.</span>
    <strong>File the case:</strong> You file the petition and financial schedules that
    list your income, expenses, debts, and assets. This paperwork sets the foundation
    for everything that follows.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>2.</span>
    <strong>The automatic stay starts:</strong> Most collection activity must stop once
    the case is filed (calls, lawsuits, <Link
    href="/how-to-stop-wage-garnishment-in-arizona"
    prefetch={false}
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    garnishments 
  </Link>, foreclosure actions). Some obligations
    can continue under the law, so it’s important to understand what the stay does—and
    doesn’t—cover in your situation.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>3.</span>
    <strong>Propose your repayment plan:</strong> The plan explains how you’ll handle
    priority debts, secured debts (like a mortgage or car loan), and unsecured debts over
    <strong> three to five years</strong>. The goal is a plan payment you can realistically
    maintain.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>4.</span>
    <strong>Start plan payments:</strong> In many cases, plan payments begin soon after
    filing (often before the plan is formally approved). This is one reason budgeting and
    timing matter early.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>5.</span>
    <strong>Attend the meeting of creditors:</strong> You answer questions under oath,
    usually with your attorney present. It’s typically straightforward: the trustee confirms
    identity, reviews the paperwork, and may ask for clarifications or documents.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>6.</span>
    <strong>Plan confirmation:</strong> The court reviews whether the plan meets legal
    requirements and whether it’s feasible. If the trustee or a creditor raises an issue,
    the plan can often be adjusted.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>7.</span>
    <strong>Stay compliant during the plan:</strong> You make payments on time, stay current
    on ongoing obligations (like current mortgage payments, insurance, and support obligations),
    and report major changes (job changes, big medical issues, significant new income).
  </li>

  <li style={{ marginBottom: 0 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>8.</span>
    <strong>Complete the plan and receive a discharge:</strong> After you finish the plan
    requirements, eligible remaining unsecured balances can be discharged, and you move forward
    with a cleaner financial slate.
  </li>
</ol>
<div className={classes.moduleWrapper}>
            <PageTopicSelector />
</div>
<h2 className={classes.title}>What an Arizona Chapter 13 Attorney Does</h2>

<p>
  Chapter 13 is paperwork-heavy and deadline-driven, but the bigger challenge is
  building a plan that the court will confirm <em>and</em> that you can actually
  live with for three to five years. A strong{" "}
  <strong>Arizona bankruptcy attorney</strong> helps you turn your goals
  (keep the house, keep the car, stop garnishment, catch up on taxes, etc.) into a
  realistic plan that follows the rules and reduces surprises.
</p>

<ul
  style={{
    listStyleType: "none",
    padding: 0,
    color: "#333",
  }}
>
  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Design a workable repayment plan:</strong> not just “what looks good on
    paper,” but a payment that fits your real monthly budget and meets legal requirements.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Prepare accurate filings:</strong> income, expenses, debts, assets, and
    required disclosures—so the trustee can evaluate your case without avoidable delays.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Handle trustee and creditor issues:</strong> respond to document requests,
    address objections, and make plan adjustments when needed to get to confirmation.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Protect what matters most:</strong> identify exemptions, flag risks early,
    and explain tradeoffs so you don’t accidentally choose a plan that creates new problems.
  </li>

  <li style={{ marginBottom: 0 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Guide you during the plan:</strong> job changes, tax refunds, major expenses,
    or new debts can affect a case. Having counsel can make those moments far less stressful.
  </li>
</ul>
<p>
  If you're comparing lawyers, ask how often they handle Chapter 13 cases, how
  they communicate during the plan, and what you should expect month to month
  once the case is confirmed.
</p>

<h2 className={classes.title}>Arizona Exemptions in Chapter 13</h2>

<p>
  Bankruptcy exemptions work differently in Chapter 13 than they do in <Link
    href="/chapter-7-bankruptcy-arizona"
    prefetch={false}
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Chapter 7 
  </Link>. In Chapter 7, exemptions often
  determine what property you can protect from liquidation. In Chapter 13,
  you typically keep your property, and exemptions more often affect{" "}
  how much your unsecured creditors must be paid through the plan.
</p>

<p>
  If you want the detailed, up-to-date breakdown of Arizona exemptions (including the
  homestead exemption, vehicle exemption, and personal property protections), our go-to
  resource is here:{" "}
  <Link
    href="/arizona-bankruptcy-exemptions"
    prefetch={false}
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Arizona bankruptcy exemptions guide
  </Link>
  .
</p>

<h2 className={classes.title}>How Debts Are Treated in Chapter 13</h2>

<p>
  In Chapter 13, the most important question usually isn't “what gets erased right away?” It’s <strong>how your debts are handled over the next three to five years</strong>.
  Your plan typically groups debts into categories, and the rules for each category are different.
</p>

<ul
  style={{
    listStyleType: "none",
    padding: 0,
    color: "#333",
  }}
>
  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Priority debts:</strong> certain debts usually must be paid in full in
    the plan (common examples include domestic support obligations and some taxes).
  </li>

  <li style={{ marginBottom: 10 }}>
  <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
  <strong>Secured debts:</strong> In Arizona chapter 13 cases, secured debts are
  often handled through the plan in a very practical way. If you’re keeping a
  vehicle, the plan commonly pays the lender a secured claim that satisfies the
  vehicle balance on terms the court will approve—often at a lower interest rate.
  In some situations, the secured portion may be reduced to the vehicle’s value
  (a “cram down”).{" "}
  <Link
    href="/chapter-13-vehicle-cram-down"
    prefetch={false}
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Learn how a Chapter 13 vehicle cram down works
  </Link>
  .
</li>

<li style={{ marginBottom: 10 }}>
  <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
  <strong>Mortgage arrears:</strong> If you’re behind on your mortgage, the plan
  typically addresses the past-due amount over time. In Arizona, many Chapter 13
  plans are “conduit” plans, meaning the ongoing mortgage payment is made through the trustee during the plan rather
  than paid directly to the lender.
</li>


  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>General unsecured debts:</strong> credit cards, medical bills, and many
    personal loans are often paid partially through the plan. If you successfully
    complete the plan, any remaining eligible unsecured balance may be discharged.
  </li>
</ul>

<p>
  If you want a deeper “what gets discharged” breakdown, we cover that in more detail
  in our{" "}
  <Link
    href="/chapter-7-bankruptcy-arizona"
    prefetch={false}
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Chapter 7 bankruptcy Arizona guide
  </Link>
  . In Chapter 13, the key is making sure your plan treats each category correctly.
</p>


<h2 className={classes.title}>Life During a Chapter 13 Repayment Plan</h2>

<p>
  Once your Chapter 13 plan is confirmed, the main job is simple (even if it isn’t
  always easy): <strong>make the plan payments and stay consistent</strong>. A
  three- to five-year plan is a long runway. Life happens—job changes, unexpected
  medical expenses, car repairs, or family emergencies. The goal isn’t perfection.
  The goal is staying proactive so small problems don’t turn into plan-breaking problems.
</p>

<ul
  style={{
    listStyleType: "none",
    padding: 0,
    color: "#333",
  }}
>
  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Make payments your #1 priority:</strong> treat the plan payment like
    rent or a mortgage—something you build the rest of your budget around.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Call your attorney early if something changes:</strong> if your income
    drops or a major expense hits, don’t wait until you’re already behind. In many
    cases, there are options, but timing matters.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Plan modifications can be common when truly needed:</strong> if you fall
    behind for a legitimate reason, a modified plan may help you get caught up.
    But it shouldn’t become an excuse to spend more or take on new optional expenses.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Use the plan years to build better money habits:</strong> Chapter 13 can
    be a rare window where you have a clear structure and fewer surprise creditor
    demands. That’s the perfect time to tighten budgeting, track spending, and build
    small reserves for emergencies.
  </li>

  <li style={{ marginBottom: 0 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Stay transparent:</strong> keep good records and be ready to report major
    changes (job changes, significant new income, large expenses, or other events)
    when required in your case.
  </li>
</ul>

<p>
  Most successful Chapter 13 cases aren't “perfect.” They’re the ones where the
  filer stays engaged, asks questions early, and treats the plan as a real opportunity
  to stabilize and rebuild.
</p>


<h2 className={classes.title}>Completing Chapter 13 and Moving Forward</h2>

<p>
  Some Chapter 13 cases involve what are known as{" "}
  <strong>100% plans</strong>, meaning creditors are paid in full
  through the plan. In these cases, there may be little or no
  remaining debt to discharge.
</p>
<p>
  In some situations, a debtor may{" "}
  <strong>not be eligible for a Chapter 13 discharge</strong>{" "}
  because of the timing of a prior bankruptcy case or other legal
  requirements, even if the plan is successfully completed.
  That's why it's important to confirm discharge eligibility
  early in the case.
</p>

<p>
  After you finish the plan (and once the case is wrapped up), focus on the basics that move your life forward:
</p>

<ul
  style={{
    listStyleType: "none",
    padding: 0,
    color: "#333",
  }}
>
  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Save your paperwork:</strong> keep your discharge order (if entered) and key case documents somewhere safe.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Check your credit reports:</strong> review for accuracy over the next few months and dispute clear errors.
  </li>

  <li style={{ marginBottom: 10 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>Keep the habits that got you through the plan:</strong> use what you learned—budgeting, spending discipline,
    and building a small emergency reserve—so a surprise expense doesn’t become a new debt spiral.
  </li>

  <li style={{ marginBottom: 0 }}>
    <span aria-hidden="true" style={{ marginRight: "0.5ch" }}>•</span>
    <strong>If something seems off, ask quickly:</strong> if you expected a discharge (or a particular creditor treatment)
    and something doesn’t match, contact your attorney right away so it can be addressed while options are still available.
  </li>
</ul>


<h2 className={classes.title}>Frequently Asked Questions About Chapter 13 Bankruptcy in Arizona</h2>

<h3 className={classes.title}>How long does a Chapter 13 plan last?</h3>

<p>
  Plans are typically three to five years, and the required length often depends
  on income compared to the applicable median.
</p>

<h3 className={classes.title}>Can Chapter 13 stop foreclosure in Arizona?</h3>

<p>
  Chapter 13 can stop foreclosure proceedings and may allow you to cure delinquent
  mortgage payments over time, as long as you keep up with the payments that come
  due during the plan.
</p>

<h3 className={classes.title}>Does a garnishment stop during a Chapter 13 in Arizona?</h3>

<p>
  In many cases, yes. Once a Chapter 13 case is filed, the <strong>automatic stay</strong>{" "}
  generally stops most collection activity, including wage garnishments and bank
  garnishments. That said, there are exceptions and timing matters—if a garnishment
  is already in process, you’ll want to notify your attorney immediately so they can
  take the right steps to enforce the stay and coordinate with the employer or bank
  if needed. Some obligations (like certain support-related collections) can follow
  different rules.
</p>

<h3 className={classes.title}>Do I need a minimum amount of debt to file?</h3>

<p>
  There’s no minimum debt requirement, but Chapter 13 is usually most helpful
  when you need a court-backed structure to catch up on arrears, manage multiple
  debts, or protect assets while you repay over time.
</p>

<h3 className={classes.title}>Where can I read the official basics?</h3>

<p>
  You can read the federal court's overview here:{" "}
  <Link
    href="https://www.uscourts.gov/court-programs/bankruptcy/bankruptcy-basics/chapter-13-bankruptcy-basics"
    target="_blank"
    rel="noopener noreferrer nofollow"
    style={{ color: "#0656d3", textDecoration: "underline" }}
  >
    Chapter 13 Bankruptcy Basics (U.S. Courts)
  </Link>
  .
</p>


<div
  style={{
    margin: "1.25rem 0 0",
    padding: "14px 16px",
    border: "1px solid #e6e6e6",
    borderRadius: 12,
    background: "#fafafa",
    textAlign: "center",
  }}
>
  <p style={{ margin: "0 0 10px" }}>
    Ready to get clarity? Share a few details about your income, your biggest
    financial stress point (mortgage, car, garnishment, or credit cards), and
    what you’re trying to protect. We’ll review it and help you map out a
    realistic plan—whether that’s Chapter 13 or a different option.
  </p>

  <Button color="primary" size="lg" href="/consultation-request">
    Request a Free Consultation
  </Button>

</div>

<p>
  <em>For informational purposes only. This page is not legal advice.</em>
</p>



</GridItem>
        </GridContainer>
      </div>
    </>
  );
}