// Sources: [short label, full title, url, note]. Ported verbatim from legacy/index.html (D-004).
export type Source = readonly [label: string, title: string, url: string, note: string];

export const SRC = {
  cboDec: [
    "CBO, December 2026",
    "CBO’s Current View of the Economy From 2027 to 2029",
    "https://www.cbo.gov/publication/62934",
    "The baseline for every chart.",
  ],
  cboFeb: [
    "CBO, February 2026",
    "The Budget and Economic Outlook: 2026 to 2036",
    "https://www.cbo.gov/publication/62105",
    "Debt path and interest costs.",
  ],
  mbr: [
    "CBO, November 2026",
    "Monthly Budget Review: Summary for Fiscal Year 2026",
    "https://www.cbo.gov/system/files/2026-11/61986-MBR.pdf",
    "Actual deficit and revenues.",
  ],
  rates: [
    "CBO, October 2026",
    "Projections of Deficits and Debt Under Two Scenarios With Higher Interest Rates",
    "https://www.cbo.gov/publication/62809",
    "What higher rates do to the debt.",
  ],
  stab: [
    "CBO, August 2026",
    "Effects of Automatic Stabilizers on the Federal Budget: 2026 to 2036",
    "https://www.cbo.gov/publication/62741",
    "How booms and slumps move the deficit by themselves.",
  ],
  mpc: [
    "CBO, January 2025",
    "GDP measures of the direct effects of fiscal policy (working paper)",
    "https://www.cbo.gov/system/files/2025-01/61171-GDP.pdf",
    "How much of each dollar different households spend.",
  ],
  schafer: [
    "Schafer 2024",
    "Revisiting the Relationship Between Debt and Long-Term Interest Rates, CBO Working Paper 2024-05",
    "https://www.cbo.gov/system/files/2024-12/60314-DSIR-WP.pdf",
    "Two hundredths of a point per point of debt.",
  ],
  wr: [
    "Whalen and Reichling 2015",
    "The Fiscal Multiplier and Economic Policy Analysis in the United States, CBO Working Paper 2015-02",
    "https://ideas.repec.org/p/cbo/wpaper/49925.html",
    "The clearest short guide to multipliers.",
  ],
  ramey19: [
    "Ramey 2019",
    "Ten Years after the Financial Crisis: What Have We Learned from the Renaissance in Fiscal Research?",
    "https://www.nber.org/papers/w25531",
    "Survey of spending and tax multipliers. A good first read.",
  ],
  ramey16: [
    "Ramey 2016",
    "Macroeconomic Shocks and Their Propagation",
    "https://www.nber.org/papers/w21978.pdf",
    "Technical survey of how shocks are measured.",
  ],
  frbus: [
    "Federal Reserve 2014",
    "A Tool for Macroeconomic Policy Analysis (the FRB/US model)",
    "https://www.federalreserve.gov/econresdata/notes/feds-notes/2014/a-tool-for-macroeconomic-policy-analysis.html",
    "The Fed staff’s own large model.",
  ],
  coibion: [
    "Coibion 2012",
    "Are the Effects of Monetary Policy Shocks Big or Small?",
    "https://nber.org/system/files/working_papers/w17034/w17034.pdf",
    "Explains why studies disagree, and settles on “medium”. The link is the 2011 working paper.",
  ],
  brooks: [
    "Brooks, Katz and Lustig 2018",
    "Post-FOMC Announcement Drift in U.S. Bond Markets",
    "https://www.nber.org/papers/w25127.pdf",
    "How Fed moves reach the 10-year yield.",
  ],
  lags: [
    "St. Louis Fed 2023",
    "What Are Long and Variable Lags in Monetary Policy?",
    "https://www.stlouisfed.org/on-the-economy/2023/oct/what-are-long-variable-lags-monetary-policy",
    "Short and readable.",
  ],
  rules: [
    "Federal Reserve",
    "Policy Rules and How Policymakers Use Them",
    "https://www.federalreserve.gov/monetarypolicy/policy-rules-and-how-policymakers-use-them.htm",
    "The Taylor rule and its relatives.",
  ],
  bonis: [
    "Bonis, Ihrig and Wei 2017",
    "The Effect of the Federal Reserve’s Securities Holdings on Longer-term Interest Rates",
    "https://www.federalreserve.gov/econres/notes/feds-notes/effect-of-the-federal-reserves-securities-holdings-on-longer-term-interest-rates-20170420.htm",
    "What bond buying did to yields.",
  ],
  h41: [
    "Federal Reserve H.4.1",
    "Factors Affecting Reserve Balances, December 17, 2026",
    "https://www.federalreserve.gov/releases/h41/current/",
    "The Fed’s weekly balance sheet.",
  ],
  hazell: [
    "Hazell and coauthors 2022",
    "The Slope of the Phillips Curve: Evidence from U.S. States",
    "https://nber.org/papers/w28005",
    "Why inflation responds only a little to unemployment.",
  ],
  okun: [
    "Ball, Leigh and Loungani 2013",
    "Okun’s Law: Fit at Fifty?",
    "https://www.nber.org/papers/w18668",
    "The link between output and jobs.",
  ],
  tarJan: [
    "Yale Budget Lab, January 2026",
    "State of U.S. Tariffs: January 19, 2026",
    "https://budgetlab.yale.edu/sites/default/files/page_to_pdf/1313/publication_1313.pdf",
    "Effects on prices, growth, jobs and revenue.",
  ],
  tarJul: [
    "Yale Budget Lab, July 2026",
    "The State of U.S. Tariffs",
    "https://budgetlab.yale.edu/sites/default/files/page_to_pdf/1568/publication_1568.pdf",
    "Latest tariff rate I could confirm.",
  ],
  oilFed: [
    "Federal Reserve 2024",
    "Oil Price Shocks and Inflation in a DSGE Model of the Global Economy",
    "https://www.federalreserve.gov/econres/notes/feds-notes/oil-price-shocks-and-inflation-in-a-dsge-model-of-the-global-economy-20240802.html",
    "A 10% oil shock, traced through.",
  ],
  oilChi: [
    "Chicago Fed, July 2026",
    "Chicago Fed Letter No. 522",
    "https://www.chicagofed.org/publications/chicago-fed-letter/2026/522",
    "How a 50% oil price rise affects GDP.",
  ],
  oilBos: [
    "Boston Fed, June 2026",
    "Reassessing the U.S. Economy’s Vulnerability to Oil Shocks",
    "https://www.bostonfed.org/publications/current-policy-perspectives/2026/reassessing-us-economys-vulnerability-oil-shocks",
    "Larger inflation effects, smaller job losses than in the 1970s.",
  ],
  oilYale: [
    "Yale Budget Lab, 2026",
    "What Are the Macroeconomic Implications of the Recent Turmoil in Oil Markets?",
    "https://budgetlab.yale.edu/research/what-are-macroeconomic-implications-recent-turmoil-oil-markets",
    "The 2026 oil shock.",
  ],
  fomc: [
    "Federal Reserve, December 2026",
    "FOMC statement, December 9, 2026",
    "https://www.federalreserve.gov/monetarypolicy/files/monetary20261209a1.pdf",
    "",
  ],
  pce: [
    "BEA, December 2026",
    "Personal Income and Outlays, November 2026",
    "https://www.bea.gov/news/2026/personal-income-and-outlays-november-2026",
    "",
  ],
  gdp: [
    "BEA, December 2026",
    "GDP (Third Estimate), 3rd Quarter 2026",
    "https://www.bea.gov/sites/default/files/2026-12/gdp3q26-3rd.pdf",
    "",
  ],
  jobs: [
    "BLS, December 2026",
    "The Employment Situation, November 2026",
    "https://www.bls.gov/news.release/pdf/empsit.pdf",
    "",
  ],
  pmms: ["Freddie Mac", "Primary Mortgage Market Survey", "https://www.freddiemac.com/pmms", ""],
  ten: [
    "Trading Economics",
    "US 10 Year Treasury Note Yield",
    "https://tradingeconomics.com/united-states/government-bond-yield",
    "",
  ],
  wti: [
    "Market brief",
    "Oil and yields, December 24, 2026",
    "https://www.samuelandcotrading.com/morning-market-brief-24-december-2026-us-china-trade-truce-oil-retreats/",
    "Oil price used for the oil lever.",
  ],
} as const satisfies Record<string, Source>;
export type SourceKey = keyof typeof SRC;

/** An inline citation link. */
export const c = (k: SourceKey) =>
  `<a href="${SRC[k][2]}" target="_blank" rel="noopener" title="${SRC[k][1]}">${SRC[k][0]}</a>`;
