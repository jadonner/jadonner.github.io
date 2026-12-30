/* This is the file to edit. Everything the page lists comes from here. */
const CONTENT = {
  /* One branch grows for each of these. */
  interests: [
    { name: "Scripting", text: "I write scripts for a lot of small tasks. A lot of the time it's more work than it's worth, but I still enjoy it." },
    { name: "Hacking", text: "I've got a home lab, bunch of hacked devices, and a couple of raspberry pis running a couple different projects." },
    { name: "PC gaming", text: "I'm a big time gamer and with it comes the need for a solid home build. I built my own PC as well as a few friends' rigs." },
    { name: "Car maintenance", text: "I drive an Elantra N and like working on it. I do all my basic maintenance and fluid changes myself. So far it has a custom intake, some custom electrical work, software mods, and a few cosmetic changes." },
  ],

  /* One branch grows for each project too. `tag`, `stack` and `link` are optional, like this:
     { name: "Name", about: "What it is.", tag: "In progress", stack: "C#, SQL", link: "https://..." },
     To link words inside `about`, write [the words](https://...). */
  projects: [
    { name: "Home lab", about: "I have a home lab with ~10 TB of storage at home for my documents, family photos and apps." },
    { name: "Raspberry Pis", about: "A couple of Pi projects running around the house, including a custom Pi-hole setup that blocks ads on the whole network." },
    { name: "Music app", about: "Something I've wanted to make for a while. It's still brewing.", tag: "In progress" },
    { name: "My humble beginnings", about: "I started my software career in high school with this horrendously bad [scratch game](https://scratch.mit.edu/projects/258715044/)... great memories but PLEASE turn the volume down if you dare brave the link." }
  ],

  skills: [
    ["Education", "University at Buffalo, B.S. Computer Science, minor in Math, graduated May 2023"],
    ["Languages", "C#, SQL, Python, C, C++, Scala, JavaScript, HTML/CSS"],
    ["Platforms and data", ".NET, ASP.NET, AWS, PostgreSQL, SQL Server"],
    ["Tools", "Claude Code, Codex, Copilot, Visual Studio, IntelliJ, Git/GitHub"],
  ],

  /* The music player in the corner. `volume` is where the slider starts, from 0 to 100.
     The first song is the one showing when the page opens, and the rest are in its dropdown.
     `artist` is optional. Delete this whole entry and the player goes away. */
  music: {
    volume: 40,
    songs: [
      { src: "music/Racing Mount Pleasant - You Pt. 2.mp3", title: "You Pt. 2", artist: "Racing Mount Pleasant" },
      { src: "music/Cameron Winter - Take It With You.mp3", title: "Take It With You", artist: "Cameron Winter" },
      { src: "music/Junior Mesa - Quit Your Job, Runaway!.mp3", title: "Quit Your Job, Runaway!", artist: "Junior Mesa" },
      { src: "music/St. Eriksplan.mp3", title: "St. Eriksplan", artist: "Low Roar" },
      { src: "music/Woke up in Japan.mp3", title: "Woke up in Japan", artist: "friqtao" },
    ],
  },

  /* `src` is the full-size photo, loaded only when someone opens it.
     `web` is a smaller copy for the slideshow. Leave it out and `src` is used for both.
     `alt` describes the picture for people who can't see it. */
  photos: [
    { src: "photos/DSC_0256.JPG", web: "photos/web/DSC_0256.jpg", caption: "Northern cardinal", alt: "Bright red male cardinal on a branch against a blue sky. Why are you looking so closely at my alt captions? ಥ_ಥ" },
    { src: "photos/DSC_0065.JPG", web: "photos/web/DSC_0065.jpg", caption: "Red squirrel", alt: "Red squirrel crouched on a branch. " },
    { src: "photos/DSC_0326.JPG", web: "photos/web/DSC_0326.jpg", caption: "Raven", alt: "Raven standing on dark gravel with snow behind it, staring straight at the camera" },
    { src: "photos/DSC_0229.JPG", web: "photos/web/DSC_0229.jpg", caption: "White-tailed deer", alt: "White-tailed deer standing on grass, ears up, facing the camera" },
    { src: "photos/DSC_0261.JPG", web: "photos/web/DSC_0261.jpg", caption: "Black-capped chickadee", alt: "Chickadee on a branch with its head tilted down" },
    { src: "photos/DSC_0488.JPG", web: "photos/web/DSC_0488.jpg", caption: "Downy woodpecker", alt: "Black and white woodpecker with a red patch on its head, clinging to a tree trunk" },
    { src: "photos/DSC_0292.JPG", web: "photos/web/DSC_0292.jpg", caption: "Northern cardinal, female", alt: "Round tan cardinal with a red beak on a branch, seen head-on" },
    { src: "photos/DSC_0057.JPG", web: "photos/web/DSC_0057.jpg", caption: "Red squirrel", alt: "Red squirrel leaning out from a tree trunk along a branch" },
    { src: "photos/DSC_0086.JPG", web: "photos/web/DSC_0086.jpg", caption: "Mourning dove", alt: "Mourning dove resting on top of a wooden post" },
    { src: "photos/DSC_0026.JPG", web: "photos/web/DSC_0026.jpg", caption: "White-breasted nuthatch", alt: "Nuthatch on the side of a tree trunk, its beak pointing straight out" },
    { src: "photos/DSC_0457.JPG", web: "photos/web/DSC_0457.jpg", caption: "Raven", alt: "Raven in profile beside snow and rock" },
    { src: "photos/DSC_0068.JPG", web: "photos/web/DSC_0068.jpg", caption: "Tufted titmouse", alt: "Small gray crested bird among yellow-green leaves and thorny branches" },
    { src: "photos/DSC_0016.JPG", web: "photos/web/DSC_0016.jpg", caption: "American robin", alt: "Robin with an orange breast perched on a bare branch" },
    { src: "photos/DSC_0022.JPG", web: "photos/web/DSC_0022.jpg", caption: "Red-winged blackbird", alt: "Blackbird with a red and yellow shoulder patch, perched on a thin branch" },
    { src: "photos/DSC_0328.JPG", web: "photos/web/DSC_0328.jpg", caption: "Tufted titmouse", alt: "Gray and white titmouse standing over sunflower seeds on a wooden post" },
    { src: "photos/DSC_0044.JPG", web: "photos/web/DSC_0044.jpg", caption: "American robin", alt: "Robin standing in patchy snow and fallen leaves" },
    { src: "photos/DSC_0528.JPG", web: "photos/web/DSC_0528.jpg", caption: "Red-winged blackbird", alt: "Red-winged blackbird on a wooden railing scattered with birdseed" },
  ],
};
