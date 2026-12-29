import Link from "next/link";
import PerfPageLayout from "../PerfPageLayout";
import JsonLd from "../JsonLd";
import styles from "./Directory.module.css";

const origin = "https://www.phoenixazbankruptcyattorney.com";

export function Arrow() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
}

export function ConsultLink() {
  return (
    <a href="/consultation-request" className={styles.button}>
      Request a free consultation <Arrow />
    </a>
  );
}

export default function Directory({ path, label, title, description, intro, items, action, children }) {
  const url = origin + path;
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url,
    name: title,
    description,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: origin + "/" },
        { "@type": "ListItem", position: 2, name: label, item: url },
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map(({ title, href }, index) => ({
        "@type": "ListItem", position: index + 1, name: title, url: origin + href,
      })),
    },
  };

  return (
    <PerfPageLayout compact canonical={url} title={title + " | Yontz Law, PLLC"} description={description}>
      <JsonLd id="directory-schema" data={schema} />
      <main className={styles.page}>
        <div className={styles.container}>
          <nav aria-label="Breadcrumb" className={styles.trail}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{label}</span>
          </nav>
          <div className={styles.intro}>
            <div>
              <h1>{title}</h1>
              <p>{intro}</p>
            </div>
            {action}
          </div>
          {children}
        </div>
      </main>
    </PerfPageLayout>
  );
}
