/* This is the file to edit. Everything the page lists comes from here. */
const CONTENT = {
  /* Newest first. Dates are "YYYY-MM"; leave `end` empty for your current job. */
  jobs: [
    {
      short: "Senior",
      title: "Senior Software Engineer",
      company: "FAST Enterprises",
      stack: "C# and PostgreSQL",
      start: "2026-02",
      end: "",
      points: [
        "Technical lead for the financials workstream of the NY DMV's multi-year modernization.",
        "Mentor 4 developers, and the primary resource for financial logic, code reviews and design decisions.",
        "Translate NY Vehicle and Traffic Law into functional specs and production code, checked with analysts and DMV stakeholders before and after development.",
      ],
    },
    {
      short: "FAST",
      title: "Software Engineer",
      company: "FAST Enterprises",
      stack: "C# and PostgreSQL",
      start: "2023-09",
      end: "2026-02",
      points: [
        "Built fee, ticketing and licensing processes in a system with thousands of database tables and business objects, delivered in a phased rollout over roughly two years.",
        "Wrote automated data-fix programs that corrected hundreds of thousands of production records.",
        "Developed modular C# business objects for revenue accounting, payment processing, tax calculation and penalty assessment.",
        "Designed reports and analytical cubes, scoped solutions directly with government clients, and led demos for non-technical audiences.",
      ],
    },
    {
      short: "Papercards",
      title: "Web Developer",
      company: "Papercards.com",
      stack: "VBScript and SQL",
      start: "2022-01",
      end: "2023-09",
      points: [
        "Built and deployed live web apps used in daily order processing, in ASP.NET, .NET and VBScript.",
        "Integrated AWS, Walmart Developer Portal and BigCommerce APIs, and handled real-time troubleshooting.",
        "Built and maintained integrations with Amazon, Walmart, eBay and BigCommerce.",
      ],
    },
  ],

  skills: [
    ["Languages", "C#, SQL, Python, C, C++, Scala, JavaScript, HTML/CSS"],
    ["Platforms and data", ".NET, ASP.NET, AWS, PostgreSQL, SQL Server"],
    ["Tools", "Git/GitHub, Visual Studio, VS Code, IntelliJ, PyCharm, pgAdmin"],
    ["Education", "University at Buffalo, B.S. Computer Science, minor in Mathematics, May 2023"],
  ],

  /* PLACEHOLDERS: replace these with real projects, then delete `sample: true`.
     The "sample" labels disappear by themselves. `link` may stay empty. */
  projects: [
    {
      sample: true,
      name: "Track day log",
      about: "Records sessions, tire pressures and notes for each day at the circuit.",
      stack: "C#, PostgreSQL",
      link: "",
    },
    {
      sample: true,
      name: "Matchday planner",
      about: "Shows who is available this weekend and helps pick a starting eleven.",
      stack: "JavaScript, HTML/CSS",
      link: "",
    },
    {
      sample: true,
      name: "Garage ledger",
      about: "Keeps parts, costs and service dates for a car in one searchable place.",
      stack: "Python, SQL",
      link: "",
    },
  ],

  /* x and y place each marker on the car drawing, in percent. */
  mods: [
    { name: "Intake", x: 79, y: 36, text: "The factory intake is gone, swapped for a different one." },
    { name: "Electrical", x: 65, y: 52, text: "Some electrical work, hardwired at the fuses." },
    { name: "Cosmetics", x: 8, y: 29, text: "A few visual changes to make it my own." },
  ],

};
