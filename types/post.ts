/** Learning post domain type used across the /posts routes. */
export interface LearningPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  topic: string;
  /** Slug of the related agent, if any. */
  relatedAgentSlug?: string;
  linkedinUrl: string;
  publishedDate: string;
  tags: string[];
}
