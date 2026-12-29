import Link from "next/link";
import Directory, { Arrow, ConsultLink } from "../../components/Directory/Directory";
import styles from "../../components/Directory/Directory.module.css";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import DirectionsCarOutlined from "@mui/icons-material/DirectionsCarOutlined";

const concerns = [
  {
    title: "Wage garnishment",
    href: "/how-to-stop-wage-garnishment-in-arizona",
    Icon: PaymentsOutlined,
    description: "If money is coming out of your paycheck, we can review the garnishment order, who’s collecting and when your next paycheck is due.",
  },
  {
    title: "Creditor lawsuits and judgments",
    href: "/bankruptcy-and-lawsuit-debt",
    Icon: DescriptionOutlined,
    description: "Bring the summons, complaint or judgment. We’ll look at the debt behind the lawsuit and any deadlines on the court papers.",
  },
  {
    title: "Foreclosure and missed payments",
    href: "/does-bankruptcy-stop-creditors",
    Icon: HomeOutlined,
    description: "If you’re behind on your mortgage, we’ll review the sale date, the amount past due and whether you could afford a plan to catch up.",
  },
  {
    title: "Car loans and repossession",
    href: "/chapter-13-vehicle-cram-down",
    Icon: DirectionsCarOutlined,
    description: "We’ll look at when you bought the car, what it’s worth and what you owe to see how Chapter 13 might affect the loan.",
  },
];

const chapters = [
  {
    title: "Chapter 7 bankruptcy",
    href: "/chapter-7-bankruptcy-arizona",
    description: "If you’re struggling with credit cards or medical bills, we’ll review which debts you could clear, whether you qualify and what property you could keep.",
  },
  {
    title: "Chapter 13 bankruptcy",
    href: "/chapter-13-bankruptcy-arizona",
    description: "If you have regular income and need time to catch up, we’ll look at what a three- to five-year repayment plan could cost each month.",
  },
];

function ServiceLinks({ entries }) {
  return (
    <ul className={styles.services}>
      {entries.map(({ title, href, Icon, description }) => (
        <li key={href}>
          <Link href={href} prefetch={false} className={styles.service}>
            <div className={styles.serviceTitle}>
              {Icon && <Icon aria-hidden="true" fontSize="large" />}
              <h3>{title}</h3>
              <Arrow />
            </div>
            <p>{description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ServicesPage() {
  return (
    <Directory
      path="/services"
      label="Services"
      title="Bankruptcy Services in Arizona"
      description="Get help with wage garnishment, creditor lawsuits, foreclosure or car loans. Compare Chapter 7 and Chapter 13 and request a free consultation with Yontz Law."
      intro="Tell us what’s happening and what you want to keep. You can talk to a Yontz Law attorney before you decide whether to file or which chapter to use."
      action={<ConsultLink />}
      items={[...concerns, ...chapters]}
    >
      <section className={styles.section}>
        <h2>What do you need help with?</h2>
        <p>If you have a court hearing or a trustee’s sale scheduled, include the date in your request. Requesting a consultation won’t stop a deadline.</p>
        <ServiceLinks entries={concerns} />
      </section>
      <section className={styles.section}>
        <h2>Compare your bankruptcy options</h2>
        <ServiceLinks entries={chapters} />
        <p>Concerned about your home, car or savings? <Link href="/arizona-bankruptcy-exemptions">See what Arizona exemptions may protect</Link>.</p>
      </section>
      <section className={styles.section}>
        <h2>Before your consultation</h2>
        <details>
          <summary>What if I’m still using credit cards to cover bills?</summary>
          <p>Bring recent statements and a list of the expenses you’re charging. We’ll look at what your monthly budget would look like without the card payments and whether there’s still a shortfall.</p>
        </details>
        <details>
          <summary>What if some of my debt is from a business?</summary>
          <p>Bring any agreements or guarantees you signed, along with the names on the accounts. We’ll help you sort out which debts you may owe personally.</p>
        </details>
        <details>
          <summary>What paperwork should I have ready?</summary>
          <p>Start with recent pay stubs, a list of debts, mortgage and car loan statements, and any notices from a court or creditor. If a deadline is near, contact us even if you’re missing some of these records.</p>
        </details>
        <p>Prefer to run the numbers first? <Link href="/tools">Explore our free bankruptcy tools</Link>.</p>
      </section>
      <section className={styles.callout}>
        <div>
          <h2>Talk with an Arizona bankruptcy attorney</h2>
          <p>Yontz Law offers virtual consultations throughout Arizona.</p>
        </div>
        <ConsultLink />
      </section>
    </Directory>
  );
}
