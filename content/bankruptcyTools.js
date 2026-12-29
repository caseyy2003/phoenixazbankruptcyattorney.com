// Published tools use their existing routes. Keep planned tools out of links
// and the page's structured data until their calculator is available.
export const tools = [
  {
    title: "Chapter 7 Means Test Calculator",
    href: "/chapter-7-means-test-calculator",
    icon: "income",
    description: "Compare your household income with your state’s median. If your income is higher, work through the expenses that may affect your result.",
    prepare: "Income records for the last six full calendar months, household size and county.",
    action: "Check my income",
  },
  {
    title: "Chapter 13 Plan Payment Calculator",
    href: "/chapter-13-plan-payment-calculator",
    icon: "plan",
    description: "Estimate your monthly plan payment and plan length. See how the payment fits into your budget after living expenses.",
    prepare: "Pay stubs, monthly expenses, loan balances, past-due payments and a list of debts.",
    action: "Estimate my payment",
  },
  {
    title: "Homestead Exemption Estimator",
    href: "/homestead-exemption-estimator",
    icon: "home",
    description: "Estimate how much of your share of the equity in your home may be protected in bankruptcy and how much may be at risk.",
    prepare: "Your home’s value, mortgage balances, other liens and ownership share.",
    action: "Check my home equity",
  },
  {
    title: "Vehicle Exemption Estimator",
    href: "/vehicle-exemption-estimator",
    icon: "car",
    prepare: "Current vehicle values, loan payoff amounts and ownership shares.",
    action: "Check my vehicle equity",
    description: "Estimate how much equity in a car or truck you may be able to protect in bankruptcy.",
  },
];

export const plannedTools = [];
