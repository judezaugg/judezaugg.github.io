/* What is in the study. Each room is one object you can click.
   at: [left, top, width, height] in percent of the picture. */

const ROOMS = [
  {
    id: "workshop",
    at: [30.3, 56.7, 5.8, 8],
    name: "The Workshop",
    tag: "Things I've built with AI",
    object: "The typewriter",
    color: "#e0a526",
    groups: [
      {
        title: "At work: Story Inc.",
        items: [
          {
            id: "social-agent",
            title: "Social media agent",
            meta: "Story Inc. · 2026",
            what: "An agent that runs Story Inc.'s Instagram and Facebook. It plans the week, builds the finished posts, and learns from its own results, so each week's plan is shaped by what the numbers showed the week before.",
            points: [
              "It is a learning loop. Before it builds a post it writes down what it expects the post to do and why. Every Monday it pulls our Meta Business Suite exports (Instagram, Facebook, Stories and paid ads), scores those predictions against what happened, and rewrites its own strategy file.",
              "The analysis is its own code. For every post it computes interaction rate, saves, follows and shares per reach, compares each against our running baselines, breaks the results down by content type, and tracks cost per sign-up on the paid side.",
              "It plans from live inputs: it scrapes Story's live prediction markets, matches them to entertainment trade news, and scores every idea on a 14-point scorecard. Anything under 9 is dropped.",
              "It builds everything itself in Python: graphics, carousels, Stories and six-second Reels with motion and live market percentages, each checked in a phone preview. When it makes the same mistake twice, it changes its own tooling so there is no third time.",
              "The gains compound. After its analysis moved us to Reels only, Facebook views per post went from 15 to 40 up to an average of about 380, our Facebook following grew from 199 to 343 in under a month, and one Reel passed 66,000 views."
            ],
            stack: "Claude Code skills · Python (pandas, Pillow, ffmpeg) · Meta Business Suite exports · Blender"
          },
          {
            id: "project-agent",
            title: "Project and market agent",
            meta: "Story Inc. · 2026",
            what: "Turns a fan's suggestion into a finished, fact-checked project page and prediction market on Story's site, and keeps the whole catalogue clean. This is work a founder used to do by hand, for hours.",
            points: [
              "It drives the company's admin dashboard through Claude in Chrome, in my own browser session, clicking and typing the way a person would. There was no API, so I mapped the dashboard into a runbook it follows.",
              "For a project it fact-checks the draft against its sources, rewrites the summary to our editorial guide, sets release status and genres, confirms and crops director and cast headshots, and builds a 1920×1080 thumbnail from official art with the studio credit stamped on.",
              "For a market it tightens the question, sets the close date to the last moment before anyone could know the answer, writes how it will be verified from free public sources, builds answer ranges with no gaps or overlaps, confirms the trailer comes from the studio's own channel, and checks for duplicates against every live market.",
              "It audits the whole site. One sweep read 235 open markets in about five minutes with three parallel workers, then filled in missing resolve dates and categories, checked every cover image, and flagged duplicates and broken answer ranges.",
              "It prepares and people decide. It can never approve, publish, archive or delete, and it works in batches of five so every batch gets reviewed."
            ],
            stack: "Claude Code skills · Claude in Chrome · Python image tooling · a runbook mapped from screen recordings"
          },
          {
            id: "market-monitor",
            title: "Market resolvability monitor",
            meta: "Story Inc. · 2026",
            what: "Reads every open prediction market on Story and works out whether the real-world answer is now knowable, so markets get settled on time and settled right.",
            points: [
              "For each market it scrapes the question, the rules and the close date, then runs up to five live web searches through the Claude API and cross-checks what it finds across sources, including the ones the market's own rules name.",
              "Before it will call a market resolvable it restates every qualifier in the question and checks each one against the evidence: the exact title or person, domestic or global, nominated or won, announced or actually on screen, and the time window. Then it asks whether someone who predicted the opposite could reasonably dispute the result.",
              "It returns structured output: a verdict, a confidence score from 0 to 1, the outcome, the qualifier-by-qualifier check and every source link. Its latest run covered 134 markets and found 67 ready to settle.",
              "It started as a script and is now a desktop app. One tab reads a screenshot of settled markets with on-device text recognition and fuzzy-matches them off the watch list. Another finds new markets whose answer could land any day."
            ],
            stack: "Python · Claude API with web search · structured JSON output · macOS desktop app"
          }
        ]
      },
      {
        title: "On my own time",
        items: [
          {
            id: "trading-desk",
            title: "Trading desk",
            meta: "Personal · 2026",
            what: "A trading firm staffed entirely by AI agents. They research, argue, size and place trades with the money I give them, and I don't approve a single trade. It exists to find out whether disciplined process can beat the S&P 500 after every cost, including the AI's own.",
            points: [
              "Every agent has one job. A scanner and a setup hunter find ideas from written, backtested rules. A news reader scores headlines. A tracker follows insider buying in SEC filings. A bull and a bear argue each idea and put a probability on it.",
              "There is a chain of command. Every idea goes up to the risk officer, who can veto it, and then to the chief of staff, who writes the final trade card. Nothing reaches the broker without clearing every level, and no agent approves its own idea.",
              "Above all of them sits plain code that no agent can override: position and loss limits, a mandatory stop on every trade, a daily-loss breaker, and a single order gate that re-checks everything against the live account. About 200 automated tests try to break it, and one command flattens the whole account.",
              "It runs by itself on a cloud server: five trading sessions a day, stops checked every five minutes, and a Telegram message when it acts. One desk trades on paper and one trades real money.",
              "It grades itself. Every trade gets a written thesis before entry and a post-mortem after. Each agent's probabilities are scored for accuracy, vetoed ideas are played forward to see what would have happened, and a weekly review proposes rule changes, which have to go through a walk-forward backtest with fees included."
            ],
            stack: "Python · Claude (Haiku, Sonnet and Opus by task) · Alpaca and Robinhood · SQLite · Telegram · DigitalOcean"
          },
          {
            id: "diabetes-map",
            title: "Where is diabetes going undiagnosed?",
            meta: "Daentra healthcare data hackathon · December 2026 · team of three",
            what: "A hospital types its zip code and sees, on a 3D map of its own city, where adults likely have diabetes without knowing it, so it knows where to send screening.",
            points: [
              "Screening usually goes by age, sex and weight. Our premise was that how people live is a signal too. We researched which social and economic indicators track with diabetes nobody has diagnosed, and tested income, education, health insurance, employment and food stamps, along with Medicaid, household size and country of birth.",
              "We trained the model together on CDC survey data that includes real blood tests from 13,843 adults, so \"undiagnosed\" means a diabetic blood-sugar reading in someone no doctor has told. With the social and economic indicators in, it beat an age-and-sex baseline on people it had never seen.",
              "I built the product. The model's estimates are spread across a honeycomb of 200-metre cells using Census data for each neighbourhood, then draped as a heat map over Google's photorealistic 3D city with a custom shader.",
              "Click any spot and it shows the estimate and which factors push it up or down. Switches pull in current unemployment, insurance and food-stamp figures to show how the picture shifts."
            ],
            stack: "XGBoost · Shapley values · CDC NHANES and Census ACS data · Google Photorealistic 3D Tiles · three.js",
            links: [["Open the live map", "https://judezaugg.github.io/zipmap/"], ["Code on GitHub", "https://github.com/judezaugg/daentra-hackathon"]]
          },
          {
            id: "travel-journal",
            title: "3D travel journal",
            meta: "Personal · 2026",
            what: "My travel photos pinned on a 3D globe at the exact spot each was taken, each one a doorway into a 3D recreation of the place.",
            points: [
              "The world is stitched from separate sources: satellite imagery for the surface, global elevation data for real mountains and valleys, OpenStreetMap for the labels, and Google's photorealistic 3D tiles for cities, with the camera handing off between them without a seam.",
              "A parser I built reads the GPS position, altitude and compass bearing stored inside each photo, which places 71 photos from seven countries exactly where I stood.",
              "A photo can become a 3D scene three ways: a depth model turns it into a Gaussian splat, a world model builds a space you can walk through, and a panorama model paints the full 360° around it.",
              "The panoramas are held to the real geography. The code ray-traces the actual skyline and coastline around the photo's GPS point from elevation data, uses that to guide the AI, generates several versions and keeps the one that matches best. The heavy models run on cloud GPUs, because my laptop has 8 GB of memory."
            ],
            stack: "Python · MapLibre · three.js · Gaussian splatting (Apple SHARP, World Labs) · Modal cloud GPUs"
          },
          {
            id: "daily-brief",
            title: "Daily brief",
            meta: "Personal · 2026",
            what: "My own daily news show. An agent makes me a narrated, animated video of about eight minutes on the day's news in AI, the economy and world affairs, and emails it with study notes and a quiz. It is how I keep up.",
            points: [
              "Fully automated in the cloud: it researches the last day's news, cross-checks every important claim against a second source, writes a script of about twenty scenes, records the narration, renders the animation and uploads the video with nobody involved.",
              "It teaches. Each story covers what happened, the background, how the thing works and why it matters, with charts drawn from real, sourced numbers.",
              "It remembers. It reads its own previous briefs, never re-teaches a concept from the last two weeks, builds on what I have already learned, and follows up on stories that have moved.",
              "It has its own renderer: a custom animated player captured frame by frame in headless Chrome by parallel workers and stitched with ffmpeg, with the narration cut to each scene using word-level timestamps."
            ],
            stack: "Claude scheduled agent · Puppeteer · ffmpeg · text-to-speech · Google Drive and Gmail"
          },
          {
            id: "agents-course",
            title: "Hugging Face Agents Course",
            meta: "Certificate · November 2026",
            what: "Earned a certificate in Agentic AI Development."
          }
        ]
      },
      {
        title: "For fun",
        items: [
          {
            id: "himalayan-desktop",
            title: "Himalayan Desktop",
            meta: "A Mac app · 2026",
            what: "A living wallpaper for my Mac: an animated Himalayan scene behind the desktop icons, with clouds that follow the cursor.",
            points: ["A native Mac app with a menu-bar control, built with only the tools that ship with macOS.", "Works offline and pauses when it isn't visible."],
            stack: "JavaScript for Automation · WebKit · WebGL"
          },
          {
            id: "valley",
            title: "Valley of Elah",
            meta: "A 3D scene · 2026",
            what: "David and Goliath in a browser, built in Blender and three.js for a BYU class.",
            links: [["Explore the scene", "https://judezaugg.github.io/david-goliath/"]]
          },
          {
            id: "pin-drop-game",
            title: "Pin Drop",
            meta: "A map game · 2026",
            what: "Guess where my travel photos were taken.",
            links: [["Play Pin Drop", "app.html"]]
          }
        ]
      }
    ]
  },

  {
    id: "counting-house",
    at: [21.3, 53.7, 8.9, 12.1],
    name: "The Counting House",
    tag: "Internships",
    object: "The scales and ledger",
    color: "#7fa58a",
    sub: "My internships, most recent first.",
    groups: [
      {
        title: "Internships",
        items: [
          {
            id: "story-inc",
            title: "Story Inc.",
            meta: "Social Media & AI Automation Manager · Salt Lake City, UT · Dec 2025 – Present",
            points: [
              "Built AI agents and automation tools used across the company, saving the founders hours of manual work every week and improving the product experience",
              "Analyze raw Meta data (organic and paid ads) with self-built and off-the-shelf AI tools to diagnose what drives social engagement, turning findings into content tests aimed at user retention",
              "Researched and built a tiered list of 47 venture investors for the founders' fundraising and set up partnerships with film and TV content creators"
            ]
          },
          {
            id: "blue-ladder",
            title: "Blue Ladder Capital",
            meta: "Private Equity Analyst Intern (remote) · Boston, Massachusetts · Dec 2025 – Apr 2026",
            points: [
              "Screened 195 acquisition targets against firm investment criteria to build a prioritized outreach pipeline",
              "Executed cold email outreach to 100+ CEO prospects and led qualification calls to assess interest in a potential sale, escalating promising opportunities to senior dealmakers"
            ]
          },
          {
            id: "vermilion-rock",
            title: "Vermilion Rock Advisors",
            meta: "Investment Banking Analyst Intern · Salt Lake City (remote) · Sep to Dec 2025",
            points: [
              "Provided prospect research that led to arranged calls between companies and private equity groups during early-stage M&A negotiations."
            ]
          },
          {
            id: "sage-blacksmith",
            title: "Sage Blacksmith",
            meta: "Search Fund Analyst Intern (remote) · Boston, Massachusetts · Dec 2024 – May 2025",
            points: [
              "Led the expert outreach initiative for a cohort of 9 analyst interns, securing and leading calls with data center infrastructure management (DCIM) executives and industry leaders, including the CEO of a $200M-revenue company; their insights drove the fund's niche selection and acquisition targeting",
              "Performed deep-dive analyses across DCIM sub-categories using tools including Tegus, producing detailed market assessments and a prioritized acquisition target list presented weekly to the firm's CEO",
              "Selected alongside interns from institutions including Harvard and Carnegie Mellon"
            ]
          }
        ]
      }
    ]
  },

  {
    id: "atelier",
    at: [78.9, 42.8, 6.9, 36.3],
    name: "The Atelier",
    tag: "Sommet. Clothing",
    object: "The tailor's form",
    color: "#e3a99a",
    logo: ["img/sommet/logo.png", "Sommet."],
    platesAt: "cinema",
    plates: [
      ["img/sommet/jacques-cover.jpg", "Jacques Saint-Pierre, the lookbook character, in front of a domed tomb", true],
      ["img/sommet/film-elephant.jpg", "Film still: walking past an elephant on a fort road"],
      ["img/sommet/film-wall.jpg", "Film still: climbing a fort wall above the city"],
      ["img/sommet/film-arches.jpg", "Film still: walking under scalloped arches"],
      ["img/sommet/hero-desktop.jpg", "Campaign photograph: an elephant at a fort gate"],
      ["img/sommet/lookbook-cover.jpg", "The Sommet. lookbook cover", true],
      ["img/sommet/humayun.jpg", "Standing on a lawn in front of a red sandstone tomb", true],
      ["img/sommet/mughal-jacket.jpg", "The Mughal Work Jacket"],
      ["img/sommet/mughal-collar.jpg", "The embroidered collar of the Mughal Work Jacket", false, "small"]
    ],
    groups: [
      {
        title: "Sommet.",
        items: [
          {
            id: "sommet",
            title: "Sommet. Clothing",
            meta: "Co-Founder & Designer · Salt Lake City, UT · Jan 2025 – Present",
            points: [
              "Co-founded the company and took it from concept to launch, selling out the first collection; shaped brand identity, built a custom-coded Shopify site, and helped creative-direct the launch campaign",
              "Directed full product lifecycle: design, supplier sourcing, manufacturing oversight, and quality control",
              "Traveled to India to source manufacturers door-to-door in Delhi's industrial districts, securing the first production partner; later secured the current U.S. production partner"
            ],
            links: [["sommetstore.com", "https://sommetstore.com"], ["Instagram", "https://www.instagram.com/le.sommet.co/"]],
            facing: ["img/sommet/hero-logo.jpg", "Sommet. campaign photograph: walking past a painted palace gate"]
          },
          {
            id: "cinema",
            title: "The cinema",
            cinema: {
              film: "The Fantastic Travels of Jacques Saint-Pierre",
              src: "https://sommetstore.com/cdn/shop/videos/c/vp/cc80eb914db441978b997f165b7190cb/cc80eb914db441978b997f165b7190cb.HD-1080p-7.2Mbps-82662903.mp4?v=0",
              curtain: "img/sommet/curtain-sketch.png"
            }
          }
        ]
      }
    ]
  },

  {
    id: "expeditions",
    at: [2.4, 59.1, 10.9, 29.2],
    name: "Expeditions",
    tag: "Favorite places I've been",
    object: "The globe",
    color: "#7fb3b8",
    globe: true,
    pins: [
      { img: "img/globe/granada.jpg", thumb: "img/globe/granada-t.jpg", place: "Granada, Spain", when: "August 2021", lat: 37.18164, lon: -3.58377, alt: "A flamenco dancer in a red dress performing in a small whitewashed room, with two musicians behind her" },
      { img: "img/globe/costa-rica.jpg", thumb: "img/globe/costa-rica-t.jpg", place: "Costa Rica", when: "June 2022", lat: 9.95, lon: -84.45, alt: "A tree with tangled roots gripping wet rock beside a muddy river in flood, in rainforest" },
      { img: "img/globe/dolomites.jpg", thumb: "img/globe/dolomites-t.jpg", place: "Val Gardena, Dolomites, Italy", when: "July 2024", lat: 46.56674, lon: 11.7144, alt: "A wooden lookout hut on stilts with jagged Dolomite peaks behind it" },
      { img: "img/globe/tokyo.jpg", thumb: "img/globe/tokyo-t.jpg", place: "Tokyo, Japan", when: "March 2025", lat: 35.65838, lon: 139.7652, alt: "A selfie in a park with a friend making peace signs" },
      { img: "img/globe/kyrgyzstan.jpg", thumb: "img/globe/kyrgyzstan-t.jpg", place: "Kyrgyzstan", when: "June 2025", lat: 41.8, lon: 75.1, alt: "An eagle hunter on horseback holding an eagle, in a green mountain valley" },
      { img: "img/globe/nice.jpg", thumb: "img/globe/nice-t.jpg", place: "Nice, France", when: "June 2025", lat: 43.69662, lon: 7.27044, alt: "A white statue and fountain in a square with red buildings and a black and white chequered pavement" },
      { img: "img/globe/delhi.jpg", thumb: "img/globe/delhi-t.jpg", place: "Red Fort, Delhi, India", when: "July 2025", lat: 28.65636, lon: 77.24348, alt: "Carved white marble arches inside the Red Fort" },
      { img: "img/globe/manali-falls.jpg", thumb: "img/globe/manali-falls-t.jpg", place: "Manali, Himachal Pradesh, India", when: "July 2025", lat: 32.277, lon: 77.19019, alt: "A tall waterfall pouring down a rock face, with a person standing at its foot" },
      { img: "img/globe/himachal-camp.jpg", thumb: "img/globe/himachal-camp-t.jpg", place: "Himachal Pradesh, India", when: "July 2025", lat: 32.27726, lon: 77.31378, alt: "A group sitting in a tent around plates of food" },
      { img: "img/globe/hampton-court.jpg", thumb: "img/globe/hampton-court-t.jpg", place: "Hampton Court Palace, England", when: "April 2026", lat: 51.40192, lon: -0.3372, alt: "Three people standing in the gardens in front of Hampton Court Palace" },
      { img: "img/globe/coron.jpg", thumb: "img/globe/coron-t.jpg", place: "Coron, Palawan, Philippines", when: "May 2026", lat: 11.94885, lon: 120.20614, alt: "A turquoise lagoon between black limestone cliffs" },
      { img: "img/globe/palawan.jpg", thumb: "img/globe/palawan-t.jpg", place: "Rizal, Palawan, Philippines", when: "May 2026", lat: 8.83467, lon: 117.57313, alt: "Standing beside a man in a loincloth on a green lawn edged with palms" },
      { img: "img/globe/utah.jpg", thumb: "img/globe/utah-t.jpg", place: "Canyonlands, Utah", when: "June 2026", lat: 38.11775, lon: -109.77553, alt: "A campfire and sleeping bags on red slickrock under a cloudy sky" },
      { img: "img/globe/dordogne.jpg", thumb: "img/globe/dordogne-t.jpg", place: "Beynac, Dordogne, France", when: "July 2026", lat: 44.83803, lon: 1.14682, alt: "A castle on a cliff above a river, seen from the bow of a red kayak" }
    ]
  },


  {
    id: "service",
    at: [48, 34.7, 4, 13.1],
    name: "Leadership and Service",
    tag: "Things I've led",
    object: "The helmet",
    color: "#b9856a",
    groups: [
      {
        title: "Posts held",
        items: [
          {
            id: "mission",
            title: "The Church of Jesus Christ of Latter-day Saints",
            meta: "Volunteer Representative · Urdaneta, Philippines · Sep 2022 – Jun 2024",
            points: [
              "Served full-time as a missionary in Pangasinan, Philippines, in high-pressure, cross-cultural conditions, conducting daily outreach and organizing community service projects including homebuilding, land irrigation, and septic systems for families in need",
              "Appointed to lead and supervise a team of volunteers, managing their wellbeing, safety, and work efforts while personally training incoming volunteers upon arrival in the field"
            ]
          },
          {
            id: "fashion-vp",
            title: "BYU Fashion Association",
            meta: "VP & Director of Industry Relations · Provo, UT · Apr 2025 – Oct 2025",
            points: [
              "Guided industry outreach efforts as VP & Director of Industry Relations, overseeing cold outreach to global fashion brands including Nudie Jeans and Ralph Lauren to develop internship and workshop opportunities for members"
            ]
          },
          {
            id: "sage-cohort",
            title: "Sage Blacksmith",
            meta: "Search Fund Analyst Intern (remote) · Boston, Massachusetts · Dec 2024 – May 2025",
            points: [
              "Led the expert outreach initiative for a cohort of 9 analyst interns, securing and leading calls with data center infrastructure management (DCIM) executives and industry leaders, including the CEO of a $200M-revenue company; their insights drove the fund's niche selection and acquisition targeting"
            ]
          },
          {
            id: "ski-club",
            title: "Olympus High School Ski Club",
            meta: "President & Founder · Salt Lake City, UT · Oct 2019 – May 2022",
            points: [
              "Founded and grew a 200+ member ski club, securing a private screening of a Teton Gravity Research film and partnering with local ski shops and resorts to raffle donated gear and lift passes to members"
            ]
          }
        ]
      }
    ]
  },

  {
    id: "proprietor",
    at: [65.9, 56.1, 14.2, 21.7],
    name: "The Proprietor",
    tag: "About me",
    object: "The armchair",
    color: "#c98b7a",
    about: true
  },


  {
    id: "lookout",
    at: [87.8, 27.8, 11.7, 61],
    name: "The Lookout",
    tag: "Get in touch",
    object: "The telescope",
    color: "#d9b36a",
    contact: true
  }
];

const RESUME = [
  ["Education", [
    ["Brigham Young University", "Provo, UT", "Pre-Business", "Apr 2028", ["Clubs and Associations: AI in Business Society, Finance Society, Private Equity and Venture Capital Association, Fashion Association, Ski Club"]]
  ]],
  ["Experience", [
    ["Story Inc.", "Salt Lake City, UT", "Social Media & AI Automation Manager", "Dec 2025 – Present", ["Built AI agents and automation tools used across the company, saving the founders hours of manual work every week and improving the product experience", "Analyze raw Meta data (organic and paid ads) with self-built and off-the-shelf AI tools to diagnose what drives social engagement, turning findings into content tests aimed at user retention", "Researched and built a tiered list of 47 venture investors for the founders' fundraising and set up partnerships with film and TV content creators"]],
    ["Blue Ladder Capital", "Boston, Massachusetts", "Private Equity Analyst Intern (remote)", "Dec 2025 – Apr 2026", ["Screened 195 acquisition targets against firm investment criteria to build a prioritized outreach pipeline", "Executed cold email outreach to 100+ CEO prospects and led qualification calls to assess interest in a potential sale, escalating promising opportunities to senior dealmakers"]],
    ["Sage Blacksmith", "Boston, Massachusetts", "Search Fund Analyst Intern (remote)", "Dec 2024 – May 2025", ["Led the expert outreach initiative for a cohort of 9 analyst interns, securing and leading calls with data center infrastructure management (DCIM) executives and industry leaders, including the CEO of a $200M-revenue company; their insights drove the fund's niche selection and acquisition targeting", "Performed deep-dive analyses across DCIM sub-categories using tools including Tegus, producing detailed market assessments and a prioritized acquisition target list presented weekly to the firm's CEO", "Selected alongside interns from institutions including Harvard and Carnegie Mellon"]],
    ["Sommet. Clothing", "Salt Lake City, UT", "Co-Founder & Designer", "Jan 2025 – Present", ["Co-founded the company and took it from concept to launch, selling out the first collection; shaped brand identity, built a custom-coded Shopify site, and helped creative-direct the launch campaign", "Directed full product lifecycle: design, supplier sourcing, manufacturing oversight, and quality control", "Traveled to India to source manufacturers door-to-door in Delhi's industrial districts, securing the first production partner; later secured the current U.S. production partner"]],
    ["Self-Employed", "Salt Lake City, Utah", "Sneaker Reseller & Entrepreneur", "Jun 2021 – Sep 2022", ["Generated ~$50K in revenue with a ~37% profit margin by reselling limited edition sneakers, leveraging self-taught automation tools, proxies, and AWS for inventory acquisition and a competitive edge on high-demand exclusive releases", "Provided e-commerce and market trend consulting to a local sneaker shop and created educational workshops on sneaker reselling, based on analysis of market supply and demand"]]
  ]],
  ["Leadership & Service", [
    ["BYU Fashion Association", "Provo, UT", "VP & Director of Industry Relations", "Apr 2025 – Oct 2025", ["Guided industry outreach efforts as VP & Director of Industry Relations, overseeing cold outreach to global fashion brands including Nudie Jeans and Ralph Lauren to develop internship and workshop opportunities for members"]],
    ["The Church of Jesus Christ of Latter-day Saints", "Urdaneta, Philippines", "Volunteer Representative", "Sep 2022 – Jun 2024", ["Served full-time as a missionary in Pangasinan, Philippines, in high-pressure, cross-cultural conditions, conducting daily outreach and organizing community service projects including homebuilding, land irrigation, and septic systems for families in need", "Appointed to lead and supervise a team of volunteers, managing their wellbeing, safety, and work efforts while personally training incoming volunteers upon arrival in the field"]],
    ["Olympus High School Ski Club", "Salt Lake City, UT", "President & Founder", "Oct 2019 – May 2022", ["Founded and grew a 200+ member ski club, securing a private screening of a Teton Gravity Research film and partnering with local ski shops and resorts to raffle donated gear and lift passes to members"]]
  ]],
  ["Awards, Skills & Interests", [
    ["", "", "", "", ["Languages: English (Native), Tagalog (Fluent)", "Skills: AI agents & automation, AI-assisted programming, Tegus, Grata, AWS", "Awards: 2nd Place, University Growth Fund Case Competition (Utah)", "Interests: Mountaineering, entrepreneurship, DJing, travel, outdoors (skiing, hiking, fishing), tennis, fashion and design"]]
  ]]
];
