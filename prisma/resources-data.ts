// Seed data for the homepage resource library.
// Every URL comes from the original list; descriptions are editable in /admin/resources.

export type LinkKind = "WEBSITE" | "YOUTUBE" | "PLAYLIST" | "ARTICLE" | "BLOG" | "HUB";

export type SeedSource = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  logoUrl: string;
  logoIsArt: boolean;
  accent: string;
  topics: string[];
  links: { label: string; url: string; kind: LinkKind; description: string }[];
};

export const SOURCES: SeedSource[] = [
  {
    name: "Salesforce Ben",
    slug: "salesforce-ben",
    tagline: "Independent news, careers and how-tos",
    description:
      "One of the most widely read independent publications in the Salesforce ecosystem. Daily news, release coverage, admin and developer tutorials, career advice and certification guides, plus a video channel.",
    logoUrl: "/logos/salesforce-ben.png",
    logoIsArt: false,
    accent: "#6d28d9",
    topics: ["Agentforce & AI", "Admin", "Marketing", "Community"],
    links: [
      {
        label: "Website",
        url: "https://www.salesforceben.com/",
        kind: "WEBSITE",
        description: "News, tutorials, career guidance and certification advice for the whole ecosystem.",
      },
      {
        label: "YouTube channel",
        url: "https://www.youtube.com/@SalesforceBen",
        kind: "YOUTUBE",
        description: "Video walkthroughs, interviews and explainers from the Salesforce Ben team.",
      },
      {
        label: "Master Agentforce for free",
        url: "https://www.salesforceben.com/master-agentforce-free-training-resources-certifications-and-hands-on-guides/",
        kind: "ARTICLE",
        description: "A curated roundup of free Agentforce training, certifications and hands-on guides.",
      },
      {
        label: "5 free Marketing Cloud resources",
        url: "https://www.salesforceben.com/free-salesforce-marketing-cloud-learning-resources/",
        kind: "ARTICLE",
        description: "Five free ways to start learning Salesforce Marketing Cloud.",
      },
    ],
  },
  {
    name: "Agentforce NOW",
    slug: "agentforce-now",
    tagline: "Salesforce Developers live series",
    description:
      "Salesforce's developer-facing series on building with Agentforce: live coding sessions, community Q&A panels, and the Salesforce Developers hub with documentation, APIs and Trailhead.",
    logoUrl: "/logos/agentforce-now.png",
    logoIsArt: false,
    accent: "#0ea5e9",
    topics: ["Agentforce & AI", "Developer"],
    links: [
      {
        label: "codeLive playlist",
        url: "http://www.youtube.com/playlist?list=PLgIMQe2PKPSKAIMyT3enmEetcnVEszTJL",
        kind: "PLAYLIST",
        description: "Hands-on live coding sessions building agents on the Salesforce platform.",
      },
      {
        label: "AMA playlist",
        url: "http://www.youtube.com/playlist?list=PLgIMQe2PKPSJXpEtKp7fyvfhlLYDrGk86",
        kind: "PLAYLIST",
        description: "Ask-me-anything sessions where product and engineering experts answer community questions.",
      },
      {
        label: "Salesforce Developers hub",
        url: "https://developer.salesforce.com/",
        kind: "HUB",
        description: "Documentation, APIs, SDKs, blogs and learning paths for Salesforce developers.",
      },
    ],
  },
  {
    name: "Slack School",
    slug: "slack-school",
    tagline: "Learn Slack by watching",
    description:
      "A YouTube playlist of lessons on getting more out of Slack: channels, workflows, automation and collaboration habits that make a workspace work.",
    logoUrl: "/logos/slack-school.svg",
    logoIsArt: true,
    accent: "#e01e5a",
    topics: ["Slack"],
    links: [
      {
        label: "Slack School playlist",
        url: "http://www.youtube.com/playlist?list=PLWlXaxtQ7fUYEpUNFQcPluZ6jHb1mhECV",
        kind: "PLAYLIST",
        description: "The full Slack School video series, from basics to workflow automation.",
      },
    ],
  },
  {
    name: "Code With Sally",
    slug: "code-with-sally",
    tagline: "Approachable developer tutorials",
    description:
      "Sally Elghoul, a Salesforce MVP, teaches Salesforce development in a friendly, step-by-step style. Includes a playlist on Agentforce Vibes, the AI-assisted way to build on the platform.",
    logoUrl: "/logos/code-with-sally.png",
    logoIsArt: false,
    accent: "#06b6d4",
    topics: ["Developer", "Agentforce & AI"],
    links: [
      {
        label: "Website",
        url: "https://codewithsally.com/",
        kind: "WEBSITE",
        description: "Tutorials, courses and resources for learning Salesforce development.",
      },
      {
        label: "YouTube channel",
        url: "https://www.youtube.com/@CodeWithSally",
        kind: "YOUTUBE",
        description: "Video lessons on Salesforce coding, tools and career growth.",
      },
      {
        label: "Agentforce Vibes playlist",
        url: "http://www.youtube.com/playlist?list=PLeevJTFuNoIRv3JXdO004AJu9wbGUEDRn",
        kind: "PLAYLIST",
        description: "Walkthroughs of Agentforce Vibes for AI-assisted Salesforce development.",
      },
    ],
  },
  {
    name: "Salesforce Admins",
    slug: "salesforce-admins",
    tagline: "Kate Clicks Through It and more",
    description:
      "The official home for Salesforce admins: the Admins hub and blog, plus two video series. Kate Clicks Through It walks through features click by click, and How I Solved It shows real problems solved.",
    logoUrl: "/logos/salesforce-admins.svg",
    logoIsArt: true,
    accent: "#2563eb",
    topics: ["Admin"],
    links: [
      {
        label: "Admins hub",
        url: "https://admin.salesforce.com/",
        kind: "HUB",
        description: "Guides, podcasts, events and community resources for Salesforce admins.",
      },
      {
        label: "Admins blog",
        url: "https://admin.salesforce.com/blog",
        kind: "BLOG",
        description: "Release highlights, how-tos and career stories from the admin community.",
      },
      {
        label: "Kate Clicks Through It",
        url: "http://www.youtube.com/playlist?list=PLrC_ei2_Pv0GlwxOqMYtNhInzBEQrGv2q",
        kind: "PLAYLIST",
        description: "Click-by-click video walkthroughs of Salesforce features.",
      },
      {
        label: "How I Solved It",
        url: "http://www.youtube.com/playlist?list=PLrC_ei2_Pv0HmlK-nmLkKnyiIe7bSWWLH",
        kind: "PLAYLIST",
        description: "Short videos that take a real admin problem and show how it was solved.",
      },
    ],
  },
  {
    name: "Salesforce Architects",
    slug: "salesforce-architects",
    tagline: "Architecture guidance and livestreams",
    description:
      "Reference architectures, decision guides and engineering deep dives for people designing on Salesforce, plus a livestream series and a YouTube channel for architects.",
    logoUrl: "/logos/salesforce-architects.svg",
    logoIsArt: true,
    accent: "#0f766e",
    topics: ["Architecture"],
    links: [
      {
        label: "Architecture blog",
        url: "https://www.salesforce.com/blog/category/architects/",
        kind: "BLOG",
        description: "Articles on architecture patterns, trade-offs and guidance for architects.",
      },
      {
        label: "Salesforce Engineering: architecture",
        url: "https://engineering.salesforce.com/category/architecture/",
        kind: "BLOG",
        description: "Salesforce engineers explain how the platform itself is built and scaled.",
      },
      {
        label: "Think Like an Architect",
        url: "https://www.salesforce.com/blog/think-like-an-architect/",
        kind: "ARTICLE",
        description: "Introduction to a livestream series on architectural thinking and decisions.",
      },
      {
        label: "Architects on YouTube",
        url: "https://www.youtube.com/@SalesforceArchitects",
        kind: "YOUTUBE",
        description: "Talks, livestreams and walkthroughs aimed at technical architects.",
      },
    ],
  },
  {
    name: "RAD Women Code",
    slug: "rad-women-code",
    tagline: "Learn to code on Salesforce",
    description:
      "Training and community built around helping women learn to code on Salesforce, with courses and services to move from beginner to working developer.",
    logoUrl: "/logos/rad-women-code.png",
    logoIsArt: false,
    accent: "#f59e0b",
    topics: ["Developer", "Community"],
    links: [
      {
        label: "Website",
        url: "https://radwomen.org/",
        kind: "WEBSITE",
        description: "About RAD Women and how to get involved.",
      },
      {
        label: "Courses and services",
        url: "https://radwomen.org/services/",
        kind: "HUB",
        description: "Course catalogue and services for learners.",
      },
    ],
  },
  {
    name: "Coding With The Force",
    slug: "coding-with-the-force",
    tagline: "Apex, LWC and integrations",
    description:
      "Developer-focused tutorials in blog and video form, covering Apex, Lightning Web Components and integration patterns, with channel playlists that let you follow a topic end to end.",
    logoUrl: "/logos/coding-with-the-force.png",
    logoIsArt: false,
    accent: "#38bdf8",
    topics: ["Developer"],
    links: [
      {
        label: "Website",
        url: "https://codingwiththeforce.com/",
        kind: "WEBSITE",
        description: "Written tutorials and guides for Salesforce developers.",
      },
      {
        label: "YouTube channel",
        url: "https://www.youtube.com/@CodingWithTheForce",
        kind: "YOUTUBE",
        description: "The main channel with developer walkthroughs and deep dives.",
      },
      {
        label: "Playlists",
        url: "https://www.youtube.com/c/CodingWithTheForce/playlists",
        kind: "PLAYLIST",
        description: "Every playlist, organised by topic, for working through a subject in order.",
      },
    ],
  },
  {
    name: "Infallible Techie",
    slug: "infallible-techie",
    tagline: "Quick practical Salesforce answers",
    description:
      "A long-running blog and channel full of short, practical how-tos and troubleshooting answers across Salesforce admin, development and integrations.",
    logoUrl: "/logos/infallible-techie.svg",
    logoIsArt: true,
    accent: "#e50914",
    topics: ["Admin", "Developer"],
    links: [
      {
        label: "Website",
        url: "https://www.infallibletechie.com/",
        kind: "WEBSITE",
        description: "Searchable archive of concise Salesforce how-to posts.",
      },
      {
        label: "YouTube channel",
        url: "https://www.youtube.com/@Infallible-Techie",
        kind: "YOUTUBE",
        description: "Short video demos that go with the blog's tutorials.",
      },
    ],
  },
  {
    name: "Salesforce Bolt",
    slug: "salesforce-bolt",
    tagline: "Step-by-step Salesforce tutorials",
    description:
      "Tutorials for learning Salesforce step by step, from admin fundamentals into development, with a tutorials hub that indexes everything by topic and a companion YouTube channel.",
    logoUrl: "/logos/salesforce-bolt.svg",
    logoIsArt: true,
    accent: "#f97316",
    topics: ["Admin", "Developer"],
    links: [
      {
        label: "Website",
        url: "https://www.salesforcebolt.com/",
        kind: "WEBSITE",
        description: "The main blog with Salesforce tutorials and guides.",
      },
      {
        label: "Tutorials hub",
        url: "https://www.salesforcebolt.com/p/tutorials.html",
        kind: "HUB",
        description: "An organised index of all tutorials by topic.",
      },
      {
        label: "YouTube channel",
        url: "https://www.youtube.com/@SalesforceBolt",
        kind: "YOUTUBE",
        description: "Video versions of the tutorials.",
      },
    ],
  },
  {
    name: "Google AI Studio",
    slug: "google-ai-studio",
    tagline: "Official Gemini AI tools and workspace",
    description:
      "Google's official AI development platform featuring free browser-based tools for testing Gemini models, multimodal prompts, API key generation, and accessing enterprise AI agents. Includes Antigravity for agentic coding and NotebookLM for AI-assisted research.",
    logoUrl: "/logos/google-ai.svg",
    logoIsArt: true,
    accent: "#4285F4",
    topics: ["AI & ML", "Developer"],
    links: [
      {
        label: "Grow with Google: AI Professional Certificate Hub",
        url: "https://grow.google/ai-professional/",
        kind: "HUB",
        description: "Official syllabus overview covering all 7–8 core modules and 20+ portfolio activities.",
      },
      {
        label: "Coursera: Google AI Professional Certificate",
        url: "https://www.coursera.org/professional-certificates/google-ai",
        kind: "HUB",
        description: "Main enrollment portal with Financial Aid options and free module previews.",
      },
      {
        label: "Google AI Learn Skills Portal",
        url: "https://ai.google/learn-ai-skills/",
        kind: "HUB",
        description: "Central directory for Google's no-charge AI training, workshops, and badges.",
      },
      {
        label: "Google AI Studio",
        url: "https://aistudio.google.com/",
        kind: "WEBSITE",
        description: "Free browser-based developer workbench for testing Gemini models and generating API keys.",
      },
      {
        label: "NotebookLM / Gemini Notebook",
        url: "https://notebooklm.google.com/",
        kind: "WEBSITE",
        description: "Free tier with 100 notebooks, AI-assisted research, and Audio/Video Overviews.",
      },
      {
        label: "Google Gemini Web App",
        url: "https://gemini.google.com/",
        kind: "WEBSITE",
        description: "Free consumer workspace for prompting, Deep Research, and creating Gems.",
      },
      {
        label: "Google Antigravity Platform",
        url: "https://antigravity.google/",
        kind: "WEBSITE",
        description: "Free agent-first development platform for orchestrating autonomous coding agents.",
      },
      {
        label: "Google Antigravity Documentation",
        url: "https://antigravity.google/docs",
        kind: "HUB",
        description: "Reference guides for multi-agent workspaces and plugins including robotics.",
      },
      {
        label: "Google Antigravity YouTube Channel",
        url: "https://www.youtube.com/@googleantigravity",
        kind: "YOUTUBE",
        description: "Official video walkthroughs of agentic coding workflows.",
      },
      {
        label: "Gemini CLI Official GitHub Repository",
        url: "https://github.com/google-gemini/gemini-cli",
        kind: "WEBSITE",
        description: "Open-source terminal AI agent updated continuously through November 2026.",
      },
      {
        label: "Gemini API CLI Official GitHub",
        url: "https://github.com/google-gemini/gemini-api-cli",
        kind: "WEBSITE",
        description: "Lightweight command-line interface for interacting with the Gemini API.",
      },
      {
        label: "Google Cloud AI & ML Documentation",
        url: "https://docs.cloud.google.com/docs/ai-ml",
        kind: "HUB",
        description: "Official technical reference for Gemini Enterprise Agent Platform.",
      },
    ],
  },
  {
    name: "Google Skills",
    slug: "google-skills",
    tagline: "Free AI courses and digital skill badges",
    description:
      "Google's official free learning platform with 35+ free monthly lab credits, 80+ shareable digital skill badges, and comprehensive learning paths covering Generative AI, Gemini, Vertex AI, and agent development.",
    logoUrl: "/logos/google-skills.svg",
    logoIsArt: true,
    accent: "#EA4335",
    topics: ["AI & ML", "Learning"],
    links: [
      {
        label: "Google Skills Catalog & Learning Paths",
        url: "https://www.skills.google/paths",
        kind: "HUB",
        description: "Free AI/ML learning paths and the no-cost Gemini Agent Ready (GEAR) program.",
      },
      {
        label: "Digital Skill Badges Directory",
        url: "https://www.skills.google/credentials/skill_badge",
        kind: "HUB",
        description: "80+ free shareable Credly-backed skill badges in AI and Cloud.",
      },
      {
        label: "Beginner: Introduction to Generative AI",
        url: "https://www.skills.google/paths/118",
        kind: "ARTICLE",
        description: "Complete foundational learning path with Generative AI Fundamentals badge.",
      },
      {
        label: "Introduction to Generative AI (Course 536)",
        url: "https://www.skills.google/course_templates/536",
        kind: "ARTICLE",
        description: "45-minute microlearning course with free completion badge.",
      },
      {
        label: "Introduction to the Gemini App (Course 1874)",
        url: "https://www.skills.google/paths/249/course_templates/1874",
        kind: "ARTICLE",
        description: "Integrating Gemini into daily Google Workspace workflows.",
      },
      {
        label: "AI Boost Bootcamp: How to Use Gemini at Work 101",
        url: "https://www.skills.google/course_templates/1674",
        kind: "ARTICLE",
        description: "July 2026 update on prompting, Gemini Notebook, Workspace automation and agents.",
      },
      {
        label: "Introduction to AI and Machine Learning on Google Cloud",
        url: "https://www.skills.google/paths/8/course_templates/593",
        kind: "ARTICLE",
        description: "Data-to-AI lifecycle, Agent Studio prototyping, and Natural Language APIs.",
      },
      {
        label: "Introduction to Vertex AI Studio (Course 552)",
        url: "https://www.skills.google/course_templates/552",
        kind: "ARTICLE",
        description: "Prompt engineering, idea-to-app workflows, and model tuning.",
      },
      {
        label: "Explore Generative AI in Agent Platform (Course 959)",
        url: "https://www.skills.google/course_templates/959",
        kind: "ARTICLE",
        description: "August 2026 update on Gen AI SDK, multimodality, and function calling.",
      },
      {
        label: "Design Industry-Specific Structured Prompts",
        url: "https://www.skills.google/focuses/165079?parent=catalog",
        kind: "ARTICLE",
        description: "September 2026 hands-on lab for structured prompt engineering.",
      },
      {
        label: "Kaggle: 5-Day Gen AI Intensive Course",
        url: "https://www.kaggle.com/learn-guide/5-day-genai",
        kind: "ARTICLE",
        description: "2026 self-paced course on LLMs, embeddings, RAG, agents, and vibe coding.",
      },
      {
        label: "Great Learning: Free Google AI Courses",
        url: "https://www.mygreatlearning.com/google/free-courses",
        kind: "ARTICLE",
        description: "Nine free 2026 beginner modules covering Google AI Studio and Workspace.",
      },
    ],
  },
  {
    name: "Google Codelabs",
    slug: "google-codelabs",
    tagline: "Hands-on guided tutorials and labs",
    description:
      "Official Google hands-on codelabs from July–November 2026 covering AI agents, Gemini development, Antigravity, agentic coding workflows, and deployment patterns with free credits.",
    logoUrl: "/logos/google-codelabs.svg",
    logoIsArt: true,
    accent: "#FBBC04",
    topics: ["AI & ML", "Developer"],
    links: [
      {
        label: "Cloud & AI Train the Trainer 2026 Hub",
        url: "https://codelabs.developers.google.com/cloudaittt2026",
        kind: "HUB",
        description: "Master index of 2026 hands-on AI, Gemini CLI, and Antigravity labs.",
      },
      {
        label: "Getting Started with Google Antigravity",
        url: "https://codelabs.developers.google.com/getting-started-google-antigravity",
        kind: "ARTICLE",
        description: "October 2026 step-by-step setup guide for Antigravity 2.0 and IDE.",
      },
      {
        label: "Building with Google Antigravity",
        url: "https://codelabs.developers.google.com/building-with-google-antigravity",
        kind: "ARTICLE",
        description: "Hands-on tutorial using AI agents for research, Flask apps, and testing.",
      },
      {
        label: "Build and Deploy to Google Cloud with Antigravity",
        url: "https://codelabs.developers.google.com/cloudaittt2026",
        kind: "ARTICLE",
        description: "September 2026 serverless deployment using Antigravity.",
      },
      {
        label: "Your First Course on Google Cloud 2026",
        url: "https://codelabs.developers.google.com/codelabs/cloud-foundation-one",
        kind: "ARTICLE",
        description: "Using Google AI Studio Build mode to generate full-stack apps.",
      },
      {
        label: "Launch Your Web-Based Video Game with AI",
        url: "https://codelabs.developers.google.com/codelabs/cloud-run/launch-your-web-based-video-game-with-ai",
        kind: "ARTICLE",
        description: "Vibe coding a multiplayer app with Firebase Auth and Firestore.",
      },
      {
        label: "Build a User-Authenticated AI Application",
        url: "https://codelabs.developers.google.com/codelabs/cloud-run/cloud-run-ai-challenge",
        kind: "ARTICLE",
        description: "August 2026 security rules and custom instructions in AI Studio Build Mode.",
      },
      {
        label: "Vibe Code with Gemini in Google AI Studio",
        url: "https://codelabs.developers.google.com/cloudaittt2026",
        kind: "ARTICLE",
        description: "July 2026 lab on vibe coding a web app and deploying to Cloud Run.",
      },
      {
        label: "Gemini for Developers",
        url: "https://codelabs.developers.google.com/gemini-for-developers",
        kind: "ARTICLE",
        description: "Comprehensive walkthrough of Gen AI SDK, thinking mode, and APIs.",
      },
      {
        label: "Plan and Build Apps with Gemini CLI Conductor",
        url: "https://codelabs.developers.google.com/next26/advanced-planning",
        kind: "ARTICLE",
        description: "Greenfield and brownfield app development with Gemini CLI Conductor.",
      },
      {
        label: "Hands-on with Gemini CLI",
        url: "https://codelabs.developers.google.com/cloudaittt2026",
        kind: "ARTICLE",
        description: "July 2026 deep dive into Gemini CLI tools, custom rules, and MCP servers.",
      },
      {
        label: "Code Review and Security Analysis with Gemini CLI",
        url: "https://codelabs.developers.google.com/cloudaittt2026",
        kind: "ARTICLE",
        description: "July 2026 lab on auditing codebases for vulnerabilities.",
      },
      {
        label: "Integrate Gemini Enterprise Agents with Google Workspace",
        url: "https://codelabs.developers.google.com/ge-gws-agents",
        kind: "ARTICLE",
        description: "August 2026 connecting custom agents to Gmail, Drive, Calendar.",
      },
      {
        label: "Build and Deploy AI Agents with Gemini and BigQuery MCP",
        url: "https://codelabs.developers.google.com/codelabs/cloud-run/cloud-run-adk-gemini-bq-mcp",
        kind: "ARTICLE",
        description: "Creating a data agent with Google ADK and BigQuery MCP Server.",
      },
      {
        label: "Deploy an ADK Agent Using an MCP Server on Cloud Run",
        url: "https://codelabs.developers.google.com/codelabs/cloud-run/use-mcp-server-on-cloud-run-with-an-adk-agent",
        kind: "ARTICLE",
        description: "September 2026 multi-agent workflow architecture with remote MCP.",
      },
      {
        label: "Deploy a RAG AI Agent with Streamlit and Google ADK",
        url: "https://codelabs.developers.google.com/codelabs/cloud-run/build-streamlit-rag-agent-claude-adk-cloud-run",
        kind: "ARTICLE",
        description: "October 2026 vector-search RAG agent behind Identity-Aware Proxy.",
      },
      {
        label: "Build Multi-Agent Systems with ADK",
        url: "https://codelabs.developers.google.com/codelabs/production-ready-ai-with-gc/3-developing-agents/build-a-multi-agent-system-with-adk",
        kind: "ARTICLE",
        description: "SequentialAgent, LoopAgent, and ParallelAgent patterns with free credits.",
      },
    ],
  },
  {
    name: "Google AI Developer",
    slug: "google-ai-developer",
    tagline: "Official API docs, SDKs and GitHub resources",
    description:
      "Google's official developer documentation, API references, and open-source GitHub repositories for building with Gemini and Google's agent frameworks. Includes SDK cookbooks, examples, and architectural guides.",
    logoUrl: "/logos/google-dev.svg",
    logoIsArt: true,
    accent: "#34A853",
    topics: ["AI & ML", "Developer"],
    links: [
      {
        label: "Gemini API Official Documentation",
        url: "https://aistudio.google.com/docs",
        kind: "HUB",
        description: "Core documentation for Gemini models and their capabilities.",
      },
      {
        label: "Interactions API Overview",
        url: "https://aistudio.google.com/docs/interactions-overview",
        kind: "ARTICLE",
        description: "June 2026 guide to stateful interface for Gemini models.",
      },
      {
        label: "Using Tools with the Gemini API",
        url: "https://aistudio.google.com/docs/tools",
        kind: "ARTICLE",
        description: "Built-in Google Search, Maps, Code Execution, and Computer Use tools.",
      },
      {
        label: "Managing and Securing Gemini API Keys",
        url: "https://aistudio.google.com/docs/api-key",
        kind: "ARTICLE",
        description: "Official security rules, environment setup, and API restrictions.",
      },
      {
        label: "Google Cloud Training & Certification Hub",
        url: "https://cloud.google.com/learn/training",
        kind: "HUB",
        description: "Free virtual classes, Google Developer Groups, and The Arcade.",
      },
      {
        label: "Google Cloud Free Tier & $300 Credit Portal",
        url: "https://docs.cloud.google.com/docs",
        kind: "HUB",
        description: "$300 free credits plus always-free tiers for 20+ AI and cloud products.",
      },
      {
        label: "Google Cloud Free AI Tools Directory",
        url: "https://cloud.google.com/use-cases/free-ai-tools",
        kind: "ARTICLE",
        description: "2026 breakdown of free monthly quotas across Google AI products.",
      },
      {
        label: "Google Gemini Official GitHub Organization",
        url: "https://github.com/google-gemini",
        kind: "WEBSITE",
        description: "52 open-source Gemini repositories, SDKs, and starter kits.",
      },
      {
        label: "Gemini API Cookbook",
        url: "https://github.com/google-gemini/cookbook",
        kind: "WEBSITE",
        description: "Official Jupyter notebooks and quickstarts updated daily.",
      },
      {
        label: "Asynchronous Python Requests Cookbook",
        url: "https://github.com/google-gemini/cookbook/blob/main/quickstarts/Asynchronous_requests.ipynb",
        kind: "ARTICLE",
        description: "Code guide for parallel requests using the Interactions API.",
      },
      {
        label: "Gemini Live API Examples",
        url: "https://github.com/google-gemini/gemini-live-api-examples",
        kind: "WEBSITE",
        description: "Real-time voice and video WebSocket agent examples.",
      },
      {
        label: "Gemini Skills Official Repository",
        url: "https://github.com/google-gemini/gemini-skills",
        kind: "WEBSITE",
        description: "Official agent skills for teaching assistants Gemini SDK syntax.",
      },
      {
        label: "Gemini Managed Agents Workshop",
        url: "https://github.com/google-gemini/gemini-managed-agents-workshop",
        kind: "WEBSITE",
        description: "Hands-on workshop for building automated PR reviewers.",
      },
      {
        label: "Gemini Android Computer Use Quickstart",
        url: "https://github.com/google-gemini/gemini-android-computer-use-quickstart",
        kind: "WEBSITE",
        description: "Python starter for UI automation agents on Android.",
      },
      {
        label: "Google AI Studio 2026 Complete Feature Guide",
        url: "https://antigravityskills.com/docs/google-ai-studio",
        kind: "ARTICLE",
        description: "November 2026 walkthrough of Build Mode for React, Node, and Kotlin.",
      },
      {
        label: "Google Antigravity: Setup & Workflow Guide",
        url: "https://omidsaffari.com/blog/google-antigravity",
        kind: "ARTICLE",
        description: "November 2026 comparison of Antigravity App, IDE, and AI Studio.",
      },
      {
        label: "NotebookLM / Gemini Notebook Complete Guide",
        url: "https://www.wearetandem.ai/en/blog/tools/notebooklm-tutorial-guide",
        kind: "ARTICLE",
        description: "October 2026 tutorial on free-tier quotas and Studio deliverables.",
      },
      {
        label: "Vibe Coding Tutorial for Beginners",
        url: "https://blog.thewitslab.com/vibe-coding-tutorial-for-beginners-a-step-by-step-guide-to-ai-assisted-development-in-2026",
        kind: "ARTICLE",
        description: "2026 spec-driven workflow using Google AI Studio and Antigravity.",
      },
      {
        label: "Free Access to Gemini 4 in AI Studio",
        url: "https://windowsforum.com/news/free-access-to-premium-ai-models-in-2026-google-ai-studio-github-copilot-and-openrouter.453660/post-1018423",
        kind: "ARTICLE",
        description: "November 2026 breakdown of free-tier model limits and privacy.",
      },
    ],
  },
];
