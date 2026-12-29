// Dollars. Coverage is bounded for the whole dataset, including federal elections.
// Periods are inclusive, in ascending order. A missing limit is never a zero.
// Arizona: compound each August CPI-U change and round UP to $100 each January.
// 2022–26 August indices: 296.171, 307.026, 314.796, 323.976, 334.980.
export const vehicleData = {
  "updated": "2026-12-29",
  "from": "2026-12-01",
  "through": "2027-03-31",
  "federal": {
    "name": "Federal",
    "mode": "one",
    "citation": "11 U.S.C. § 522(b), (d)(2), (m)",
    "sources": [
      "https://www.law.cornell.edu/uscode/text/11/522",
      "https://www.flnb.uscourts.gov/news/adjustment-certain-dollar-amounts-applicable-bankruptcy-cases-effective-april-1-2025-update-re"
    ],
    "periods": [
      {
        "from": "2025-04-01",
        "limit": 5025
      }
    ],
    "note": "This uses the federal vehicle exemption alone. Compare the entire exemption system, including your home and other property, before choosing."
  },
  "states": {
    "AL": {
      "name": "Alabama",
      "mode": "general",
      "federalChoice": false,
      "citation": "Ala. Code § 6-10-6",
      "sources": [
        "https://treasury.alabama.gov/resources/consumer-price-index-law/"
      ],
      "note": "The personal property allowance also covers items such as cash. Eligibility can depend on when debts arose.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 10225
        }
      ]
    },
    "AK": {
      "name": "Alaska",
      "mode": "one",
      "federalChoice": true,
      "citation": "Alaska Stat. § 09.38.020",
      "sources": [
        "https://public.courts.alaska.gov/web/forms/docs/civ-511.pdf#page=17"
      ],
      "note": "A vehicle worth more than $27,000 before subtracting loans does not qualify for this allowance.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 4050,
          "maxValue": 27000
        }
      ]
    },
    "AZ": {
      "name": "Arizona",
      "mode": "one",
      "federalChoice": false,
      "citation": "A.R.S. §§ 33-1125(8), 33-1121.01",
      "sources": [
        "https://www.azleg.gov/ars/33/01125.htm",
        "https://www.azleg.gov/ars/33/01121-01.htm",
        "https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm"
      ],
      "note": "Spouses can combine exemptions in one vehicle or use them separately. A spouse filing alone should confirm community property rights. Limits include the annual August CPI adjustment.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 16500,
          "enhanced": 27500
        },
        {
          "from": "2027-01-01",
          "limit": 17100,
          "enhanced": 28500
        }
      ],
      "combine": true
    },
    "AR": {
      "name": "Arkansas",
      "mode": "review",
      "federalChoice": true,
      "citation": "Ark. Const. art. 9, §§ 1–2 and Ark. Code § 16-66-218",
      "sources": [
        "https://law.justia.com/codes/arkansas/2024/title-16/subtitle-5/chapter-66/subchapter-2/section-16-66-218/"
      ],
      "note": "Arkansas has conflicting statutory and constitutional limits. Have the state allowance reviewed or explore the separate federal option."
    },
    "CA": {
      "name": "California",
      "mode": "household",
      "federalChoice": false,
      "citation": "Cal. Civ. Proc. Code §§ 703.140(b)(2), 703.110",
      "sources": [
        "https://courts.ca.gov/sites/default/files/courts/default/2024-11/ej156.pdf#page=1",
        "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=703.110"
      ],
      "note": "This models the § 703.140 bankruptcy option only. Spouses share one limit. Confirm the election and any spousal waiver. The § 704 system needs separate review.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 8625
        }
      ]
    },
    "CO": {
      "name": "Colorado",
      "mode": "pool",
      "federalChoice": false,
      "citation": "Colo. Rev. Stat. §§ 13-54-101, 13-54-102(1)(j)",
      "sources": [
        "https://codes.findlaw.com/co/title-13-courts-and-court-procedure/co-rev-st-sect-13-54-102/",
        "https://law.justia.com/codes/colorado/title-13/judgments-and-executions/article-54/section-13-54-101/"
      ],
      "note": "Up to two vehicles or bicycles share a limit. Count only vehicles kept and used by an eligible person. This assumes no allowance goes to bicycles.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 15000,
          "enhanced": 25000
        }
      ]
    },
    "CT": {
      "name": "Connecticut",
      "mode": "pool",
      "federalChoice": true,
      "citation": "Conn. Gen. Stat. § 52-352b(10)",
      "sources": [
        "https://cga.ct.gov/current/pub/chap_906.htm"
      ],
      "note": "Up to two vehicles share one allowance per filer.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 7000
        }
      ]
    },
    "DE": {
      "name": "Delaware",
      "mode": "one",
      "federalChoice": false,
      "citation": "10 Del. C. § 4914(c)–(d)",
      "sources": [
        "https://delcode.delaware.gov/title10/c049/sc01/"
      ],
      "note": "This models the employment vehicle allowance. Other property exemptions may also be available.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 25000
        }
      ]
    },
    "DC": {
      "name": "District of Columbia",
      "mode": "one",
      "federalChoice": true,
      "citation": "D.C. Code § 15-501",
      "sources": [
        "https://code.dccouncil.gov/us/dc/council/code/sections/15-501"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 2575
        }
      ]
    },
    "FL": {
      "name": "Florida",
      "mode": "one",
      "federalChoice": false,
      "citation": "Fla. Stat. § 222.25(1)",
      "sources": [
        "https://www.flsenate.gov/Laws/Statutes/2026/222.25"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 5000
        }
      ]
    },
    "GA": {
      "name": "Georgia",
      "mode": "pool",
      "federalChoice": false,
      "citation": "Ga. Code § 44-13-100(a)(3)",
      "sources": [
        "https://law.justia.com/codes/georgia/title-44/chapter-13/article-2/section-44-13-100/"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 5000
        }
      ]
    },
    "HI": {
      "name": "Hawaii",
      "mode": "one",
      "federalChoice": true,
      "citation": "Haw. Rev. Stat. § 651-121(2)",
      "sources": [
        "https://law.justia.com/codes/hawaii/title-36/chapter-651/section-651-121/"
      ],
      "note": "Use the established wholesale value, not a dealer’s asking price.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 2575
        }
      ]
    },
    "ID": {
      "name": "Idaho",
      "mode": "one",
      "federalChoice": false,
      "citation": "Idaho Code § 11-605",
      "sources": [
        "https://legislature.idaho.gov/statutesrules/idstat/title11/t11ch6/sect11-605/"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000
        }
      ]
    },
    "IL": {
      "name": "Illinois",
      "mode": "one",
      "federalChoice": false,
      "citation": "735 ILCS 5/12-1001(c)",
      "sources": [
        "https://my.ilga.gov/legislation/ilcs/fulltext?DocName=073500050K12-1001"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 3600
        }
      ]
    },
    "IN": {
      "name": "Indiana",
      "mode": "general",
      "federalChoice": false,
      "citation": "Ind. Code § 34-55-10-2",
      "sources": [
        "https://secure.in.gov/courts/files/small-claims-manual.pdf#page=47"
      ],
      "note": "Vehicles share the tangible personal property allowance with other belongings.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 12100
        }
      ]
    },
    "IA": {
      "name": "Iowa",
      "mode": "one",
      "federalChoice": false,
      "citation": "Iowa Code § 627.6(9)",
      "sources": [
        "https://www.legis.iowa.gov/docs/code/2026/627.6.pdf#page=3"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 7000
        }
      ]
    },
    "KS": {
      "name": "Kansas",
      "mode": "one",
      "federalChoice": false,
      "citation": "Kan. Stat. § 60-2304(c)",
      "sources": [
        "https://kslegislature.gov/media/statute/060_000_0000_chapter/060_023_0000_article/060_023_0004_section/060_023_0004_k.pdf#page=1"
      ],
      "note": "The vehicle must be regularly used for transportation or commuting. Specially designed or equipped vehicles may qualify without a dollar ceiling.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 20000
        }
      ]
    },
    "KY": {
      "name": "Kentucky",
      "mode": "one",
      "federalChoice": true,
      "citation": "Ky. Rev. Stat. § 427.010(1)",
      "sources": [
        "https://apps.legislature.ky.gov/law/Statutes/statute.aspx?id=46624#page=1"
      ],
      "note": "Include necessary accessories in the value.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 2500
        }
      ]
    },
    "LA": {
      "name": "Louisiana",
      "mode": "louisiana",
      "federalChoice": false,
      "citation": "La. R.S. 13:3881(A)(7)–(8)",
      "sources": [
        "https://www.legis.la.gov/Legis/Law.aspx?d=77632"
      ],
      "note": "A second ordinary vehicle may qualify if married or living with a licensed child. One qualifying adapted vehicle per household can instead accompany one ordinary vehicle.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 15000,
          "adapted": 20000
        }
      ]
    },
    "ME": {
      "name": "Maine",
      "mode": "one",
      "federalChoice": false,
      "citation": "14 Me. Rev. Stat. § 4422",
      "sources": [
        "https://legislature.maine.gov/statutes/14/title14sec4422.html"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000
        }
      ]
    },
    "MD": {
      "name": "Maryland",
      "mode": "general",
      "federalChoice": false,
      "citation": "Md. Cts. & Jud. Proc. § 11-504",
      "sources": [
        "https://mgaleg.maryland.gov/mgawebsite/laws/StatuteText?article=gcj&enactments=true&section=11-504"
      ],
      "note": "Other personal property and cash can reduce the amount available for a vehicle.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 11000
        }
      ]
    },
    "MA": {
      "name": "Massachusetts",
      "mode": "one",
      "federalChoice": true,
      "citation": "Mass. Gen. Laws ch. 235, § 34, cl. 16",
      "sources": [
        "https://malegislature.gov/Laws/GeneralLaws/PartIII/TitleII/Chapter235/Section34"
      ],
      "note": "Use wholesale resale value. This assumes the car is necessary for personal travel or work.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 7500,
          "enhanced": 15000
        }
      ]
    },
    "MI": {
      "name": "Michigan",
      "mode": "one",
      "federalChoice": true,
      "citation": "Mich. Comp. Laws § 600.5451(1)(g)",
      "sources": [
        "https://www.michigan.gov/treasury/-/media/Project/Websites/treasury/ORTA/Economic-Reports-Notices/FY-2026/Bankruptcy-Notice_-March-2026-Signed.pdf#page=1"
      ],
      "note": "This models the Michigan bankruptcy-specific exemption.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 4725
        }
      ]
    },
    "MN": {
      "name": "Minnesota",
      "mode": "one",
      "federalChoice": true,
      "citation": "Minn. Stat. § 550.37, subd. 12a",
      "sources": [
        "https://www.revisor.mn.gov/statutes/2026/cite/550.37",
        "https://www.commerce.mn.gov/commerce/money/depository/interest-rates/dollar-amounts/"
      ],
      "note": "Use one category per car. Official figures differ for regular disability use, so that category needs review. Exceptions can apply to support orders.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10200,
          "adapted": 110000,
          "work": 13750
        }
      ]
    },
    "MS": {
      "name": "Mississippi",
      "mode": "general",
      "federalChoice": false,
      "citation": "Miss. Code § 85-3-1",
      "sources": [
        "https://law.justia.com/codes/mississippi/title-85/chapter-3/section-85-3-1/"
      ],
      "note": "The personal property limit covers a list of items that includes vehicles.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 10000
        }
      ]
    },
    "MO": {
      "name": "Missouri",
      "mode": "pool",
      "federalChoice": false,
      "citation": "Mo. Rev. Stat. § 513.430.1(5)",
      "sources": [
        "https://law.justia.com/codes/missouri/title-xxxv/chapter-513/section-513-430/",
        "https://www.revisor.mo.gov/main/OneSection.aspx?section=513.430"
      ],
      "note": "This uses the basic vehicle allowance. Beginning in 2027, unused household goods protection may add to it.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 3000
        },
        {
          "from": "2027-01-01",
          "limit": 5000
        }
      ]
    },
    "MT": {
      "name": "Montana",
      "mode": "one",
      "federalChoice": false,
      "citation": "Mont. Code § 25-13-609(2)",
      "sources": [
        "https://mca.legmt.gov/bills/2025/mca/title_0250/chapter_0130/part_0060/section_0090/0250-0130-0060-0090.html"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 4000
        }
      ]
    },
    "NE": {
      "name": "Nebraska",
      "mode": "one",
      "federalChoice": false,
      "citation": "Neb. Rev. Stat. § 25-1556",
      "sources": [
        "https://revenue.nebraska.gov/sites/default/files/doc/legal/rulings/rr2023-1.pdf#page=1"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 5970
        }
      ]
    },
    "NV": {
      "name": "Nevada",
      "mode": "one",
      "federalChoice": false,
      "citation": "Nev. Rev. Stat. § 21.090(1)(f), (p)",
      "sources": [
        "https://www.leg.state.nv.us/NRS/NRS-021.html"
      ],
      "note": "A specially equipped vehicle may qualify for additional protection. Review any required payment of excess equity.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 15000
        }
      ]
    },
    "NH": {
      "name": "New Hampshire",
      "mode": "one",
      "federalChoice": true,
      "citation": "N.H. Rev. Stat. § 511:2",
      "sources": [
        "https://gc.nh.gov/rsa/html/LII/511/511-2.htm"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000
        }
      ]
    },
    "NJ": {
      "name": "New Jersey",
      "mode": "general",
      "federalChoice": true,
      "citation": "N.J. Stat. § 2A:17-19",
      "sources": [
        "https://lis.njleg.state.nj.us/nxt/gateway.dll/statutes/1/112/504"
      ],
      "note": "The state personal property option depends on the other items claimed.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 1000
        }
      ]
    },
    "NM": {
      "name": "New Mexico",
      "mode": "pool",
      "federalChoice": true,
      "citation": "N.M. Stat. § 42-10-1",
      "sources": [
        "https://law.justia.com/codes/new-mexico/chapter-42/article-10/section-42-10-1/"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000
        }
      ]
    },
    "NY": {
      "name": "New York",
      "mode": "one",
      "federalChoice": true,
      "citation": "N.Y. CPLR 5205(a)(8), 5253",
      "sources": [
        "https://www.nysenate.gov/legislation/laws/CVP/5205",
        "https://www.dfs.ny.gov/industry_guidance/exemption_from_judgments"
      ],
      "note": "The amounts include the state’s inflation adjustment. A vehicle equipped for a disabled debtor may qualify for a higher amount.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 5500,
          "adapted": 13625
        }
      ]
    },
    "NC": {
      "name": "North Carolina",
      "mode": "one",
      "federalChoice": false,
      "citation": "N.C. Gen. Stat. § 1C-1601(a)(3)",
      "sources": [
        "https://ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_1C/GS_1C-1601.html"
      ],
      "note": "A recent purchase may affect eligibility. Check the 90-day rule in subsection (d).",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 3500
        }
      ]
    },
    "ND": {
      "name": "North Dakota",
      "mode": "one",
      "federalChoice": false,
      "citation": "N.D. Cent. Code § 28-22-03.1",
      "sources": [
        "https://ndlegis.gov/prod/cencode/t28c22.pdf#page=2"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000,
          "adapted": 50000
        }
      ]
    },
    "OH": {
      "name": "Ohio",
      "mode": "one",
      "federalChoice": false,
      "citation": "Ohio Rev. Code § 2329.66(A)(2)",
      "sources": [
        "https://www.ohsb.uscourts.gov/news/april-1-2025-ohio-exemption-increases"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 5025
        }
      ]
    },
    "OK": {
      "name": "Oklahoma",
      "mode": "one",
      "federalChoice": false,
      "citation": "Okla. Stat. tit. 31, § 1",
      "sources": [
        "https://law.justia.com/codes/oklahoma/title-31/section-31-1/"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 7500
        }
      ]
    },
    "OR": {
      "name": "Oregon",
      "mode": "one",
      "federalChoice": true,
      "citation": "Or. Rev. Stat. § 18.345(1)(d)",
      "sources": [
        "https://www.oregonlegislature.gov/bills_laws/ors/ors018.html"
      ],
      "note": "Support obligations and restitution can reduce the limit.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000,
          "support": 3000
        }
      ]
    },
    "PA": {
      "name": "Pennsylvania",
      "mode": "general",
      "federalChoice": true,
      "citation": "42 Pa. Cons. Stat. § 8123",
      "sources": [
        "https://www.legis.state.pa.us/WU01/LI/LI/CT/HTM/42/00.081.023.000..HTM"
      ],
      "note": "The state general exemption must be allocated among the items claimed.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 300
        }
      ]
    },
    "RI": {
      "name": "Rhode Island",
      "mode": "pool",
      "federalChoice": true,
      "citation": "R.I. Gen. Laws § 9-26-4(13)",
      "sources": [
        "https://law.justia.com/codes/rhode-island/title-9/chapter-9-26/section-9-26-4/"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 12000
        }
      ]
    },
    "SC": {
      "name": "South Carolina",
      "mode": "one",
      "federalChoice": false,
      "citation": "S.C. Code § 15-41-30(A)(2)",
      "sources": [
        "https://www.scstatehouse.gov/code/t15c041",
        "https://www.scstatehouse.gov/state_register?file=Sr50-2.pdf&first=FILE&pdf=1#page=25"
      ],
      "note": "Includes the July 2026 inflation adjustment.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 8000
        }
      ]
    },
    "SD": {
      "name": "South Dakota",
      "mode": "general",
      "federalChoice": false,
      "citation": "S.D. Codified Laws § 43-45-4",
      "sources": [
        "https://sdlegislature.gov/api/Statutes/43-45-4.html"
      ],
      "note": "Household status and other personal property affect the available amount.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 7000,
          "otherMax": 5000
        }
      ]
    },
    "TN": {
      "name": "Tennessee",
      "mode": "general",
      "federalChoice": false,
      "citation": "Tenn. Code § 26-2-103",
      "sources": [
        "https://law.justia.com/codes/tennessee/title-26/chapter-2/part-1/section-26-2-103/"
      ],
      "note": "Your personal property allowance also covers other belongings and money.",
      "periods": [
        {
          "from": "2026-12-01",
          "generalMax": 10000
        }
      ]
    },
    "TX": {
      "name": "Texas",
      "mode": "texas",
      "federalChoice": true,
      "citation": "Tex. Prop. Code §§ 42.001–42.002",
      "sources": [
        "https://tcss.legis.texas.gov/resources/PR/htm/PR.42.htm"
      ],
      "note": "One vehicle per eligible person. Other claimed personal property uses part of the same $50,000 single adult or $100,000 family allowance.",
      "periods": [
        {
          "from": "2026-12-01",
          "single": 50000,
          "family": 100000
        }
      ]
    },
    "UT": {
      "name": "Utah",
      "mode": "one",
      "federalChoice": false,
      "citation": "Utah Code § 78B-5-506(3)",
      "sources": [
        "https://law.justia.com/codes/utah/title-78b/chapter-5/part-5/section-506/"
      ],
      "note": "Recreational vehicles are excluded.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 3000
        }
      ]
    },
    "VT": {
      "name": "Vermont",
      "mode": "pool",
      "federalChoice": true,
      "citation": "12 Vt. Stat. § 2740(1)",
      "sources": [
        "https://legislature.vermont.gov/statutes/section/12/111/02740"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 2500
        }
      ]
    },
    "VA": {
      "name": "Virginia",
      "mode": "pool",
      "federalChoice": false,
      "citation": "Va. Code § 34-26(8)",
      "sources": [
        "https://law.lis.virginia.gov/vacode/title34/section34-26/"
      ],
      "note": "Exclude vehicles already claimed as tools of the trade.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 10000
        }
      ]
    },
    "WA": {
      "name": "Washington",
      "mode": "one",
      "federalChoice": true,
      "citation": "Wash. Rev. Code § 6.15.010(1)(d)(iv), (3)",
      "sources": [
        "https://app.leg.wa.gov/RCW/default.aspx?cite=6.15.010"
      ],
      "note": "Spouses can combine their exemptions on one car or use them on different cars. Confirm community property interests.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 15000
        }
      ],
      "combine": true
    },
    "WV": {
      "name": "West Virginia",
      "mode": "one",
      "federalChoice": true,
      "citation": "W. Va. Code § 38-10-4(b)",
      "sources": [
        "https://code.wvlegislature.gov/38-10-4/"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 7500
        }
      ]
    },
    "WI": {
      "name": "Wisconsin",
      "mode": "pool",
      "federalChoice": true,
      "citation": "Wis. Stat. § 815.18(3)(g)",
      "sources": [
        "https://law.justia.com/codes/wisconsin/2024/chapter-815/section-815-18/"
      ],
      "note": "Unused consumer goods protection may increase this base amount.",
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 4000
        }
      ]
    },
    "WY": {
      "name": "Wyoming",
      "mode": "one",
      "federalChoice": false,
      "citation": "Wyo. Stat. § 1-20-106",
      "sources": [
        "https://wyoleg.gov/statutes/compress/title01.pdf?preview=true&site_id=c51l4v#page=161"
      ],
      "periods": [
        {
          "from": "2026-12-01",
          "limit": 5000
        }
      ]
    }
  }
};
