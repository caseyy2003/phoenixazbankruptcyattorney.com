import React, { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// A direct child of body avoids every embedding article's hidden/positioned
// ancestors. Both copies receive the same live result; only one is visible.
export default function ResultsPrintPortal({ children }) {
  const [mounted, setMounted] = useState(false);
  // Results appear only after client interaction. Attach the print copy before
  // the button is painted, including when a user returns after editing inputs.
  useLayoutEffect(() => { setMounted(true); }, []);
  return <>
    {children}
    <style jsx global>{`
      #means-test-print-root { display: none; }
      @media print {
        @page { margin: 14mm; }
        body:has(> #means-test-print-root) > :not(#means-test-print-root) {
          display: none !important;
        }
        html:has(#means-test-print-root), body:has(> #means-test-print-root) {
          display: block !important;
          position: static !important;
          overflow: visible !important;
          width: auto !important;
          height: auto !important;
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
        }
        #means-test-print-root {
          display: block !important;
          position: static !important;
          width: auto;
          margin: 0;
          padding: 0;
          color: #243f55;
          background: white;
          font: 11pt/1.4 Arial, sans-serif;
          overflow-wrap: anywhere;
        }
        #means-test-print-root h3, #means-test-print-root h4 {
          break-after: avoid;
        }
        #means-test-print-root p, #means-test-print-root li,
        #means-test-print-root .means-test-allowance-row {
          break-inside: avoid;
        }
        #means-test-print-root a { color: #174c78; text-decoration: underline; }
        #means-test-print-root a::after { content: none !important; }
      }
    `}</style>
    {mounted && createPortal(
      <div id="means-test-print-root">{React.cloneElement(children, { printView: true })}</div>,
      document.body
    )}
  </>;
}
