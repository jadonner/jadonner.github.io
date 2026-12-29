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

  /* One branch grows for each project. `link` may stay empty.
     Delete `sample: true` once an entry is real, and its "Sample" mark goes away. */
  projects: [
    { name: "Project one", about: "What it does and who it helps, in a line or two.", stack: "Language, framework, database", link: "", sample: true },
    { name: "Project two", about: "The problem you set out to solve, and what changed once it worked.", stack: "Language, cloud service", link: "", sample: true },
    { name: "Project three", about: "The hard part, and how you got past it.", stack: "Language, library", link: "", sample: true },
    { name: "Project four", about: "Something small you built because you wanted it to exist.", stack: "Language, tool", link: "", sample: true },
  ],

  /* Put image files in the photos folder, then set `src` to "photos/your-file.jpg".
     `alt` describes the picture for people who can't see it.
     While `src` is empty, an ink landscape stands in. */
  photos: [
    { src: "", alt: "", caption: "Sample photo one" },
    { src: "", alt: "", caption: "Sample photo two" },
    { src: "", alt: "", caption: "Sample photo three" },
    { src: "", alt: "", caption: "Sample photo four" },
    { src: "", alt: "", caption: "Sample photo five" },
  ],
};
