import { Post } from '@/features/posts/post.types'

const TITLES = [
  'Introduction to Modern Architecture',
  'The Future of Electric Vehicles',
  'Understanding Machine Learning Basics',
  'The History of the Roman Empire',
  'Building Modern Web Applications',
  'Adventures in Southeast Asia',
  'Introduction to Quantum Physics',
  'Mastering React and TypeScript',
  'The Joy of Urban Gardening',
  'Financial Planning for the Future',
  'Understanding Climate Change',
  'The Psychology of Decision Making',
  'Sustainable Architecture Trends',
  'The Rise of Artificial Intelligence',
  'The Art of Minimalist Living',
  'Deep Dive into Microservices',
  'The Science of Sleep',
  'Exploring Ancient Civilizations',
  'Modern Photography Techniques',
  'The Future of Remote Work',
  'Nutrition and Mental Health',
  'Blockchain Technology Explained',
  'The Evolution of Social Media',
  'Principles of Good Design',
  'The Power of Habit',
  'Cloud Computing Fundamentals',
  'The Art of Negotiation',
  'Data Visualization Best Practices',
  'Cybersecurity for Developers',
  'Open Source Contribution Guide',
]

const BODIES = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.',
  'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio, et tempus feugiat. Donec eu purus ac purus molestie tempor sed nec arcu. Aliquam erat volutpat.',
  'Vivamus magna. Cras in mi at felis aliquet congue. Ut a est eget ligula molestie gravida. Curabitur massa. Donec eleifend libero at lobortis mollis.',
  'Proin nec augue. Eros Duis vulputate elit in elit. Quisque sit amet est et sapien ullamcorper pharetra. Vestibulum erat wisi, condimentum sed.',
]

const TAG_SETS: string[][] = [
  ['history', 'american'],
  ['french', 'history'],
  ['fiction', 'english'],
  ['technology', 'english'],
  ['tech', 'code'],
  ['science', 'fiction'],
  ['mystery', 'crime'],
  ['travel', 'adventure'],
  ['food', 'recipe'],
  ['sports', 'fitness'],
]

export const MOCK_POSTS: Post[] = Array.from({ length: 30 }, (_, i) => {
  const index = i + 1
  return {
    id: index,
    userId: (i % 6) + 1,
    title: TITLES[i % TITLES.length],
    body: BODIES[i % BODIES.length],
    tags: TAG_SETS[i % TAG_SETS.length],
    reactions: {
      likes: (index * 13) % 200,
      dislikes: (index * 5) % 30,
    },
    views: ((index * 47) % 5000) + 100,
  }
})
