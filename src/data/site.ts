export type Segment =
  | string
  | { em: string }
  | { mono: string }
  | { pill: string }
  | { strong: string };

export const site = {
  meta: {
    title: 'Swaraj Chauhan — data engineer',
    description:
      'Data engineer in Ludhiana, India. Building production data platforms with PySpark, dbt, and Dagster.',
    url: 'https://swarajchauhan.dev',
    locale: 'en',
  },

  identity: {
    name: 'Swaraj Chauhan',
    handleShort: 'sc',
    metaLine: '// swaraj chauhan',
    location: 'ludhiana, in',
    year: 2026,
    email: 'chauhanswaraj10@gmail.com',
    github: 'https://github.com/Swaraj1703',
    githubHandle: 'github.com/Swaraj1703',
    linkedin: 'https://linkedin.com/in/SwarajChauhan',
    linkedinHandle: 'linkedin.com/in/SwarajChauhan',
  },

  nav: [
    { id: 'about', label: 'about' },
    { id: 'projects', label: 'projects' },
    { id: 'experience', label: 'experience' },
    { id: 'contact', label: 'contact' },
  ] as const,

  hero: {
    phrases: [
      'data engineer',
      'dbt · dagster · databricks',
      'building mini-voyager',
      'microsoft certified',
    ],
    tagline: [
      'Building ',
      { em: 'production data platforms' },
      ' with ',
      { pill: 'dbt' },
      { pill: 'Dagster' },
      { pill: 'Databricks' },
      '. Currently shipping a modern data stack at Algoscale for ',
      { em: 'Protective Life' },
      ' — a US-based insurance company.',
    ] satisfies Segment[],
    status: 'available · open to data eng roles',
    statusKey: 'status',
    locStamp: { k: 'loc', v: 'ludhiana, in · 2026' },
    envStamp: { k: 'env', v: 'github.com/Swaraj1703', href: 'https://github.com/Swaraj1703' },
  },

  about: {
    label: '// about',
    index: '01 — about',
    paragraphs: [
      [
        "I'm a data engineer at ",
        { em: 'Algoscale' },
        ', building ',
        { em: 'production data platforms' },
        ' for enterprise clients. My current focus is a modern data stack — ',
        { mono: 'dlt' },
        ' for ingestion, ',
        { mono: 'dbt' },
        ' for transformation, ',
        { mono: 'Dagster' },
        ' for orchestration, and ',
        { mono: 'Databricks' },
        ' for compute — shipping a data platform for ',
        { em: 'Protective Life' },
        ', a US-based insurance company. In parallel I work on a ',
        { mono: 'Microsoft Fabric' },
        ' platform ingesting from six enterprise systems via REST APIs into a Medallion architecture.',
      ],
      [
        'Before Algoscale, I spent a year at ',
        { em: 'MAQ Software' },
        ' in Noida working on a Customer Data Foundation migration for ',
        { em: 'Sprouts' },
        ', a US-based retailer. I led the move of a legacy ingestion framework to a governed multi-zone architecture on ',
        { mono: 'Azure Databricks' },
        ' and ',
        { mono: 'Unity Catalog' },
        ' — designing the Landing/Raw/Bronze/Silver/Gold layers on ADLS Gen2, building metadata-driven pipelines, and implementing column-level PII handling with SHA256 hashing and email scrubbing.',
      ],
      [
        'Outside client work, I build ',
        { em: 'mini-voyager' },
        ' — a self-contained replica of my Protective Life production stack, scaled down to run end-to-end on a laptop. Same tools (',
        { mono: 'dlt' },
        ', ',
        { mono: 'DuckDB' },
        ', ',
        { mono: 'dbt' },
        ', ',
        { mono: 'Dagster' },
        "), same architecture, smaller scope. I'm Microsoft-certified in both ",
        { em: 'DP-600' },
        ' (Fabric Analytics Engineer) and ',
        { em: 'DP-700' },
        ' (Fabric Data Engineer), and hold a B.E. in Computer Science from ',
        { em: 'Thapar Institute' },
        '.',
      ],
    ] satisfies Segment[][],
    meta: [
      [
        { k: 'location', v: 'ludhiana, in' },
        { k: 'role', v: 'data engineer' },
        { k: 'since', v: 'jan 2025' },
      ],
      [
        { k: 'stack', v: 'pyspark · dbt' },
        { k: '', v: 'dagster · databricks · dlt' },
        { k: 'cloud', v: 'azure · fabric' },
      ],
      [
        { k: 'status', v: 'available', accent: true },
        { k: 'timezone', v: 'IST (UTC+5:30)' },
        { k: 'certs', v: 'dp-600 · dp-700' },
      ],
    ] as { k: string; v: string; accent?: boolean }[][],
  },

  projects: {
    label: '// selected work',
    index: '02 — projects',
    featured: {
      slot: '01',
      slug: 'mini-voyager',
      title: 'mini-voyager',
      statusText: 'active · v0.3.1',
      period: '2026 — present',
      description: [
        'A self-contained, end-to-end data platform that mirrors my production stack for Protective Life — ',
        { strong: 'dlt' },
        ' for ingestion, ',
        { strong: 'DuckDB' },
        ' for storage, ',
        { strong: 'dbt' },
        ' for transformation, ',
        { strong: 'Dagster' },
        ' for orchestration — scaled so the full lifecycle runs on a single laptop. Built to validate patterns and experiment with new tools before bringing them to client code.',
      ] satisfies Segment[],
      stack: ['dlt', 'duckdb', 'dbt-core', 'dagster', 'python 3.12', 'uv'],
      links: {
        github: 'https://github.com/Swaraj1703/mini-voyager',
        doc: '#',
      },
      architecture: {
        nodes: [
          { label: 'source', sub: 'api · csv' },
          { label: 'dlt', sub: 'extract' },
          { label: 'duckdb', sub: 'storage' },
          { label: 'dbt', sub: 'transform' },
          { label: 'dagster', sub: 'orchestrate' },
        ],
        caption: '// architecture · raw → staging → marts',
      },
    },
    placeholders: [
      { slot: '02', label: 'next project slot', tag: '// coming soon' },
      { slot: '03', label: 'next project slot', tag: '// coming soon' },
    ],
  },

  experience: {
    label: '// experience',
    index: '03 — experience',
    items: [
      {
        current: true,
        when: '2026 — present',
        role: 'Data Engineer',
        company: 'Algoscale',
        companyLocation: 'Remote',
        bullets: [
          'Shipping a modern data stack for Protective Life, a US-based insurance company — dlt for ingestion, dbt for transformation, Dagster for orchestration, Databricks for compute.',
          'Built an end-to-end Microsoft Fabric data platform using Medallion Architecture, ingesting data from 6 enterprise systems including NetSuite, Samsara, Fleetio, ADP, KPA Flex, and Trakstar.',
          'Developed Python and PySpark ingestion pipelines across 6 REST APIs implementing OAuth 1.0 authentication, pagination, SuiteQL queries, and ID-based extraction.',
          'Built scalable PySpark transformation pipelines with incremental loading to cleanse, standardize, and enrich raw API data into validated Silver and Gold datasets.',
          'Delivered 7 Power BI dashboards covering Financials, Billing, Fleet Operations, HR, and KPI reporting using curated Gold-layer datasets.',
        ],
        stack: ['dbt', 'dagster', 'dlt', 'databricks', 'pyspark', 'microsoft fabric'],
      },
      {
        current: false,
        when: 'jan — dec 2025',
        role: 'Software Engineer I',
        company: 'MAQ Software',
        companyLocation: 'Noida, IN',
        bullets: [
          'Led migration of a legacy ingestion framework to a Customer Data Foundation architecture for Sprouts, a US-based retailer, using Azure Databricks and Unity Catalog.',
          'Designed and implemented a governed multi-zone data architecture (Landing, Raw, Bronze, Silver, Gold, Business Views) on ADLS Gen2.',
          'Built metadata-driven ingestion and transformation pipelines using Azure Synapse Pipelines and Databricks notebooks.',
          'Implemented column-level PII handling rules including SHA256 hashing, anonymization, email scrubbing, and data generalization.',
          'Enforced fine-grained access control and governance using Unity Catalog, storage credentials, and external locations.',
        ],
        stack: ['azure databricks', 'unity catalog', 'adls gen2', 'azure synapse', 'pyspark'],
      },
    ],
  },

  contact: {
    label: '// contact',
    index: '04 — contact',
    intro: [
      "let's build ",
      { em: 'something reliable' },
      '. ',
    ] satisfies Segment[],
    cards: [
      {
        key: 'email',
        value: 'chauhanswaraj10@gmail.com',
        href: 'mailto:chauhanswaraj10@gmail.com',
        external: false,
      },
      {
        key: 'github',
        value: 'github.com/Swaraj1703',
        href: 'https://github.com/Swaraj1703',
        external: true,
      },
      {
        key: 'linkedin',
        value: 'linkedin.com/in/SwarajChauhan',
        href: 'https://linkedin.com/in/SwarajChauhan',
        external: true,
      },
    ],
  },

  footer: {
    left: 'swaraj chauhan · ludhiana, in · 2026',
    build: 'v1.0.0',
    stack: 'astro · tailwind · three.js',
    topLabel: '↑ back to top',
  },
};

export type Site = typeof site;
