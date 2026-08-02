import { STAGE_ORDER } from './journeyStages';

const buildStages = (entries) =>
  STAGE_ORDER.map((id) => ({ id, ...entries[id] }));

export const profiles = [
  {
    id: 'arjun',
    name: 'Arjun Patel',
    title: 'Founder & Entrepreneur',
    image: '/profiles/boy2.png',
    quote:
      'Every great business starts with a simple question: What if I could make this better?',
    lesson:
      'Success is not about having all the answers — it is about having the courage to start and the persistence to keep going.',
    stages: buildStages({
      vision: {
        year: '2016',
        title: 'The Vision',
        intro:
          'While working at a tech company, Arjun noticed small businesses struggling with digital tools.',
        detail:
          'He saw shop owners spending hours on manual bookkeeping and losing customers because they had no online presence. That gap became his calling.',
      },
      idea: {
        year: '2016',
        title: 'The Idea',
        intro:
          'Arjun imagined a simple platform that could empower any business owner.',
        detail:
          'No coding required — just drag, drop, and launch. He sketched wireframes on napkins during lunch breaks, refining the concept night after night.',
      },
      action: {
        year: '2017',
        title: 'The Action',
        intro:
          'With savings and no team, Arjun built the first prototype in his bedroom.',
        detail:
          'He learned to code from YouTube tutorials, stayed up until 3 AM debugging, and launched a bare-bones MVP to ten local shop owners.',
      },
      challenge: {
        year: '2018',
        title: 'The Challenge',
        intro:
          'Investors said no. Money ran low. Burnout hit hard.',
        detail:
          'Three accelerator rejections, a co-founder who left, and months of zero revenue tested every ounce of his resolve — but he kept shipping.',
      },
      growth: {
        year: '2019',
        title: 'The Growth',
        intro:
          'Users loved the product. Word spread. A community formed.',
        detail:
          'Organic referrals doubled monthly sign-ups. A seed round finally closed, and the team grew from one to twelve passionate builders.',
      },
      impact: {
        year: '2024',
        title: 'The Impact',
        intro:
          'Today, Arjun\'s platform helps thousands of businesses thrive online.',
        detail:
          'From hawker stalls to boutique brands, his tools have generated millions in revenue for small business owners across the region.',
      },
    }),
  },
  {
    id: 'marcus',
    name: 'Marcus Chen',
    title: 'Tech Innovator & CEO',
    image: '/profiles/boy1.png',
    quote:
      'Innovation happens when you stop accepting "that\'s how it\'s always been done."',
    lesson:
      'The best founders listen first, build second, and never stop learning from the people they serve.',
    stages: buildStages({
      vision: {
        year: '2015',
        title: 'The Vision',
        intro:
          'Marcus watched his parents\' restaurant waste food every night while neighbours went hungry.',
        detail:
          'He dreamed of a smart system that could match surplus meals with people who needed them — technology in service of community.',
      },
      idea: {
        year: '2015',
        title: 'The Idea',
        intro:
          'A mobile app connecting restaurants with food banks in real time.',
        detail:
          'He mapped the entire supply chain on a whiteboard, identifying every friction point between kitchen surplus and hungry families.',
      },
      action: {
        year: '2016',
        title: 'The Action',
        intro:
          'Marcus coded the first version during university breaks.',
        detail:
          'He personally delivered the first fifty meals on his bicycle, gathering feedback from every restaurant owner and recipient along the way.',
      },
      challenge: {
        year: '2017',
        title: 'The Challenge',
        intro:
          'Health regulations, logistics failures, and sceptical partners nearly ended the project.',
        detail:
          'A spoiled delivery batch cost him his savings. He rebuilt the cold-chain process from scratch and earned trust one partner at a time.',
      },
      growth: {
        year: '2020',
        title: 'The Growth',
        intro:
          'Pandemic demand surged. Partnerships scaled across the city.',
        detail:
          'Major food chains signed on. Impact investors noticed. Marcus expanded operations to three cities within eighteen months.',
      },
      impact: {
        year: '2025',
        title: 'The Impact',
        intro:
          'Over 2 million meals rescued and delivered to families in need.',
        detail:
          'His platform now operates in six countries, cutting food waste by 40% for partner restaurants while feeding communities daily.',
      },
    }),
  },
  {
    id: 'sarah',
    name: 'Sarah Lim',
    title: 'Social Entrepreneur',
    image: '/profiles/girl1.png',
    quote:
      'When you build with purpose, profit and impact stop being opposites — they become partners.',
    lesson:
      'Empathy is your greatest business tool. Understand people deeply, and the right solution will reveal itself.',
    stages: buildStages({
      vision: {
        year: '2017',
        title: 'The Vision',
        intro:
          'Sarah saw talented women in rural communities with no access to global markets.',
        detail:
          'Handcrafted goods sat unsold in villages while urban consumers searched for authentic, sustainable products online.',
      },
      idea: {
        year: '2017',
        title: 'The Idea',
        intro:
          'A digital marketplace bridging artisans directly to conscious consumers.',
        detail:
          'Fair prices, transparent sourcing, and stories behind every product — she envisioned commerce that uplifted makers, not middlemen.',
      },
      action: {
        year: '2018',
        title: 'The Action',
        intro:
          'Sarah quit her corporate job and travelled to three villages to onboard the first artisans.',
        detail:
          'She photographed products on her phone, built a simple storefront, and shipped the first international order from her living room.',
      },
      challenge: {
        year: '2019',
        title: 'The Challenge',
        intro:
          'Shipping delays, quality inconsistency, and cultural barriers tested her mission.',
        detail:
          'A batch of damaged goods triggered refunds she could barely afford. She invested in training programmes and local quality hubs instead of giving up.',
      },
      growth: {
        year: '2021',
        title: 'The Growth',
        intro:
          'Featured in major media, the platform grew to 500 artisan partners.',
        detail:
          'Revenue tripled year-over-year. Sarah opened regional offices and launched a fellowship programme for young women entrepreneurs.',
      },
      impact: {
        year: '2025',
        title: 'The Impact',
        intro:
          'Over 3,000 women now earn sustainable incomes through her marketplace.',
        detail:
          'Schools and healthcare have been funded in partner villages. Sarah\'s model is now studied as a blueprint for inclusive digital commerce.',
      },
    }),
  },
];

export const getProfileById = (id) => profiles.find((p) => p.id === id);
