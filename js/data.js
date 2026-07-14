// Mock Video Database for GVCC Learning Portal
const COURSES = [
  {
    id: "course-1",
    title: "Mastering Advanced Frontend Development",
    category: "frontend",
    description: "Dive deep into CSS custom properties, grid layouts, fluid typography, performance optimization, and custom component design.",
    thumbnail: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60",
    instructor: "Sarah Jenkins, Principal Engineer",
    lessons: [
      {
        id: "lesson-1-1",
        title: "1. Foundations of Layout: Flexbox vs. Grid",
        duration: "09:56",
        durationSec: 596,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        description: "Explore the core layout engines of modern CSS. Learn when to leverage Flexbox for one-dimensional layouts and when CSS Grid excels for two-dimensional structure.",
        thumbnail: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=400&auto=format&fit=crop&q=60"
      },
      {
        id: "lesson-1-2",
        title: "2. Visual Storytelling: Immersive Media Elements",
        duration: "10:53",
        durationSec: 653,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        description: "Learn how to optimize video loading, customize playbacks, handle cross-device video formats, and create responsive layout blocks for modern applications.",
        thumbnail: "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=400&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "course-2",
    title: "System Design & Distributed Architectures",
    category: "system",
    description: "Learn to design large-scale microservices, understand load balancing, caching tiers, message queues, and horizontal partitioning strategies.",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=60",
    instructor: "Marcus Aurelius, Staff Architect",
    lessons: [
      {
        id: "lesson-2-1",
        title: "1. Introduction to Distributed Systems & Scalability",
        duration: "12:14",
        durationSec: 734,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
        description: "Understand horizontal vs vertical scaling, failovers, replication, load balancers, and how system reliability is measured across data centers.",
        thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=60"
      },
      {
        id: "lesson-2-2",
        title: "2. Designing a High-Throughput Video Streaming Pipe",
        duration: "00:15",
        durationSec: 15,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        description: "Case study: How to ingest, encode, slice, cache, and deliver video content to millions of concurrent viewers globally with low latency.",
        thumbnail: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "course-3",
    title: "Database Engineering & Query Performance",
    category: "database",
    description: "Master query planning, indexing mechanisms (B-Trees, LSM-Trees), locking, transactions isolation, and schema normalization optimizations.",
    thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60",
    instructor: "Dr. Evelyn Foster, Database Specialist",
    lessons: [
      {
        id: "lesson-3-1",
        title: "1. Indexing Deep Dive: B-Trees and Hash Indexing",
        duration: "00:12",
        durationSec: 12,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        description: "Explore the internal node structures of B-Trees. Learn how compound index scoping works and when database query plans fall back to full table scans.",
        thumbnail: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=400&auto=format&fit=crop&q=60"
      },
      {
        id: "lesson-3-2",
        title: "2. Transaction Isolations & Race Conditions",
        duration: "00:12",
        durationSec: 12,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        description: "Study how database locks, MVCC (Multi-Version Concurrency Control), and isolation levels (Read Committed, Serializable) protect system data consistency.",
        thumbnail: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=400&auto=format&fit=crop&q=60"
      }
    ]
  }
];
