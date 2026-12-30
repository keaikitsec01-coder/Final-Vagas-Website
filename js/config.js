/* =====================================================================
   VAGAS — CENTRAL SITE CONFIGURATION
   ---------------------------------------------------------------------
   This is the ONE file to edit for prices, contact details, campuses
   and other business information. Every page reads from here, so a
   change made once appears everywhere on the site.

   Rules of thumb:
   - Keep the quotes around text values.
   - Numbers (prices) have NO quotes and NO currency symbol.
   - An empty string "" means "not provided yet". The site hides the
     item or shows a clearly marked placeholder instead.
   ===================================================================== */

window.VAGAS_CONFIG = {

  /* ---------------------------------------------------------------
     BUSINESS & CONTACT DETAILS
     --------------------------------------------------------------- */
  business: {
    name: "VAGAS",
    tagline: "Student fridge rentals in Botswana",
    description:
      "VAGAS rents 50 L and 90 L bar fridges to university students in Botswana, per semester.",

    // WhatsApp number in international format, DIGITS ONLY:
    // country code (267) + number, no "+", spaces or dashes.
    // Example: "26771234567"
    // While this is empty, WhatsApp buttons still open WhatsApp with the
    // message filled in, but the student has to pick the contact.
    whatsappNumber: "26774053911",

    // How the phone number is displayed to visitors, e.g. "+267 71 234 567"
    phoneDisplay: "+267 74 053 911",

    // Business email, e.g. "hello@yourdomain.co.bw"
    email: "",

    // Operating hours shown on the Contact page, e.g. "Mon–Fri, 08:00–17:00"
    hours: "",

    // Short description of where VAGAS operates (no street address needed)
    operatingArea: "Serving students at BIUST in Palapye, Botswana",

    // Full website address once live, e.g. "https://www.vagas.co.bw"
    // (Used for structured data. Also replace YOUR-DOMAIN in the HTML
    // files, sitemap.xml and robots.txt — see README.)
    siteUrl: "",

    // Social media profile links. Leave "" to hide a network.
    social: {
      instagram: "",
      facebook: "",
      tiktok: "",
      x: ""
    }
  },

  /* ---------------------------------------------------------------
     PRICING & PACKAGES
     All VAGAS rentals are per semester. Each fridge size is a package.
     Total per semester = rental + serviceFee (the site adds them up).
     Numbers only: no quotes, no currency symbol.
     --------------------------------------------------------------- */
  pricing: {
    currencySymbol: "P",       // shown on the site, e.g. P450
    currencyCode: "BWP",       // Botswana Pula (used for search engines)
    currencyName: "Botswana Pula",
    period: "semester",        // every rental is per semester
    serviceFeeLabel: "Service fee",
    // What the service fee pays for. Shown on the price cards, the
    // comparison table, the rental form and the FAQ.
    serviceFeeCovers: ["Maintenance", "Delivery and collection", "Cleaning", "Storage"]
  },

  // Listed smallest to largest. To add a size, copy one block.
  // featured: true gives that card the dark highlighted style.
  packages: [
    {
      id: "fridge-50",
      name: "50 L Bar Fridge",
      shortName: "50 L",
      litres: 50,
      rental: 395,
      serviceFee: 55,
      summary: "Compact and budget-friendly.",
      description:
        "A compact bar fridge for drinks, snacks and the essentials. Small enough to fit easily in a res room.",
      idealFor: [
        "Keeping drinks, milk and snacks cold",
        "Smaller rooms and tighter budgets",
        "Students who mostly eat out or at the dining hall"
      ],
      // Photo shown on the price card and the rental form. Both fridge photos
      // are drawn roughly to scale, so the 50 L looks smaller than the 90 L.
      image: "assets/images/fridges/fridge-50l.jpg",
      imageAlt: "A small, cube-shaped 50 L bar fridge with its door open",
      badge: "Lowest price",
      featured: false
    },
    {
      id: "fridge-90",
      name: "90 L Bar Fridge",
      shortName: "90 L",
      litres: 90,
      rental: 495,
      serviceFee: 55,
      summary: "More room for the whole week.",
      description:
        "Extra space for groceries, meal prep and leftovers as well as drinks. A good choice if you cook for yourself.",
      idealFor: [
        "Students who cook and keep groceries",
        "Meal prep and leftovers for the week",
        "Anyone who wants more space for the semester"
      ],
      image: "assets/images/fridges/fridge-90l.jpg",
      imageAlt: "A taller 90 L bar fridge with its door open, showing a freezer compartment, two shelves and a crisper drawer",
      badge: "More space",
      featured: true
    }
  ],

  /* ---------------------------------------------------------------
     INSTITUTIONS
     status: "active"      → VAGAS serves this campus now
             "coming-soon" → shown as Coming soon
     To add a campus, copy one line and change the values.
     logo: path to the institution's logo (PNG/SVG in assets/images/campuses/),
           or "" to show no logo.
     programmes: key of a list in `programmes` below. Students at an
           institution without a list type their programme instead.
     --------------------------------------------------------------- */
  institutions: [
    { id: "biust", shortName: "BIUST", name: "Botswana International University of Science and Technology", location: "Palapye",  status: "active",      logo: "assets/images/campuses/biust.png", programmes: "biust" },
    { id: "ub",    shortName: "UB",    name: "University of Botswana",                                    location: "Gaborone", status: "coming-soon", logo: "assets/images/campuses/ub.png" },
    { id: "bac",   shortName: "BAC",   name: "Botswana Accountancy College",                              location: "Gaborone", status: "coming-soon", logo: "assets/images/campuses/bac.png" },
    { id: "buan",  shortName: "BUAN",  name: "Botswana University of Agriculture and Natural Resources",  location: "Gaborone", status: "coming-soon", logo: "assets/images/campuses/buan.png" },
    { id: "idm",   shortName: "IDM",   name: "Institute of Development Management",                       location: "",         status: "coming-soon", logo: "assets/images/campuses/idm.png" }
  ],

  /* ---------------------------------------------------------------
     ACCOMMODATION TYPES (rental form options)
     locationLabel / locationHint change the location field's wording.
     --------------------------------------------------------------- */
  accommodationTypes: [
    {
      id: "on-campus",
      label: "On campus",
      recordValue: "Oncampus",          // value written in the WhatsApp message / records
      locationLabel: "Accommodation",
      locationHint: "Your block and room, for example: Block C, room 12"
    },
    {
      id: "off-campus",
      label: "Off campus",
      recordValue: "Offcampus",
      locationLabel: "Accommodation",
      locationHint: "The area and the name of your house or complex"
    }
  ],

  /* ---------------------------------------------------------------
     LEVELS OF STUDY (rental form drop-down)
     --------------------------------------------------------------- */
  levelsOfStudy: ["100", "200", "300", "400", "500"],

  /* ---------------------------------------------------------------
     PROGRAMMES OF STUDY, per institution (rental form drop-down)
     Source: BIUST undergraduate programmes 2025/26.
     Grouped by school. Edit, add or remove programmes here.
     --------------------------------------------------------------- */
  programmes: {
    biust: [
      {
        school: "School of Earth Sciences & Engineering",
        list: [
          "BEng Chemical Engineering",
          "BEng Civil & Environmental Engineering",
          "BEng Geological Engineering",
          "BEng Materials & Metallurgical Engineering",
          "BEng Mining Engineering",
          "BSc Earth & Environmental Sciences",
          "BSc Geology"
        ]
      },
      {
        school: "School of Electrical & Mechanical Engineering",
        list: [
          "BEng Computer & Telecommunications Engineering",
          "BEng Electrical & Electronics Engineering",
          "BEng Industrial & Manufacturing Engineering",
          "BEng Mechanical & Energy Engineering",
          "BEng Mechatronics & Industrial Instrumentation Engineering"
        ]
      },
      {
        school: "School of Life Sciences",
        list: [
          "BSc Biological Sciences & Biotechnology"
        ]
      },
      {
        school: "School of Pure & Applied Sciences",
        list: [
          "BSc Computer Science & Software Engineering",
          "BSc Forensic Sciences",
          "BSc Information Systems & Data Management",
          "BSc Physics",
          "BSc Pure & Applied Chemistry",
          "BSc Pure & Applied Mathematics",
          "BSc Statistics"
        ]
      }
    ]
  },


  /* ---------------------------------------------------------------
     SITE SETTINGS
     --------------------------------------------------------------- */
  site: {
    // true  → unfinished policies show as marked placeholders (for the owner)
    // false → placeholders show a neutral public sentence instead,
    //         and the sample testimonial section is hidden
    showPlaceholderMarkers: true,

    // Pages that should NOT show the floating WhatsApp button
    hideFloatingWhatsAppOn: ["rent"]
  },

  /* ---------------------------------------------------------------
     FUTURE FEATURES (not built yet — see README "Roadmap")
     These flags exist so later versions can switch features on without
     restructuring the site. Setting them to true does nothing today.
     --------------------------------------------------------------- */
  features: {
    onlinePayments: false,
    customerAccounts: false,
    availabilityTracking: false,
    inquiryApi: "" // future: URL of a backend endpoint that stores inquiries
  }
};
