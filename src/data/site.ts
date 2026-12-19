export type SiteLink = {
  label: string;
  href: string;
};

export const navigation: SiteLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "Projects", href: "/projects/" },
  { label: "Blog", href: "/blog/" },
  { label: "Guestbook", href: "/guestbook/" },
  { label: "Socials", href: "/socials/" },
];

export const socialLinks = [
  { platform: "X", account: "@immalloy", href: "https://x.com/immalloy", icon: "x" },
  { platform: "YouTube", account: "@ImMalloy", href: "https://www.youtube.com/@ImMalloy", icon: "youtube" },
  { platform: "Discord", account: "immalloy.com", href: "https://discord.com/users/1560155042118500387", icon: "discord" },
  { platform: "GitHub", account: "@immalloy", href: "https://github.com/immalloy", icon: "github" },
  { platform: "GameBanana", account: "ImMalloy", href: "https://gamebanana.com/members/4686846", icon: "gamebanana" },
  { platform: "Tumblr", account: "@immalloyistaken", href: "https://www.tumblr.com/immalloyistaken", icon: "tumblr" },
] as const;

export const homepage = {
  title: "Welcome to my website!",
  description: "A little corner of the internet for my projects, artwork, interests, and experiments.",
  welcome: [
    "Hey! I'm Malloy, an artist and developer who loves working on creative projects and trying out new things.",
    "This is my little corner of the internet, where I share my projects, artwork, interests, and whatever else I'm working on.",
    "There's always something new to discover, so feel free to explore, look around, and make yourself at home.",
    "Thanks for stopping by! ♡",
  ],
} as const;

export const sections = {
  about: {
    title: "About me",
    description: "I'm Henry, known online as Malloy. I'm an artist and developer who enjoys creating in my free time.",
    intro: [
      "Hey! I'm Henry, although most people online know me as Malloy. I'm an artist and developer who enjoys making things in my free time.",
      "I love drawing, coding, making music, and working on my own projects. I'm also the creator of WeekBox and a contributor to both the Friday Night Funkin' community and the official game.",
      "Outside of my projects, I enjoy watching anime, listening to music, playing video games, and spending time with people I care about. I'm a pretty sentimental person, and I love expressing myself through my artwork and making little things for others.",
      "I'm still figuring out who I am, learning from my mistakes, and trying to become a better person. I really enjoy making others happy, especially through the things I create.",
      "I've met some wonderful people through the things I do, and I'm really grateful for the friendships and memories I've made over the years. ♡",
    ],
  },
  blog: {
    title: "Blog",
    description: "Notes, updates, and works in progress.",
    intro: "The first post is still on its way. Check back when the words are ready.",
  },
  projects: {
    title: "Projects",
    description: "Small tools and other things I've made.",
  },
  socials: {
    title: "Socials",
    description: "My profiles on X, YouTube, Discord, GitHub, GameBanana, and Tumblr.",
  },
} as const;
