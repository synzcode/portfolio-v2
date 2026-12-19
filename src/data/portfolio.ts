export const profile = {
  name: 'Dave',
  role: 'Full Stack Developer',
  available: true,
  bio: 'I build clean, modular full-stack applications with an emphasis on usability, accessibility, and scalability. I enjoy turning ideas into reliable, well-structured web experiences.',
  location: 'UTC+8 (Remote)',
  timeZone: 'Asia/Manila',
  email: 'kingnorway17@gmail.com',
  github: 'https://github.com/deyvtech',
  resume: '/my-cv.pdf',
}

export const experience = [
  {
    role: 'Junior Web Developer',
    company: 'JSDigital',
    period: '2023 – Present',
    detail:
      'I build custom WordPress themes with Bootstrap and Advanced Custom Fields, maintain client sites and audit plugins, and turn Figma designs into responsive Shopify landing pages with JavaScript and REST API integrations for AJAX carts.',
  },
]

export const stack = [
  ['JavaScript', 'Interactive web applications'],
  ['React / Next.js', 'React interfaces and full-stack web apps'],
  ['Node.js', 'Server-side JavaScript'],
  ['Express.js', 'Web APIs'],
  ['Tailwind CSS', 'Responsive interfaces'],
  ['MongoDB', 'Document databases'],
  ['PostgreSQL', 'Relational databases'],
  ['WordPress', 'Custom themes and content management'],
  ['Shopify', 'Liquid templates and storefronts'],
] as const

export const projects = [
  {
    name: 'FS Deluxe Ecommerce',
    category: 'Ecommerce management',
    art: '/art/board.webp',
    description:
      'A centralized control center for merchants to track inventory, process orders, and review sales analytics.',
    tools: ['JavaScript', 'React / Next.js', 'Node.js', 'Tailwind CSS', 'PostgreSQL'],
    repoUrl: 'https://github.com/deyvtech/pern-ecommerce.git',
  },
  {
    name: 'ByteHive',
    category: 'Community Q&A',
    art: '/art/orbit.webp',
    description:
      'A full-stack Q&A platform with a community forum, personalized dashboards, a reputation system, and real-time content delivery.',
    tools: ['React / Next.js', 'Tailwind CSS', 'MongoDB'],
    url: 'https://byte-hive.vercel.app/',
    repoUrl: 'https://github.com/deyvtech/ByteHive.git',
  },
  {
    name: 'YT_Clone',
    category: 'Video platform',
    art: '/art/pulse.webp',
    description: 'A YouTube-inspired media hub for browsing and watching videos.',
    tools: ['JavaScript', 'React / Next.js', 'Tailwind CSS'],
    url: 'https://youtube-clone-eta-kohl.vercel.app/',
    repoUrl: 'https://github.com/deyvtech/Youtube-Clone.git',
  },
  {
    name: 'WordPress_Build',
    category: 'Custom WordPress theme',
    art: '/art/recall.webp',
    description:
      'A custom WordPress theme built from high-fidelity Figma designs, with responsive layouts and CSS tailored to the mockups.',
    tools: ['WordPress'],
  },
  {
    name: 'Custom_Shopify_Build',
    category: 'Shopify landing pages',
    art: '/art/prism.webp',
    description:
      'Custom Shopify landing pages built from Figma mockups using Liquid, HTML, CSS, and JavaScript, with particular attention to mobile shopping.',
    tools: ['Shopify'],
  },
]

export const specialties = [
  {
    name: 'Full-Stack Development',
    text: 'I build interfaces and the underlying data flows for apps like merchant dashboards and community forums.',
    project: 0,
  },
  {
    name: 'WordPress Development',
    text: 'I translate Figma designs into responsive WordPress themes and use Advanced Custom Fields to give clients control over their content.',
    project: 3,
  },
  {
    name: 'Shopify Development',
    text: 'I build custom storefront sections and landing pages with Liquid and use JavaScript and REST APIs for features such as AJAX carts.',
    project: 4,
  },
]
