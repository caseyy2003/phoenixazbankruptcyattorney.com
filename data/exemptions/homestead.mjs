// Coverage dates are inclusive. A null limit requires resolution by kind.
export const homesteadData = {
  "compiledOn": "2026-12-24",
  "federal": {
    "from": "2025-04-01",
    "through": "2028-03-31",
    "homestead": 31575,
    "recentInterestCap": 214000,
    "source": "https://uscode.house.gov/us/usc/t11/s522/",
    "adjustmentSource": "https://www.govinfo.gov/content/pkg/FR-2025-02-04/pdf/2025-02207.pdf"
  },
  "states": {
    "AL": {
      "name": "Alabama",
      "citation": "Ala. Code § 6-10-2",
      "sources": [
        "https://treasury.alabama.gov/resources/consumer-price-index-law/",
        "https://law.justia.com/codes/alabama/title-6/chapter-10/article-1/division-1/section-6-10-2/"
      ],
      "note": "Alabama adjusts its limits in July. The adjusted amounts apply to claims starting the following April.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-03-31",
          "limit": 18800
        },
        {
          "from": "2027-04-01",
          "through": "2027-06-30",
          "limit": 20475
        }
      ],
      "land": "Is the property 160 acres or less?"
    },
    "AK": {
      "name": "Alaska",
      "citation": "Alaska Stat. § 09.38.010 and 8 AAC 95.030",
      "sources": [
        "https://www.law.cornell.edu/regulations/alaska/8-AAC-95.030",
        "https://law.justia.com/codes/alaska/title-9/chapter-38/section-09-38-010/",
        "https://public.courts.alaska.gov/web/forms/docs/civ-511.pdf"
      ],
      "note": "Your ownership percentage also limits your share of the Alaska exemption.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 72900
        }
      ],
      "prorate": true
    },
    "AZ": {
      "name": "Arizona",
      "citation": "A.R.S. § 33-1101",
      "sources": [
        "https://www.azleg.gov/ars/33/01101.htm",
        "https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm"
      ],
      "note": "One limit applies to a single person or a married couple. We calculated the annual adjustment from August CPI-U figures and rounded up to the next $100.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-12-31",
          "limit": 437600
        },
        {
          "from": "2027-01-01",
          "through": "2027-06-30",
          "limit": 452500
        }
      ]
    },
    "AR": {
      "name": "Arkansas",
      "citation": "Ark. Const. art. 9, §§ 3–5 and Ark. Code § 16-66-210",
      "sources": [
        "https://law.justia.com/codes/arkansas/title-16/subtitle-5/chapter-66/subchapter-2/section-16-66-210/"
      ],
      "note": "This estimate covers a married owner or head of household within the minimum protected acreage. Larger parcels need review.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Are you married or the head of a family, with at most ¼ acre in a city, town or village, or 80 acres elsewhere?"
    },
    "CA": {
      "name": "California",
      "citation": "Cal. Civ. Proc. Code § 704.730 and AB 2782, § 5 (Stats. 2026, ch. 640)",
      "sources": [
        "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=704.730.",
        "https://www.dir.ca.gov/oprl/cpi/entireccpi.pdf",
        "https://leginfo.legislature.ca.gov/faces/billTextClient.xhtml?bill_id=202520260AB2782",
        "https://courts.ca.gov/system/files/file/2026-summary-court-related-legislation.pdf#page=17"
      ],
      "note": "California uses the prior year’s county median for single-family homes, subject to a minimum and maximum. This estimate covers § 704 only.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-12-31",
          "limit": null,
          "kind": "countyMedian",
          "floor": 373175,
          "ceiling": 746350,
          "note": "This § 704 estimate uses the 2025 county median and the 2026 amounts stated in AB 2782. The amendment takes effect January 1, 2027. Confirm the applicable adjustment for a 2026 filing."
        },
        {
          "from": "2027-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "countyMedian",
          "floor": 385775,
          "ceiling": 771550,
          "note": "This § 704 estimate uses the 2026 county median and the June-to-June California inflation adjustment. Use the full calendar year’s sales, not a monthly price."
        }
      ]
    },
    "CO": {
      "name": "Colorado",
      "citation": "Colo. Rev. Stat. § 38-41-201",
      "sources": [
        "https://leg.colorado.gov/bills/sb22-086",
        "https://content.leg.colorado.gov/sites/default/files/images/olls/crs2024-title-38.pdf#page=690"
      ],
      "note": "A qualifying older or disabled occupant can increase this limit.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 250000,
          "higher": 350000
        }
      ],
      "enhancement": "Does an owner, an owner’s spouse or an owner’s dependent live here who is 60 or older or qualifies as disabled?"
    },
    "CT": {
      "name": "Connecticut",
      "citation": "Conn. Gen. Stat. § 52-352b",
      "sources": [
        "https://cga.ct.gov/current/PUB/chap_906.htm#sec_52-352b"
      ],
      "note": "This compares one owner’s equity with the Connecticut homestead limit.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 250000
        }
      ]
    },
    "DE": {
      "name": "Delaware",
      "citation": "10 Del. Code § 4914(c)(1)",
      "sources": [
        "https://delcode.delaware.gov/title10/c049/sc01/index.html"
      ],
      "note": "Delaware applies an aggregate limit to the principal residence in bankruptcy.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 200000
        }
      ]
    },
    "DC": {
      "name": "District of Columbia",
      "citation": "D.C. Code § 15-501",
      "sources": [
        "https://code.dccouncil.gov/us/dc/council/code/sections/15-501"
      ],
      "note": "This assumes a qualifying District householder. Mortgages and certain other liens still apply.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Do you live in D.C. and maintain this home as a householder or head of a family?"
    },
    "FL": {
      "name": "Florida",
      "citation": "Fla. Const. art. X, § 4 and Fla. Stat. ch. 222",
      "sources": [
        "https://www.flsenate.gov/laws/constitution"
      ],
      "note": "Florida limits the size and use of the parcel. Special debts and liens can still affect the home.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Is this one contiguous residential property of at most ½ acre inside a municipality or 160 acres outside one?"
    },
    "GA": {
      "name": "Georgia",
      "citation": "Ga. Code § 44-13-100(a)(1) and HB 1024 (2026)",
      "sources": [
        "https://gov.georgia.gov/document/2026-signed-legislation/hb-1024/download",
        "https://www.gamb.uscourts.gov/USCourts/news/homestead-exemption-increase-announcement"
      ],
      "note": "The higher amount requires a married debtor holding title alone. Starting July 2026 the home must also be both spouses’ primary residence.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-06-30",
          "limit": 21500,
          "spousal": 43000
        },
        {
          "from": "2026-07-01",
          "through": "2027-06-30",
          "limit": 50000,
          "spousal": 100000,
          "bothPrimary": true
        }
      ]
    },
    "HI": {
      "name": "Hawaii",
      "citation": "Haw. Rev. Stat. § 651-92",
      "sources": [
        "https://data.capitol.hawaii.gov/hrsarchive/hrs2025/Vol13_Ch0601-0676/HRS0651/HRS_0651-0092.htm",
        "https://lrb.hawaii.gov/wp-content/uploads/2026_SupplementalInfo.pdf#page=41"
      ],
      "note": "Hawaii allows one exemption per parcel. This estimate uses the individual or head-of-family and age-based amount, as applicable.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 20000,
          "higher": 30000
        }
      ],
      "enhancement": "Are you the head of a family or age 65 or older?"
    },
    "ID": {
      "name": "Idaho",
      "citation": "Idaho Code § 55-1003",
      "sources": [
        "https://legislature.idaho.gov/statutesrules/idstat/title55/t55ch10/sect55-1003/"
      ],
      "note": "This is the limit for a qualifying Idaho homestead.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 175000
        }
      ]
    },
    "IL": {
      "name": "Illinois",
      "citation": "735 Ill. Comp. Stat. 5/12-901",
      "sources": [
        "https://my.ilga.gov/legislation/ilcs/fulltext?DocName=073500050K12-901"
      ],
      "note": "A co-owner’s limit cannot exceed their percentage of the combined cap.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 50000,
          "ownershipPool": 100000
        }
      ]
    },
    "IN": {
      "name": "Indiana",
      "citation": "Ind. Code § 34-55-10-2",
      "sources": [
        "https://iar.iga.in.gov/register/20240807-IR-750240266INA?highlight=24-266"
      ],
      "note": "Indiana uses an adjusted amount for a personal or family residence.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 22750
        }
      ]
    },
    "IA": {
      "name": "Iowa",
      "citation": "Iowa Code ch. 561",
      "sources": [
        "https://www.legis.iowa.gov/docs/code/561.pdf",
        "https://www.legis.iowa.gov/docs/code/2026/561.html"
      ],
      "note": "Earlier debts, mortgages and other statutory exceptions can expose the home.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Is the home on at most ½ acre within a city plat or 40 acres elsewhere?",
      "noPriorDebt": true
    },
    "KS": {
      "name": "Kansas",
      "citation": "Kan. Const. art. 15, § 9 and Kan. Stat. § 60-2301",
      "sources": [
        "https://ksrevisor.gov/statutes/chapters/ch60/060_023_0001.html"
      ],
      "note": "Kansas limits the acreage of an occupied homestead.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Is the property at most one acre inside an incorporated town or city, or 160 acres of farming land outside one?"
    },
    "KY": {
      "name": "Kentucky",
      "citation": "Ky. Rev. Stat. § 427.060",
      "sources": [
        "https://law.justia.com/codes/kentucky/chapter-427/section-427-060/"
      ],
      "note": "Debts that predate your purchase or construction can change the result. Compare the complete exemption systems before filing.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 5000
        }
      ],
      "land": "Did all of your debts arise after you bought or built the home?"
    },
    "LA": {
      "name": "Louisiana",
      "citation": "La. Rev. Stat. § 20:1",
      "sources": [
        "https://legis.la.gov/legis/Law.aspx?d=81983"
      ],
      "note": "This uses the ordinary limit. Certain debts from catastrophic or terminal illness or injury may receive different treatment.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 35000
        }
      ],
      "land": "Is this contiguous property at most five acres in a municipality or 200 acres outside one?",
      "specialReview": {
        "label": "Do any of your debts come directly from a catastrophic or terminal illness or injury?",
        "reason": "Louisiana may protect more equity against certain medical obligations. Check uninsured costs and income before applying a limit."
      }
    },
    "ME": {
      "name": "Maine",
      "citation": "14 M.R.S. § 4422(1) and Maine Supreme Judicial Court Order JB-24-02",
      "sources": [
        "https://www.legislature.maine.gov/statutes/14/title14sec4422.html",
        "https://www.courts.maine.gov/adminorders/jb-24-02.pdf"
      ],
      "note": "The court’s adjusted amounts apply here. Age, disability, minor dependents and co-ownership affect the limit. A co-owner’s death can change the result.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-03-31",
          "limit": 94300,
          "higher": 188550,
          "ownershipPool": 188550,
          "higherPool": 282800
        }
      ],
      "enhancement": "Are you or a dependent age 60 or older, or unable to do substantial work because of a disability that has lasted or is expected to last at least 12 months or result in death?",
      "specialReview": {
        "label": "Are you trying to protect your home from a recorded lien, medical debt or a judgment for harm beyond ordinary negligence?",
        "reason": "The recording date of a lien, medical debt and some judgments can change how much equity Maine protects. Review those debts separately."
      }
    },
    "MD": {
      "name": "Maryland",
      "citation": "Md. Code, Cts. & Jud. Proc. § 11-504",
      "sources": [
        "https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=gcj&section=11-504",
        "https://mgaleg.maryland.gov/2026RS/fnotes/bil_0009/sb0939.pdf#page=1"
      ],
      "note": "From June 1, 2026, people in the same bankruptcy claiming the same property share a $125,000 limit.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-05-31",
          "limit": 31575,
          "specialReview": {
            "label": "Have you or a family member successfully claimed a bankruptcy homestead exemption on this property in the previous eight years?",
            "reason": "Check the prior claim and family relationship under Maryland’s rules for filings before June 1, 2026."
          },
          "note": "For filings before June 1, 2026, Maryland tied the limit to the federal amount and restricted repeat claims."
        },
        {
          "from": "2026-06-01",
          "through": "2027-06-30",
          "limit": 125000
        }
      ]
    },
    "MA": {
      "name": "Massachusetts",
      "citation": "Mass. Gen. Laws ch. 188",
      "sources": [
        "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleI/Chapter188/Section1",
        "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleI/Chapter188/Section2"
      ],
      "note": "A valid recorded declaration increases the automatic limit. Shared title, trusts and special declarations may change your share.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 125000,
          "higher": 1000000
        }
      ],
      "enhancement": "Do you have a valid recorded Massachusetts homestead declaration for this home?",
      "reviewShared": true
    },
    "MI": {
      "name": "Michigan",
      "citation": "Mich. Comp. Laws § 600.5451",
      "sources": [
        "https://www.michigan.gov/treasury/-/media/Project/Websites/treasury/ORTA/Economic-Reports-Notices/FY-2026/Bankruptcy-Notice_-March-2026-Signed.pdf",
        "https://www.legislature.mi.gov/Laws/MCL?objectName=MCL-600-5451"
      ],
      "note": "This uses Michigan’s bankruptcy-specific schedule.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-03-31",
          "limit": 46125,
          "higher": 69200
        },
        {
          "from": "2026-04-01",
          "through": "2027-06-30",
          "limit": 51150,
          "higher": 76725
        }
      ],
      "enhancement": "Will you or a dependent be 65 or older or disabled on the filing date?"
    },
    "MN": {
      "name": "Minnesota",
      "citation": "Minn. Stat. § 510.02",
      "sources": [
        "https://www.revisor.mn.gov/statutes/2026/cite/510.02",
        "https://www.revisor.mn.gov/statutes/2024/cite/510.02"
      ],
      "note": "Minnesota sets a single limit per homestead, including where multiple owners claim it.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-06-30",
          "limit": 510000,
          "higher": 1275000
        },
        {
          "from": "2026-07-01",
          "through": "2027-06-30",
          "limit": 540000,
          "higher": 1350000
        }
      ],
      "land": "Is the property 160 acres or less?",
      "enhancement": "Is the homestead used primarily for agriculture?"
    },
    "MS": {
      "name": "Mississippi",
      "citation": "Miss. Code § 85-3-21",
      "sources": [
        "https://law.justia.com/codes/mississippi/title-85/chapter-3/section-85-3-21/"
      ],
      "note": "This assumes you qualify as a Mississippi householder.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 75000
        }
      ],
      "land": "Is the property 160 acres or less?"
    },
    "MO": {
      "name": "Missouri",
      "citation": "Mo. Rev. Stat. § 513.475",
      "sources": [
        "https://revisor.mo.gov/main/OneSection.aspx?bid=27731&hl=&section=513.475",
        "https://revisor.mo.gov/main/OneSection.aspx?section=513.475"
      ],
      "note": "Missouri sets one combined limit for owners claiming the same home. The increase starts January 1, 2027.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-12-31",
          "limit": 15000
        },
        {
          "from": "2027-01-01",
          "through": "2027-06-30",
          "limit": 40000
        }
      ]
    },
    "MT": {
      "name": "Montana",
      "citation": "Mont. Code § 70-32-104",
      "sources": [
        "https://mca.legmt.gov/bills/mca/title_0700/chapter_0320/part_0010/section_0040/0700-0320-0010-0040.html",
        "https://revenue.mt.gov/taxes/miscellaneous/help-integrity-fee"
      ],
      "note": "Montana increases its limit by 4% each year. This estimate uses the homestead amount identified by the Department of Revenue. Co-owners receive a proportional share.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-12-31",
          "limit": 425828
        },
        {
          "from": "2027-01-01",
          "through": "2027-06-30",
          "limit": 442862
        }
      ],
      "prorate": true,
      "recorded": true
    },
    "NE": {
      "name": "Nebraska",
      "citation": "Neb. Rev. Stat. § 40-101",
      "sources": [
        "https://nebraskalegislature.gov/laws/statutes.php?statute=40-101"
      ],
      "note": "Nebraska uses different land limits inside and outside incorporated areas.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 120000
        }
      ],
      "land": "Is the property at most two contiguous lots inside an incorporated city or village, or 160 acres elsewhere?"
    },
    "NV": {
      "name": "Nevada",
      "citation": "Nev. Rev. Stat. §§ 115.010 and 115.020",
      "sources": [
        "https://www.leg.state.nv.us/nrs/nrs-115.html"
      ],
      "note": "This assumes a valid recorded declaration and ordinary title.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 605000
        }
      ],
      "recorded": true
    },
    "NH": {
      "name": "New Hampshire",
      "citation": "N.H. Rev. Stat. § 480:1",
      "sources": [
        "https://gc.nh.gov/rsa/html/XLIX/480/480-1.htm"
      ],
      "note": "This is the individual limit. Reinvestment and multiple claims may change the result.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 400000
        }
      ],
      "land": "Have you continuously used this home as your primary residence for the last 12 months?"
    },
    "NJ": {
      "name": "New Jersey",
      "citation": "New Jersey bankruptcy court guidance",
      "sources": [
        "https://www.njb.uscourts.gov/content/information-concerning-exemptions",
        "https://www.njb.uscourts.gov/sites/njb/files/09-20417Flynn.pdf#page=7"
      ],
      "note": "This comparison uses only the federal homestead exemption if you can elect it. A lawyer can also check your title and other protections.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "federalOption"
        }
      ]
    },
    "NM": {
      "name": "New Mexico",
      "citation": "N.M. Stat. § 42-10-9",
      "sources": [
        "https://law.justia.com/codes/new-mexico/chapter-42/article-10/section-42-10-9/",
        "https://nmb.uscourts.gov/sites/default/files/opinions/Reeves_MO_26-10145_entered.pdf#page=6"
      ],
      "note": "New Mexico allows a higher limit for a surviving spouse who meets both conditions.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 150000,
          "higher": 300000
        }
      ],
      "enhancement": "Did your spouse die within the two years before your claim, and would they have qualified for the exemption on this home if still alive?"
    },
    "NY": {
      "name": "New York",
      "citation": "N.Y. C.P.L.R. § 5206",
      "sources": [
        "https://www.nysenate.gov/legislation/laws/CVP/5206",
        "https://www.nysenate.gov/legislation/laws/CVP/5253",
        "https://www.dfs.ny.gov/industry_guidance/exemption_from_judgments"
      ],
      "note": "The county determines the exemption tier. These New York Department of Financial Services amounts apply through March 31, 2027.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-03-31",
          "limit": null,
          "kind": "county",
          "counties": {
            "Bronx": 204825,
            "Kings": 204825,
            "Nassau": 204825,
            "New York": 204825,
            "Putnam": 204825,
            "Queens": 204825,
            "Richmond": 204825,
            "Rockland": 204825,
            "Suffolk": 204825,
            "Westchester": 204825,
            "Albany": 170700,
            "Columbia": 170700,
            "Dutchess": 170700,
            "Orange": 170700,
            "Saratoga": 170700,
            "Ulster": 170700,
            "All other New York counties": 102400
          }
        }
      ]
    },
    "NC": {
      "name": "North Carolina",
      "citation": "N.C. Gen. Stat. § 1C-1601",
      "sources": [
        "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_1C/GS_1C-1601.html"
      ],
      "note": "The higher limit has specific age, marital status and prior ownership requirements.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 35000,
          "higher": 60000
        }
      ],
      "enhancement": "Are you unmarried, at least 65, and did you own this home with a now-deceased co-owner as tenants by the entirety or joint tenants with right of survivorship?"
    },
    "ND": {
      "name": "North Dakota",
      "citation": "N.D. Cent. Code § 47-18-01",
      "sources": [
        "https://ndlegis.gov/cencode/t47c18.pdf"
      ],
      "note": "This compares your equity after mortgages and other liens.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 150000
        }
      ]
    },
    "OH": {
      "name": "Ohio",
      "citation": "Ohio Rev. Code § 2329.66",
      "sources": [
        "https://www.ohsb.uscourts.gov/node/537"
      ],
      "note": "Ohio periodically adjusts the exemption for an interest in a residence.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 182625
        }
      ]
    },
    "OK": {
      "name": "Oklahoma",
      "citation": "Okla. Stat. tit. 31, §§ 1–2",
      "sources": [
        "https://law.justia.com/codes/oklahoma/title-31/section-31-2/"
      ],
      "note": "This estimate covers residential property only. Business use and annexed land need separate review.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Is the property used only as a home, on at most one acre in a city or town or 160 acres elsewhere?"
    },
    "OR": {
      "name": "Oregon",
      "citation": "Or. Rev. Stat. §§ 18.395, 18.398 and 18.402",
      "sources": [
        "https://www.courts.oregon.gov/Documents/Homestead-Garnishment-Exemption-Adjustments-Table.pdf",
        "https://www.oregonlegislature.gov/bills_laws/ors/ors018.html"
      ],
      "note": "Oregon adjusts the limit each July. This is an individual estimate.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-06-30",
          "limit": 154200
        },
        {
          "from": "2026-07-01",
          "through": "2027-06-30",
          "limit": 158300
        }
      ],
      "land": "Is the property one block or less in a town or city laid out in blocks and lots, or 160 acres or less elsewhere?",
      "specialReview": {
        "label": "Do you owe child support, spousal support or restitution ordered in a judgment?",
        "reason": "Oregon has separate rules for support obligations and restitution. The ordinary home exemption may overstate protection against these debts."
      }
    },
    "PA": {
      "name": "Pennsylvania",
      "citation": "Pennsylvania bankruptcy court guidance",
      "sources": [
        "https://www.paeb.uscourts.gov/sites/paeb/files/opinions/st.hill_.04-30919.exemption%20objection.wo_.pdf"
      ],
      "note": "This comparison uses only the federal homestead exemption if you can elect it. A lawyer can also check your title and other protections.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "federalOption"
        }
      ]
    },
    "RI": {
      "name": "Rhode Island",
      "citation": "R.I. Gen. Laws § 9-26-4.1",
      "sources": [
        "https://webserver.rilegislature.gov/Statutes/TITLE9/9-26/9-26-4.1.htm"
      ],
      "note": "This uses the ordinary Rhode Island limit for an owner who occupies the home.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 500000
        }
      ]
    },
    "SC": {
      "name": "South Carolina",
      "citation": "S.C. Code § 15-41-30",
      "sources": [
        "https://www.scstatehouse.gov/code/t15c041",
        "https://www.scstatehouse.gov/state_register?file=Sr50-2.pdf&first=FILE&pdf=1#page=25",
        "https://www.scstatehouse.gov/state_register?file=Sr48-2.pdf&first=FILE&pdf=1#page=14"
      ],
      "note": "South Carolina adjusted its individual and shared limits on July 1, 2026.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-06-30",
          "limit": 76125,
          "ownershipPool": 152250
        },
        {
          "from": "2026-07-01",
          "through": "2027-06-30",
          "limit": 80125,
          "ownershipPool": 160250
        }
      ]
    },
    "SD": {
      "name": "South Dakota",
      "citation": "S.D. Codified Laws ch. 43-31",
      "sources": [
        "https://sdlegislature.gov/api/Statutes/43-31.html?all=true"
      ],
      "note": "This covers an ordinary residential parcel. Mining claims need separate review.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Is the home on at most one acre within a town plat, or 160 acres elsewhere, outside mineral claims?"
    },
    "TN": {
      "name": "Tennessee",
      "citation": "Tenn. Code § 26-2-301",
      "sources": [
        "https://law.justia.com/codes/tennessee/title-26/chapter-2/part-3/section-26-2-301/"
      ],
      "note": "This assumes only one owner claims an exemption in this proceeding.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 35000
        }
      ]
    },
    "TX": {
      "name": "Texas",
      "citation": "Tex. Const. art. XVI, §§ 50–51 and Tex. Prop. Code § 41.002",
      "sources": [
        "https://statutes.capitol.texas.gov/GetStatute.aspx?Code=PR&Value=41.002"
      ],
      "note": "Urban and rural homesteads have different acreage limits. Confirm the legal classification of your land.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": null,
          "kind": "noDollarCap"
        }
      ],
      "land": "Is the home within the Texas limit of 10 contiguous urban acres, 100 rural acres for one adult, or 200 rural acres for a family?"
    },
    "UT": {
      "name": "Utah",
      "citation": "Utah Code § 78B-5-503",
      "sources": [
        "https://le.utah.gov/xcode/Title78B/Chapter5/78B-5-S503.html",
        "https://auditor.utah.gov/audit-reports/data-and-statistics/",
        "https://storage.googleapis.com/wp-media-osa/05f9756f-homestead-exemption-value-2026final.pdf",
        "https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm"
      ],
      "note": "Utah adjusts this primary residence limit each January.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-12-31",
          "limit": 53700
        },
        {
          "from": "2027-01-01",
          "through": "2027-06-30",
          "limit": 55600,
          "provisional": true,
          "note": "The 2027 Utah limit is a projection using the statutory formula and federal CPI data. Check the Utah State Auditor’s published figure before relying on it."
        }
      ],
      "land": "Is the home on no more than one acre used for the residence?"
    },
    "VT": {
      "name": "Vermont",
      "citation": "Vt. Stat. tit. 27, § 101",
      "sources": [
        "https://legislature.vermont.gov/statutes/section/27/003/00101"
      ],
      "note": "Vermont’s limit includes the home, outbuildings and land used with it.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 125000
        }
      ]
    },
    "VA": {
      "name": "Virginia",
      "citation": "Va. Code § 34-4",
      "sources": [
        "https://law.lis.virginia.gov/vacode/title34/chapter2/section34-4/"
      ],
      "note": "This includes only Virginia’s principal residence allowance. Other exemptions may be available.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-03-31",
          "limit": 50000
        }
      ]
    },
    "WA": {
      "name": "Washington",
      "citation": "Wash. Rev. Code § 6.13.030",
      "sources": [
        "https://app.leg.wa.gov/RCW/default.aspx?cite=6.13.030",
        "https://wcrer.be.uw.edu/wp-content/uploads/sites/60/2026/11/Washington-Housing-Market-Report-Q3-2026.pdf#page=17"
      ],
      "note": "Washington uses the higher of $125,000 or the prior calendar year’s county median price for a single-family home.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2026-12-31",
          "limit": null,
          "kind": "county",
          "floor": 125000,
          "counties": {
            "Adams": 330000,
            "Asotin": 322500,
            "Benton": 439900,
            "Chelan": 540000,
            "Clallam": 499950,
            "Clark": 555000,
            "Columbia": 228125,
            "Cowlitz": 399700,
            "Douglas": 485905,
            "Ferry": 199500,
            "Franklin": 422813,
            "Garfield": 229091,
            "Grant": 352000,
            "Grays Harbor": 330370,
            "Island": 609890,
            "Jefferson": 595281,
            "King": 940000,
            "Kitsap": 575281,
            "Kittitas": 480000,
            "Klickitat": 403250,
            "Lewis": 410000,
            "Lincoln": 225000,
            "Mason": 440000,
            "Okanogan": 310813,
            "Pacific": 315000,
            "Pend Oreille": 369000,
            "Pierce": 560000,
            "San Juan": 797500,
            "Skagit": 592640,
            "Skamania": 495370,
            "Snohomish": 755000,
            "Spokane": 420698,
            "Stevens": 331585,
            "Thurston": 530959,
            "Wahkiakum": 356250,
            "Walla Walla": 436750,
            "Whatcom": 620231,
            "Whitman": 334500,
            "Yakima": 354990
          },
          "note": "Washington uses the greater of $125,000 or the prior year’s county median. This estimate uses 2025 annual single-family prices from the Washington Center for Real Estate Research."
        },
        {
          "from": "2027-01-01",
          "through": "2027-06-30",
          "kind": "pendingCounty",
          "floor": 125000,
          "limit": null,
          "annualSource": "https://wcrer.be.uw.edu/housing-market-data-toolkit/annual-median-price/",
          "note": "Washington protects at least $125,000 for a qualifying home. The actual limit may be higher. This estimate does not include the 2026 annual county prices yet."
        }
      ]
    },
    "WV": {
      "name": "West Virginia",
      "citation": "W. Va. Code § 38-10-4(a)",
      "sources": [
        "https://code.wvlegislature.gov/38-10-4/"
      ],
      "note": "Qualifying West Virginia physicians may have a higher household limit for certain medical liability judgments. This is the ordinary bankruptcy allowance.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 35000
        }
      ],
      "specialReview": {
        "label": "Are you a West Virginia physician filing in part because of a medical malpractice verdict or judgment?",
        "reason": "Check licensure, the judgment and current malpractice insurance. A qualifying physician’s household limit can reach $250,000."
      }
    },
    "WI": {
      "name": "Wisconsin",
      "citation": "Wis. Stat. § 815.20",
      "sources": [
        "https://law.justia.com/codes/wisconsin/chapter-815/section-815-20/",
        "https://law.justia.com/codes/wisconsin/chapter-990/section-990-01/"
      ],
      "note": "This covers one owner’s interest in a qualifying Wisconsin home.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 75000
        }
      ],
      "land": "Is the property 40 acres or less?"
    },
    "WY": {
      "name": "Wyoming",
      "citation": "Wyo. Stat. § 1-20-101",
      "sources": [
        "https://wyoleg.gov/statutes/compress/title01.pdf#page=160"
      ],
      "note": "This compares one owner’s equity with Wyoming’s individual limit.",
      "periods": [
        {
          "from": "2026-01-01",
          "through": "2027-06-30",
          "limit": 100000
        }
      ]
    }
  }
};
