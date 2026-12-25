type Project = {
  id: string;
  live?: string;
  images: [string, string, string];
};

export const projects: Project[] = [
  {
    id: "lamort",
    live: "https://anne-lamort.com/",
    images: [
      "anne-lamort-livres.webp",
      "lamort-fiche.jpg",
      "lamort-catalogues.jpg",
    ],
  },
  {
    id: "kefir",
    live: "https://numerok-paris.fr/",
    images: ["kefir1.jpg", "kefir2.png", "kefir3.png"],
  },
  {
    id: "bourbon",
    live: "https://huguesdebourbon.com/",
    images: [
      "hugues-de-bourbon.webp",
      "bourbon-fiche.jpg",
      "bourbon-expertise.jpg",
    ],
  },
  {
    id: "clairios",
    live: "https://clairios.com/",
    images: ["clairios1.png", "clairios3.png", "clairios2.png"],
  },
  {
    id: "sajinstudio",
    live: "https://studiosajin.eu/",
    images: ["sajin1.png", "sajin2.png", "sajin3.png"],
  },
  {
    id: "jffourcade",
    live: "https://www.librairie-fourcade.com/",
    images: ["jffourcade1.png", "jffourcade2.jpg", "jffourcade3.jpg"],
  },
  {
    id: "donefficace",
    images: ["DE_1.png", "DE_2.png", "DE_3.png"],
  },
  {
    id: "serious",
    live: "https://www.serious-publishing.fr/",
    images: ["serious1.png", "serious2.png", "serious4.png"],
  },
  {
    id: "codeberry",
    images: ["codeberry2.png", "codeberry3.png", "codeberry1.png"],
  },
  {
    id: "genAIbooks",
    live: "https://assist.cyrildegraeve.dev/",
    images: ["genAI1.png", "genAI2.png", "genAI3.png"],
  },
  {
    id: "homeMovies",
    live: "https://hm.cyrildegraeve.dev/",
    images: [
      "home-movies.png",
      "home-movies-search.png",
      "home-movies-countries.png",
    ],
  },
  {
    id: "lps",
    live: "https://pierre-saunier.fr/",
    images: ["PLS1.png", "PLS2.png", "PLS3.png"],
  },
];
