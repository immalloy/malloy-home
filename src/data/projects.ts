export interface Project {
  name: string;
  url: string;
  image: string;
  imageAlt: string;
  description?: string;
}

export const projects: Project[] = [
  {
    name: "WeekBox",
    url: "https://gamebanana.com/tools/23228",
    image: "/images/projects/weekbox.jpg",
    imageAlt: "WeekBox promotional artwork with its blue microphone logo.",
  },
  {
    name: "Marnie's Midnight Mash",
    url: "https://gamebanana.com/mods/756117",
    image: "/images/projects/marnies-midnight-mash.jpg",
    imageAlt: "Marnie's Midnight Mash promotional artwork featuring Marnie.",
  },
  {
    name: "Mint Expansion",
    url: "https://gamebanana.com/mods/711293",
    image: "/images/projects/mint-expansion.jpg",
    imageAlt: "Mint Expansion title artwork.",
  },
  {
    name: "Chromakit",
    url: "https://gamebanana.com/tools/23053",
    image: "/images/projects/chromakit.jpg",
    imageAlt: "Chromakit interface for generating chromatic WAV files.",
  },
  {
    name: "Vs Memstar",
    url: "https://gamebanana.com/mods/692250",
    image: "/images/projects/vs-memstar.jpg",
    imageAlt: "Vs Memstar title artwork.",
  },
  {
    name: "Watch Out Bro",
    url: "https://gamebanana.com/mods/697423",
    image: "/images/projects/watch-out-bro.jpg",
    imageAlt: "Friday Night Funkin' gameplay artwork for Watch Out Bro.",
  },
  {
    name: "FunkinArchive",
    url: "https://funkinarchive.immalloy.com/",
    image: "/images/projects/funkinarchive.png",
    imageAlt: "Screenshot of the FunkinArchive browse page.",
  },
];
