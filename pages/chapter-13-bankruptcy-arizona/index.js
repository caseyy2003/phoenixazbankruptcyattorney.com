/* eslint-disable */
import React from "react";
import PerfPageLayout from "/components/PerfPageLayout";
import Button from "/components/CustomButtons/Button.js";
import LcpImagePreload from "/components/LcpImagePreload";
import JsonLd from "/components/JsonLd";
import Chapter13Az from "../../content/Chapter13Az.js";
import AzAreas from "/components/AzAreas/AzAreas.js";

/* ---------- Canonicals & shared IDs ---------- */

const SITE_URL = "https://www.phoenixazbankruptcyattorney.com";

const PAGE_URL =
  `${SITE_URL}/chapter-13-bankruptcy-arizona`;

const PRIMARY_IMAGE_ID = `${PAGE_URL}#hero-image`;
const FAQ_SCHEMA_ID = `${PAGE_URL}#chapter-13-arizona-faqs`;
const AUTHOR_ID = `${SITE_URL}/about-us#casey-yontz`;

const HERO_WEBP = "/img/bankruptcy-technical-topic.webp";
const HERO_JPG = "/img/bankruptcy-technical-topic.jpg";

/* ---------- Dates ---------- */

const PUBLISHED_ISO = "2026-01-10T00:00:00-07:00";
const MODIFIED_ISO = "2026-12-03T00:00:00-07:00";
const REVIEWED_ISO = "2026-12-03";

/* ---------- Page metadata ---------- */

const PAGE_TITLE = "Chapter 13 Bankruptcy in Arizona | Yontz Law, PLLC";

const PAGE_HEADLINE = "Chapter 13 Bankruptcy in Arizona";

const PAGE_DESCRIPTION =
  "Learn how Chapter 13 bankruptcy works in Arizona, including the new $2.75 million debt limit, repayment plans, eligibility, and how to protect your home and car.";

/* ---------- Hero logo ---------- */

const YontzLawLogo = ({ width = 280 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={(width * 240) / 960}
    viewBox="0 0 960 240"
    role="img"
    aria-label="Yontz Law, PLLC"
  >
    <g transform="translate(80,120)">
      <circle r="76" stroke="#caa24a" strokeWidth="10" fill="none" />
      <circle
        r="66"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="2"
        fill="none"
      />
      <circle
        r="54"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="2"
      />
      <text
        x="0"
        y="18"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
        fontSize="54"
        fontWeight="900"
        fill="#ffffff"
      >
        YL
      </text>
      <circle cx="56" cy="-52" r="8" fill="#caa24a" />
    </g>

    <g transform="translate(190,92)">
      <text
        x="0"
        y="0"
        fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
        fontSize="64"
        fontWeight="800"
        fill="#ffffff"
      >
        Yontz Law
      </text>
      <text
        x="2"
        y="50"
        fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
        fontSize="22"
        letterSpacing="0.18em"
        fill="#e5e7eb"
      >
        PLLC
      </text>
      <rect
        x="2"
        y="70"
        width="520"
        height="2"
        fill="rgba(255,255,255,0.22)"
      />
      <text
        x="2"
        y="106"
        fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
        fontSize="22"
        fill="#e5e7eb"
      >
        Arizona Bankruptcy Lawyers
      </text>
    </g>
  </svg>
);

/* ---------- Hero CTA ---------- */

const HeroCtaWithLogo = () => (
  <div
    style={{
      padding: "16px 18px",
      borderRadius: 14,
      background: "rgba(0,0,0,0.35)",
      backdropFilter: "blur(6px)",
      textAlign: "center",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        marginBottom: 12,
      }}
    >
      <YontzLawLogo width={700} />
    </div>

    <Button
      color="primary"
      size="lg"
      href="/consultation-request"
      style={{ marginTop: 0 }}
    >
      <strong>Request a Free Bankruptcy Consult</strong>
    </Button>
  </div>
);

/* ---------- Image graph ---------- */

const imageSchemas = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ImageObject",
      "@id": PRIMARY_IMAGE_ID,
      "name": "Chapter 13 Bankruptcy in Arizona Hero Image",
      "description":
        "Wide hero image for Yontz Law, PLLC’s Chapter 13 Bankruptcy in Arizona guide.",
      "inLanguage": "en-US",
      "contentUrl": `${SITE_URL}${HERO_JPG}`,
      "thumbnailUrl": `${SITE_URL}${HERO_JPG}`,
      "representativeOfPage": true,
      "license": `${SITE_URL}/terms-and-conditions`,
      "creator": {
        "@type": "Organization",
        "name": "Yontz Law, PLLC"
      },
    },
  ],
};

/* ---------- Organization ---------- */

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  "name": "Yontz Law, PLLC",
  "url": SITE_URL,
  "logo": {
    "@type": "ImageObject",
    "url": `${SITE_URL}/logo.svg`,
    "contentUrl": `${SITE_URL}/logo.svg`,
  },
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "4425 E Agave Rd Suite 106",
    "addressLocality": "Phoenix",
    "addressRegion": "AZ",
    "postalCode": "85044",
    "addressCountry": "US",
  },
  "telephone": "+1-480-886-0339",
};

/* ---------- Website ---------- */

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  "url": SITE_URL,
  "name": "Arizona Bankruptcy Lawyers | Yontz Law, PLLC",
  "publisher": {
    "@id": `${SITE_URL}/#organization`
  },
};

/* ---------- Author ---------- */

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": AUTHOR_ID,
  "name": "Casey Yontz",
  "jobTitle": "Bankruptcy Attorney",
  "description": "Attorney with 18+ years of bankruptcy experience.",
  "worksFor": {
    "@id": `${SITE_URL}/#organization`
  },
  "url": `${SITE_URL}/about-us#casey-yontz`,
  "image": `${SITE_URL}/img/casey-yontz-headshot.webp`,
};

/* ---------- Breadcrumb ---------- */

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": `${PAGE_URL}#breadcrumb`,
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": `${SITE_URL}/`
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": PAGE_HEADLINE,
      "item": PAGE_URL,
    },
  ],
};

/* ---------- WebPage ---------- */

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${PAGE_URL}#webpage`,
  "url": PAGE_URL,
  "name": PAGE_TITLE,
  "headline": PAGE_HEADLINE,
  "description": PAGE_DESCRIPTION,
  "inLanguage": "en-US",
  "breadcrumb": {
    "@id": `${PAGE_URL}#breadcrumb`
  },
  "isPartOf": {
    "@id": `${SITE_URL}/#website`
  },
  "publisher": {
    "@id": `${SITE_URL}/#organization`
  },
  "primaryImageOfPage": {
    "@id": PRIMARY_IMAGE_ID
  },
  "mainEntity": {
    "@id": `${PAGE_URL}#article`
  },
  "hasPart": [
    {
      "@id": FAQ_SCHEMA_ID
    },
  ],
  "datePublished": PUBLISHED_ISO,
  "dateModified": MODIFIED_ISO,
  "lastReviewed": REVIEWED_ISO,
  "reviewedBy": {
    "@id": AUTHOR_ID
  },
};

/* ---------- Article ---------- */

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": `${PAGE_URL}#article`,
  "mainEntityOfPage": {
    "@id": `${PAGE_URL}#webpage`
  },
  "headline": PAGE_HEADLINE,
  "name": PAGE_HEADLINE,
  "description": PAGE_DESCRIPTION,
  "inLanguage": "en-US",
  "author": {
    "@id": AUTHOR_ID
  },
  "publisher": {
    "@id": `${SITE_URL}/#organization`
  },
  "isPartOf": {
    "@id": `${SITE_URL}/#website`
  },
  "image": [
    {
      "@id": PRIMARY_IMAGE_ID
    },
  ],
  "about": [
    {
      "@type": "Thing",
      "name": "Chapter 13 bankruptcy in Arizona"
    },
    {
      "@type": "Thing",
      "name": "Chapter 13 bankruptcy eligibility"
    },
    {
      "@type": "Thing",
      "name": "Chapter 13 debt limits"
    },
    {
      "@type": "Thing",
      "name": "Chapter 13 repayment plans"
    },
    {
      "@type": "Thing",
      "name": "Arizona bankruptcy exemptions"
    },
    {
      "@type": "Thing",
      "name": "Bankruptcy and foreclosure"
    },
  ],
  "citation": [
    "https://www.law.cornell.edu/uscode/text/11/101",
    "https://www.law.cornell.edu/uscode/text/11/109",
    "https://www.govinfo.gov/content/pkg/PLAW-119publ142/html/PLAW-119publ142.htm",
    "https://www.azb.uscourts.gov/news/bankruptcy-threshold-adjustment-act-signed-law-and-adoption-go-26-8-re-interim-bankruptcy-rule",
    "https://www.uscourts.gov/court-programs/bankruptcy/bankruptcy-basics/chapter-13-bankruptcy-basics",
  ],
  "datePublished": PUBLISHED_ISO,
  "dateModified": MODIFIED_ISO,
  "isAccessibleForFree": true,
};

/* ---------- FAQ Schema ---------- */

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": FAQ_SCHEMA_ID,
  "inLanguage": "en-US",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How long does a Chapter 13 plan last?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Plans typically last three to five years, and the required length often depends on income compared to the applicable median."
      }
    },
    {
      "@type": "Question",
      "name": "Can Chapter 13 stop foreclosure in Arizona?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Chapter 13 can stop foreclosure proceedings and may allow you to cure delinquent mortgage payments over time, as long as you keep up with the payments that come due during the plan."
      }
    },
    {
      "@type": "Question",
      "name": "Does Chapter 13 bankruptcy stop garnishment in Arizona?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "In many cases, yes. Once a Chapter 13 case is filed, the automatic stay generally stops most collection activity, including wage garnishments and bank garnishments. That said, there are exceptions and timing matters—if a garnishment is already in process, you’ll want to notify your attorney immediately so they can take the right steps to enforce the stay and coordinate with the employer or bank if needed. Some obligations (like certain support-related collections) can follow different rules."
      }
    },
    {
      "@type": "Question",
      "name": "Do I need a minimum amount of debt to file?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "There’s no minimum debt requirement, but Chapter 13 is usually most helpful when you need a court-backed structure to catch up on arrears, manage multiple debts, or protect assets while you repay over time."
      }
    },
    {
      "@type": "Question",
      "name": "Where can I read the official basics?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You can read the federal courts’ overview here: Chapter 13 Bankruptcy Basics (U.S. Courts)."
      }
    }
  ]
};

/* ---------- Page component ---------- */

export default function Chapter13BankruptcyArizona() {
  return (
    <PerfPageLayout
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      canonical={PAGE_URL}
      hero={{
        srcWebp: HERO_WEBP,
        srcJpg: HERO_JPG,
        width: 900,
        height: 600,
        alt:
          "Wide hero image for a Chapter 13 bankruptcy guide in Arizona, branded for Yontz Law, PLLC in Phoenix.",
        priority: true,
        cta: <HeroCtaWithLogo />,
      }}
    >
      <LcpImagePreload
        srcWebp={HERO_WEBP}
        srcJpg={HERO_JPG}
        sizes="(max-width: 768px) 100vw, 1000px"
        preloadWidth={828}
      />

      {/* ---------- JSON-LD ---------- */}

      <JsonLd
        id="chapter-13-arizona-image-graph"
        data={imageSchemas}
      />
      <JsonLd
        id="chapter-13-arizona-org"
        data={orgSchema}
      />
      <JsonLd
        id="chapter-13-arizona-website"
        data={websiteSchema}
      />
      <JsonLd
        id="chapter-13-arizona-author"
        data={personSchema}
      />
      <JsonLd
        id="chapter-13-arizona-breadcrumb"
        data={breadcrumbSchema}
      />
      <JsonLd
        id="chapter-13-arizona-webpage"
        data={webPageSchema}
      />
      <JsonLd
        id="chapter-13-arizona-article"
        data={articleSchema}
      />
      <JsonLd
        id="chapter-13-arizona-faq"
        data={faqSchema}
      />

      {/* ---------- Page content ---------- */}

      <Chapter13Az />
      <AzAreas />

    </PerfPageLayout>
  );
}