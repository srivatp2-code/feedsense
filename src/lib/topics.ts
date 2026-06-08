import type { VectorAxis } from '../types'

/**
 * Topic taxonomy. Each topic maps to a vector axis (for the interest map)
 * and carries keyword cues used by the embedding engine to tag raw articles.
 * Keep this exact + readable — the top weighted-topic list must be precise (PRD §5.3).
 */
export interface TopicDef {
  topic: string
  axis: VectorAxis
  keywords: string[]
}

export const TOPICS: TopicDef[] = [
  { topic: 'Artificial Intelligence', axis: 'Tech', keywords: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'neural', 'llm', 'model', 'gpt', 'agent', 'deep learning', 'chatbot', 'openai', 'anthropic'] },
  { topic: 'Science & Research', axis: 'Ideas', keywords: ['research', 'study', 'scientist', 'science', 'experiment', 'discovery', 'physics', 'biology', 'chemistry', 'lab', 'quantum', 'researcher'] },
  { topic: 'Future of Work', axis: 'People', keywords: ['work', 'workplace', 'job', 'career', 'remote', 'productivity', 'team', 'office', 'hiring', 'workforce', 'coworker', 'employee'] },
  { topic: 'Space Exploration', axis: 'Ideas', keywords: ['space', 'nasa', 'spacex', 'rocket', 'orbit', 'satellite', 'mars', 'moon', 'launch', 'astronaut', 'spacecraft', 'cosmos', 'galaxy', 'starship'] },
  { topic: 'Sustainable Tech', axis: 'Nature', keywords: ['sustainable', 'climate', 'green', 'carbon', 'renewable', 'solar', 'energy', 'environment', 'emission', 'clean', 'recycle', 'ecology'] },
  { topic: 'Psychology', axis: 'People', keywords: ['psychology', 'mind', 'brain', 'mental', 'behavior', 'cognitive', 'emotion', 'wellbeing', 'happiness', 'stress', 'memory'] },
  { topic: 'Design', axis: 'Culture', keywords: ['design', 'ux', 'ui', 'typography', 'product design', 'interface', 'aesthetic', 'visual', 'creative', 'architecture'] },
  { topic: 'Economics', axis: 'Society', keywords: ['economy', 'economic', 'market', 'finance', 'inflation', 'trade', 'gdp', 'investment', 'startup', 'business', 'funding', 'venture'] },
  { topic: 'Cities', axis: 'Society', keywords: ['city', 'cities', 'urban', 'transit', 'infrastructure', 'housing', 'mobility', 'neighborhood', 'street', 'planner', 'metro'] },
  { topic: 'Software', axis: 'Tech', keywords: ['software', 'code', 'developer', 'programming', 'open source', 'github', 'api', 'framework', 'database', 'web', 'javascript', 'rust', 'linux', 'kernel'] },
  { topic: 'Health', axis: 'People', keywords: ['health', 'medicine', 'medical', 'disease', 'doctor', 'patient', 'clinical', 'therapy', 'vaccine', 'nutrition', 'wellness'] },
  { topic: 'Culture', axis: 'Culture', keywords: ['culture', 'art', 'music', 'film', 'book', 'history', 'story', 'language', 'media', 'philosophy', 'tradition'] },
  { topic: 'Nature', axis: 'Nature', keywords: ['nature', 'forest', 'ocean', 'wildlife', 'ecosystem', 'animal', 'plant', 'biodiversity', 'fungi', 'river', 'species', 'soil'] },
]

export const VECTOR_AXES: VectorAxis[] = ['Ideas', 'People', 'Nature', 'Tech', 'Society', 'Culture']

export const TOPIC_BY_NAME: Record<string, TopicDef> = Object.fromEntries(
  TOPICS.map((t) => [t.topic, t]),
)

/** Stable color hint per axis for the particle map / chips. */
export const AXIS_COLOR: Record<VectorAxis, string> = {
  Ideas: '#8b5cf6',
  People: '#f0abfc',
  Nature: '#22c55e',
  Tech: '#38bdf8',
  Society: '#fb923c',
  Culture: '#a78bfa',
}
