import type { RawArticle } from '../types'

/**
 * Bundled seed pool. Doubles as the offline / "source down" fallback (PRD §10)
 * and guarantees the demo always renders rich per-article summaries.
 * sourceText is intentionally substantial so the extractive summarizer can
 * produce a faithful 180-220 word Reader Summary (coverage = "full").
 */
export const SEED_ARTICLES: RawArticle[] = [
  {
    id: 'seed-green-cities',
    source: 'planet_forward',
    title: 'The next green revolution: Cities that heal the planet',
    url: 'https://www.planetforward.org/',
    image:
      'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-06T09:00:00Z',
    tags: ['Sustainable Tech', 'Cities', 'Climate'],
    summary:
      'How urban design, materials, and policy are coming together to create carbon-negative cities.',
    sourceText:
      'Cities are becoming climate tools, not just climate problems. Planners, architects, and local governments are using cooler materials, urban tree canopies, wetland restoration, rooftop gardens, and low-carbon transit corridors to reduce heat, absorb stormwater, and make neighborhoods healthier. Instead of treating sustainability as one large future project, the most effective work focuses on smaller design choices that compound over time. Reflective roofs lower indoor temperatures, shaded walking routes reduce car dependence, and restored rivers protect communities from floods while creating public space. The strongest examples come from cities that connect environmental upgrades with daily life, so residents feel the benefits immediately through cleaner air, lower energy bills, safer streets, and more usable parks. The article also warns that climate design can widen inequality when green improvements raise rents or concentrate investment in already wealthy areas. Designers increasingly pair ecological goals with affordable housing and community ownership so the benefits are shared. Its central takeaway is that the next generation of climate infrastructure will look less like a single megaproject and more like thousands of visible, local interventions that make cities cooler, cleaner, and easier to live in while reducing emissions. For readers, the practical insight is simple: the best climate ideas are often the ones people notice in their routines every day.',
  },
  {
    id: 'seed-zerog-food',
    source: 'spaceflight_news',
    title: 'Inside the lab growing food in zero gravity',
    url: 'https://www.spaceflightnewsapi.net/',
    image:
      'https://images.unsplash.com/photo-1457364887197-9150188c107b?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-05T14:30:00Z',
    tags: ['Space Exploration', 'Science & Research', 'Nature'],
    summary:
      'New research from orbit could change how we feed future generations—on Earth and beyond.',
    sourceText:
      'Researchers are testing food production in extreme environments, especially space habitats where soil, gravity, water, and energy are limited. Rather than imagining futuristic farms as a distant dream, the work describes practical experiments with compact growth chambers, controlled lighting, hydroponic roots, and sensors that track plant stress in real time. The goal is not only to feed astronauts but to learn how crops behave when every input must be measured and reused. Those lessons could also matter on Earth, where drought, heat, and supply-chain shocks make resilient farming more valuable. The hardest problem is not simply growing a plant; it is building a reliable food system that works repeatedly with minimal waste, predictable nutrition, and low maintenance. Early results are promising, but researchers still need better automation, more crop variety, and stronger safeguards against disease in closed environments. The main takeaway is that space agriculture is becoming a testbed for efficient farming everywhere, turning harsh constraints into design lessons for future food systems. For a reader scanning quickly, the useful point is that space research is less about novelty and more about pressure-testing systems that could make everyday agriculture smarter, cleaner, and more dependable.',
  },
  {
    id: 'seed-ai-coworkers',
    source: 'planet_forward',
    title: 'AI coworkers: The new team members',
    url: 'https://www.technologyreview.com/',
    image:
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-06T07:15:00Z',
    tags: ['Future of Work', 'Artificial Intelligence'],
    summary:
      'How human-AI collaboration is reshaping productivity, creativity, and what work means.',
    sourceText:
      'A quiet shift is underway in how teams get work done: capable AI assistants are moving from novelty tools to everyday collaborators. Instead of replacing entire jobs, these systems increasingly take over narrow, repetitive parts of a workflow—drafting, summarizing, searching, and checking—so people can focus on judgment, relationships, and direction. Companies experimenting with AI coworkers report faster first drafts and fewer dull tasks, but they also describe new friction. Workers must learn to delegate clearly, verify outputs, and stay accountable for results the machine cannot own. The most successful teams treat AI as a junior teammate that needs supervision rather than a magic answer box. They build review steps, keep humans responsible for final decisions, and document where the tools help and where they fail. There are real risks too: over-reliance can erode skills, biased systems can quietly shape choices, and unclear ownership can blur responsibility. The article argues that the future of work will reward people who can frame problems, ask sharp questions, and combine human context with machine speed. The practical takeaway is that AI collaboration is less about automation and more about a new kind of teamwork, where the value comes from how thoughtfully people direct the tools they now share their desks with.',
  },
  {
    id: 'seed-fungi-internet',
    source: 'planet_forward',
    title: 'The underground internet: How fungi connect forests',
    url: 'https://www.nature.com/',
    image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-04T11:00:00Z',
    tags: ['Science & Research', 'Nature'],
    summary:
      'A hidden network of life that shares resources, information, and resilience.',
    sourceText:
      'Beneath the forest floor lies a vast living network of fungal threads that link trees and plants into a shared system. Through these underground connections, often called mycorrhizal networks, plants can trade sugars, water, and nutrients, and may even pass along chemical signals that warn neighbors about pests or drought. Scientists describe the system as a kind of biological internet, where older trees can support struggling seedlings and resources flow toward where they are needed. The research reshapes how we think about forests, suggesting they behave less like a collection of competing individuals and more like a cooperative community. Understanding these networks matters for conservation, because disturbing the soil or removing key trees can quietly break connections that took decades to form. Some researchers caution against overstating the findings, noting that cooperation and competition coexist and that not every claim about talking trees holds up. Still, the core insight is powerful: healthy forests depend on invisible infrastructure as much as on the trees we can see. For readers, the lasting takeaway is that resilience in nature often comes from connection, and protecting ecosystems means protecting the relationships hidden beneath the surface, not just the landscape above it.',
  },
  {
    id: 'seed-quantum-error',
    source: 'hacker_news',
    title: 'A practical milestone in quantum error correction',
    url: 'https://research.google/',
    image:
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-05T18:45:00Z',
    tags: ['Science & Research', 'Software'],
    summary:
      'Engineers demonstrate that adding more qubits can finally reduce errors instead of adding them.',
    sourceText:
      'Quantum computing has long faced a stubborn obstacle: the fragile quantum bits that power it are easily disrupted by noise, and adding more of them historically introduced more errors than it solved. A new result marks a turning point, showing that a carefully engineered array of physical qubits can be combined into a logical qubit whose error rate actually falls as the system grows. The demonstration relies on error-correcting codes that spread information across many qubits so that local mistakes can be detected and fixed without destroying the computation. While the machine is still far from solving useful real-world problems, the milestone matters because it validates the central promise of fault-tolerant quantum computing: that scale can improve reliability rather than degrade it. Researchers caution that enormous engineering challenges remain, including faster control systems, better materials, and dramatically more qubits. But the result gives the field a clearer path forward and renewed confidence that practical quantum machines are an engineering problem rather than a fundamental impossibility. For a general reader, the key point is that this is less a sudden breakthrough and more a crucial proof that the chosen strategy works, turning a theoretical hope into a measured, repeatable result.',
  },
  {
    id: 'seed-walkable-cities',
    source: 'planet_forward',
    title: 'The quiet return of the 15-minute neighborhood',
    url: 'https://www.bloomberg.com/citylab',
    image:
      'https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-03T08:20:00Z',
    tags: ['Cities', 'Sustainable Tech', 'Economics'],
    summary:
      'Cities are redesigning streets so daily needs sit within a short walk or bike ride.',
    sourceText:
      'A growing number of cities are embracing the idea that most daily needs—groceries, schools, parks, work, and healthcare—should be reachable within a short walk or bike ride. The so-called fifteen-minute neighborhood is less a rigid rule than a design philosophy aimed at cutting car dependence, reducing emissions, and making local life more convenient and social. Supporters point to lower transport costs, healthier residents, livelier high streets, and stronger small businesses when foot traffic replaces long commutes. The approach also runs into real obstacles. Retrofitting car-centered suburbs is expensive, zoning rules often separate homes from shops, and critics worry that popular walkable districts can become unaffordable, pushing out the very residents they were meant to serve. The most thoughtful projects pair walkability with affordable housing, reliable transit connections, and protected bike lanes so the benefits are broad rather than exclusive. The article frames the trend as part of a larger rethinking of how streets should serve people instead of just vehicles. Its practical takeaway is that small, repeatable changes—wider sidewalks, mixed-use blocks, safer crossings—can quietly transform how a city feels, and that convenience and sustainability are increasingly pointing in the same direction.',
  },
  {
    id: 'seed-sleep-memory',
    source: 'hacker_news',
    title: 'Why your brain rehearses the day while you sleep',
    url: 'https://www.quantamagazine.org/',
    image:
      'https://images.unsplash.com/photo-1511295742362-92c96b1cf484?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-02T20:10:00Z',
    tags: ['Psychology', 'Science & Research', 'Health'],
    summary:
      'New work on memory consolidation shows sleep replays experience to make it stick.',
    sourceText:
      'During sleep, the brain does not simply switch off; it replays fragments of the day at high speed, strengthening the connections that turn fleeting experience into durable memory. Researchers studying this process describe waves of coordinated activity between the hippocampus, which captures new events, and the cortex, which stores knowledge for the long term. These replays appear to sort which memories to keep, which to discard, and how to weave new information into what we already know. The findings help explain why a good night of sleep improves learning, problem solving, and emotional balance, and why sleep loss leaves memories fragile and moods frayed. Scientists are still debating the precise mechanisms, and much of the detailed work comes from animal studies that may not map perfectly onto humans. Even so, the broad picture is increasingly clear: sleep is an active, organizing process rather than mere rest. The practical implications are appealing and simple. Protecting sleep, spacing study over several days, and revisiting material before bed may all help knowledge settle. For readers, the takeaway is that memory is built not only while we pay attention, but quietly afterward, as the sleeping brain rehearses what mattered and lets the rest fade.',
  },
  {
    id: 'seed-open-source-maps',
    source: 'hacker_news',
    title: 'How a volunteer map quietly became critical infrastructure',
    url: 'https://www.openstreetmap.org/',
    image:
      'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-06-01T13:40:00Z',
    tags: ['Software', 'Cities', 'Culture'],
    summary:
      'A community-built world map now powers apps, logistics, and disaster response.',
    sourceText:
      'A free, community-edited map of the world that began as a hobby project has grown into infrastructure that countless companies, researchers, and emergency responders now depend on. Volunteers trace roads, label buildings, and add footpaths, transit stops, and shop locations, building a shared dataset that anyone can use and improve. Because the data is open, it powers everything from ride-hailing and delivery routing to humanitarian mapping that helps aid groups reach communities after floods and earthquakes. The project shows how distributed, voluntary effort can produce something rivaling commercial products, but it also faces familiar strains. Maintaining quality across millions of edits is hard, coverage is uneven between wealthy and underserved regions, and a small core of dedicated contributors carries an outsized share of the work. There are tensions, too, as large corporations build profitable services on volunteer labor without always giving back. The article argues that open geographic data has become a quiet public good, one whose resilience depends on funding, governance, and a healthy community rather than on any single company. Its takeaway is that some of the most important digital infrastructure is built not by corporations alone, but by people choosing to map the world together.',
  },
  {
    id: 'seed-grid-batteries',
    source: 'spaceflight_news',
    title: 'Giant batteries are reshaping the power grid faster than expected',
    url: 'https://www.iea.org/',
    image:
      'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-05-31T16:05:00Z',
    tags: ['Sustainable Tech', 'Economics', 'Future of Work'],
    summary:
      'Grid-scale storage is smoothing out renewables and changing how electricity markets work.',
    sourceText:
      'Large banks of batteries are being installed across power grids at a pace that has surprised even optimistic analysts, quietly changing how electricity is produced, stored, and sold. As wind and solar supply more energy, their output swings with the weather, and grid-scale storage helps by soaking up cheap power when generation is high and releasing it when demand peaks. This smoothing makes renewables more reliable and reduces the need to fire up expensive, polluting backup plants. Falling battery costs, supportive policy, and surging demand have combined to make storage one of the fastest-growing parts of the energy system. The shift also reshapes electricity markets, since batteries can respond in milliseconds to price signals, earning revenue by balancing supply and demand. Challenges remain: supply chains for key minerals are strained, fire safety and recycling need attention, and grids must be upgraded to handle two-way flows. Analysts caution that storage complements rather than replaces a broader clean-energy transition. Still, the direction is clear. The practical takeaway is that cheap, fast storage is becoming the flexible backbone that lets renewable power scale, turning a long-standing weakness of clean energy into a manageable engineering and market design problem.',
  },
  {
    id: 'seed-typography-web',
    source: 'hacker_news',
    title: 'The unglamorous craft behind readable interfaces',
    url: 'https://practicaltypography.com/',
    image:
      'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2026-05-30T10:25:00Z',
    tags: ['Design', 'Software', 'Culture'],
    summary:
      'Good typography is mostly invisible work that makes screens calmer and easier to read.',
    sourceText:
      'The most readable interfaces rarely call attention to their typography, and that invisibility is precisely the point. Behind a calm, easy-to-read screen sits a series of unglamorous decisions: comfortable line length, generous spacing, restrained font choices, and a clear hierarchy that guides the eye without shouting. Designers who care about reading argue that good typography is less about beautiful fonts and more about reducing friction, so people can absorb meaning without noticing the machinery. Small choices compound. Slightly larger body text, looser line height, and limited line width can transform a dense, tiring page into one people actually finish. Dark interfaces add their own challenges, since pure white text on pure black can shimmer and strain the eyes, pushing designers toward softened contrast and careful color. The article also pushes back against trends that prize novelty over legibility, warning that decorative type and cramped layouts often serve the brand more than the reader. Its central message is practical and humane: typography is a service to the person reading, not a stage for the designer. The takeaway is that the best interfaces feel effortless precisely because someone did the patient, detailed work of making words clear, calm, and comfortable to read.',
  },
]
