import Link from "next/link";
import Directory, { Arrow, ConsultLink } from "../../components/Directory/Directory";
import styles from "../../components/Directory/Directory.module.css";
import { tools, plannedTools } from "../../content/bankruptcyTools";

function ToolArt({ icon }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg width="148" height="92" viewBox="0 0 148 92" fill="none" stroke="currentColor"
        strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="74" cy="46" r="41" fill="#e1eff8" stroke="none" />
        <path d="M15 77h118M23 28h9m-4.5-4.5v9M119 45h7m-3.5-3.5v7" strokeWidth="1.6" />
        {icon === "income" && <>
          <rect x="47" y="13" width="48" height="64" rx="6" fill="white" />
          <rect x="54" y="21" width="34" height="13" rx="2" fill="#deecf8" />
          <path d="M56 44h3m10 0h3m10 0h3M56 55h3m10 0h3m10 0h3M56 66h3m10 0h3" strokeWidth="4" />
          <circle cx="94" cy="61" r="16" fill="#ffd78e" />
          <path d="M99 55c-2-2-10-2-10 2 0 5 10 2 10 7 0 4-7 5-10 2m5-15v19" strokeWidth="2" />
        </>}
        {icon === "plan" && <>
          <rect x="41" y="21" width="66" height="56" rx="5" fill="white" />
          <path d="M41 37h66M56 15v12m36-12v12" />
          <path d="M53 47h3m10 0h3m10 0h3m10 0h3M53 57h3m10 0h3M53 67h3m10 0h3" strokeWidth="3.5" />
          <circle cx="96" cy="62" r="15" fill="#ffd78e" />
          <path d="m89 62 5 5 9-10" />
        </>}
        {icon === "home" && <>
          <path d="M47 42v35h55V42L74 18Z" fill="white" />
          <path d="m38 47 36-32 36 32-6 5-30-26-30 26Z" fill="#ffd78e" />
          <path d="M60 77V54h13v23M59 46h8" />
          <path d="m96 46 15 6v9q0 11-15 17-15-6-15-17v-9Z" fill="#ffd78e" />
          <path d="m90 61 5 5 8-10" />
        </>}
        {icon === "car" && <>
          <path d="M31 65v-8q0-5 7-7l9-2 11-17q2-4 9-4h19q6 0 10 6l12 15 9 4q5 2 5 8v5Z" fill="white" />
          <path d="M56 47l9-14h10v14Zm25 0V33h6l12 14Z" fill="#deecf8" />
          <path d="M32 57h9m71 0h8M75 52h-6" />
          <circle cx="51" cy="66" r="11" fill="#ffd78e" />
          <circle cx="101" cy="66" r="11" fill="#ffd78e" />
          <path d="M50 66h2m48 0h2" strokeWidth="5" />
        </>}
      </svg>
    </div>
  );
}

export default function ToolsPage() {
  return (
    <Directory
      path="/tools"
      label="Bankruptcy Tools"
      title="Free Bankruptcy Calculators and Tools"
      description="Check your Chapter 7 means test, estimate a Chapter 13 plan payment or see how much home or vehicle equity you may protect with Yontz Law’s free bankruptcy tools."
      intro="Start with the question you want to answer. Each tool shows you an estimate based on your information and the state you select."
      items={tools}
    >
      <ul className={styles.tools}>
        {tools.map(({ title, href, icon, description, prepare, action }) => (
          <li key={href}>
            <Link className={styles.tool} href={href} prefetch={false}>
              <ToolArt icon={icon} />
              <h2>{title}</h2>
              <p>{description}</p>
              <p className={styles.prepare}><strong>Have ready</strong>{prepare}</p>
              <span className={styles.action}>{action} <Arrow /></span>
            </Link>
          </li>
        ))}
      </ul>
      <p className={styles.note}>These estimates are for planning. A calculator can’t determine your eligibility, guarantee a plan payment or tell you for certain which property you’ll keep.</p>
      {plannedTools.map(({ title, description }) => (
        <section className={styles.planned} key={title}>
          <span>Planned tool</span>
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </section>
      ))}
      <section className={styles.callout}>
        <div>
          <h2>Filing in Arizona?</h2>
          <p>Bring your estimates to a free consultation or <Link href="/services">explore our bankruptcy services</Link>.</p>
        </div>
        <ConsultLink />
      </section>
    </Directory>
  );
}
