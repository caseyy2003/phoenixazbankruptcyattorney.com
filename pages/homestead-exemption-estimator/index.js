import React from 'react';
import Head from 'next/head';
import Header from '../../components/Header/Header';
import HeaderLinks from '../../components/Header/HeaderLinks';
import Footer from '../../components/Footer/Footer';
import HomesteadEstimator from '../../components/exemptions/HomesteadEstimator';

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
    <main className="homestead-page"><HomesteadEstimator /></main>
    <div className="homestead-nav">
      <Footer theme="white" content={<div>© {new Date().getFullYear()} Yontz Law, PLLC.</div>} />
    </div>
    <style jsx>{`
      .homestead-page { padding: 106px 4vw 64px; background: #f1f5f9; min-height: 90vh; }
      @media (max-width: 600px) { .homestead-page { padding: 85px 10px 24px; } }
      @media print { .homestead-nav { display: none; } .homestead-page { padding: 0; background: white; } }
    `}</style>
  </>;
}
