import React from 'react';
import Head from 'next/head';
import Header from '../../components/Header/Header';
import HeaderLinks from '../../components/Header/HeaderLinks';
import Footer from '../../components/Footer/Footer';
import HomesteadEstimator from '../../components/exemptions/HomesteadEstimator';
import { compiledOn } from '../../lib/exemptions/homestead.mjs';

const dataDate = new Date(compiledOn + 'T00:00:00Z').toLocaleDateString('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

export default function HomesteadEstimatorPage() {
  return <>
    <Head>
      <title>Homestead Exemption Estimator | Yontz Law, PLLC</title>
      <meta name="description" content="Estimate how much home equity a bankruptcy homestead exemption may protect in your state. Check your share after mortgages and other liens." />
      <link rel="canonical" href="https://www.phoenixazbankruptcyattorney.com/homestead-exemption-estimator" />
    </Head>
    <div className="homestead-nav">
      <Header brand="Yontz Law, PLLC." links={<HeaderLinks dropdownHoverColor="info" />} color="info" fixed />
    </div>
    <main className="homestead-page">
      <header className="homestead-guide">
        <h1>Homestead Exemption Estimator</h1>
        <p>
          If your home is worth $350,000 and you owe $275,000 on it, you have $75,000 in equity.
          Use this estimator to see how much of your home equity a homestead exemption could protect in bankruptcy.
          It covers all 50 states and Washington, D.C.
        </p>
        <h2>How to use the Homestead Exemption Estimator</h2>
        <p>
          Select the state where your home is located and the date you expect to file for bankruptcy.
          Enter your home’s full market value, the total balance of all mortgages and any other liens.
          If you own half the home, enter 50 for your ownership share. Don’t divide the dollar amounts in half.
          Answer the follow-up questions to see your estimate.
        </p>
      </header>
      <HomesteadEstimator />
      <section className="homestead-guide homestead-sources">
        <h2>Where do the exemption amounts come from?</h2>
        <p>
          We compiled the data on <time dateTime={compiledOn}>{dataDate}</time> using state and D.C. homestead laws,
          federal bankruptcy law and published adjustments to exemption amounts.
          Open <strong>Sources and limits</strong> in your results to see the references for your state or D.C.
        </p>
        <p>
          The same $75,000 in home equity may be fully protected in one state and only partly protected in another.
          In New York, for example, the limit even varies by county. The estimator uses your location, expected
          filing date and answers to compare your share of the equity with the available exemption.
          If it can’t determine a limit, it tells you what to check.
        </p>
      </section>
    </main>
    <div className="homestead-nav">
      <Footer theme="white" content={<div>© {new Date().getFullYear()} Yontz Law, PLLC.</div>} />
    </div>
    <style jsx>{`
      .homestead-page { padding: 106px 4vw 64px; background: #f1f5f9; min-height: 90vh; }
      .homestead-guide {
        max-width: 990px;
        margin: 0 auto 30px;
        color: #102e50;
        font: 400 18px/1.55 "Roboto", Arial, sans-serif;
      }
      .homestead-guide h1, .homestead-guide h2 {
        margin: 0;
        color: inherit;
        font: 700 clamp(32px, 4vw, 46px)/1.2 "Roboto Slab", Georgia, serif;
        letter-spacing: -.025em;
        text-wrap: balance;
      }
      .homestead-guide h2 { margin-top: 22px; font-size: clamp(23px, 2.5vw, 28px); }
      .homestead-guide p { margin: 12px 0 0; color: #405467; font: inherit; text-wrap: pretty; }
      .homestead-sources { margin-top: 32px; margin-bottom: 0; }
      @media (max-width: 600px) {
        .homestead-page { padding: 85px 10px 24px; }
        .homestead-guide { margin: 8px 8px 22px; font-size: 16px; }
      }
      @media print {
        .homestead-nav, .homestead-sources, .homestead-guide h2, .homestead-guide p { display: none; }
        .homestead-guide { margin-bottom: 0; }
        .homestead-page { padding: 0; background: white; }
      }
    `}</style>
  </>;
}
