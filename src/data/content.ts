export const profile = {
  name: 'Aravindhreddy Kunduru',
  first: 'Aravindhreddy',
  last: 'Kunduru',
  title: 'Data Engineer',
  company: 'Low Code Labs',
  location: 'Hyderabad, India',
  joined: '21 April 2026',
  linkedin: 'https://www.linkedin.com/in/aravindhreddy-kunduru-664755289/',
  // Phone comes from build-time env vars (see .env.example) so they never live in the repo.
  email: 'aravindhreddy198@gmail.com',
  phone: (import.meta.env.VITE_CONTACT_PHONE as string | undefined)?.trim() || '',
  summary:
    'Computer Science and Engineering graduate with a foundation in Python development, SQL, data analytics, visualization, DevOps and cloud technologies. Currently working in a Data Engineering role at Low Code Labs and gaining experience with AWS cloud services, SAP HANA, ETL, PySpark and container infrastructure.',
}

export const roles = ['Data Engineering', 'SAP ETL', 'AWS Cloud', 'PySpark']

export const nav = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'oasis', label: 'Oasis' },
  { id: 'veda', label: 'Veda' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export const aboutCards = [
  { k: 'edu', title: 'Computer Science education', text: 'B.Tech in Computer Science and Engineering at Anurag Engineering College, 2020–2024.' },
  { k: 'code', title: 'Programming foundation', text: 'Python, SQL, JavaScript and PL/SQL, with data analysis in Excel and Power BI.' },
  { k: 'cloud', title: 'AWS cloud technologies', text: 'Compute and containers, storage and databases, Glue and Athena, workflow and messaging, networking, monitoring and Amazon Bedrock.' },
  { k: 'role', title: 'Current role', text: 'Data Engineer at Low Code Labs, working with AWS services, SAP HANA, ETL, PySpark and container infrastructure.' },
  { k: 'interest', title: 'Interests', text: 'Data engineering and cloud infrastructure.' },
]

export const journey = [
  { when: '2017–2018', title: "St. Ann's High School", text: 'CGPA 8.7' },
  { when: '2018–2020', title: 'Sri Chaitanya Junior College', text: 'Percentage 84%' },
  { when: '2020–2024', title: 'Anurag Engineering College', text: 'B.Tech, Computer Science and Engineering · CGPA 7.68' },
  { when: '2023', title: 'DevOps Internship Training', text: 'Adiverse Technologies' },
  { when: '2024', title: 'Python Full Stack Development Training', text: 'SSSIT Institute, Hyderabad' },
  { when: '2025', title: 'Data Analytics and Visualization Job Simulation', text: 'Accenture' },
  { when: '2026 — Present', title: 'Data Engineer, Low Code Labs', text: 'Joined 21 April 2026', now: true },
]

export type SkillGroup = { name: string; blurb: string; accent: string; span: string; items: string[] }
export const skillGroups: SkillGroup[] = [
  { name: 'AWS Compute & Containers', blurb: 'Containers and serverless compute', accent: '#22d3ee', span: 'lg:col-span-7', items: ['AWS ECS', 'AWS ECR', 'AWS Fargate', 'AWS Lambda', 'Docker'] },
  { name: 'AWS Storage & Databases', blurb: 'Where data lives', accent: '#3b82f6', span: 'lg:col-span-5', items: ['Amazon S3', 'Amazon RDS', 'Amazon DynamoDB', 'SAP HANA'] },
  { name: 'AWS Data Engineering', blurb: 'ETL, cataloguing and querying', accent: '#a78bfa', span: 'lg:col-span-5', items: ['AWS Glue Visual ETL', 'Amazon Athena', 'AWS Glue Crawlers', 'PySpark'] },
  { name: 'AWS Workflow & Messaging', blurb: 'Orchestration and events', accent: '#22d3ee', span: 'lg:col-span-7', items: ['AWS Step Functions', 'Amazon EventBridge', 'Amazon SNS', 'Amazon SQS'] },
  { name: 'Networking & Monitoring', blurb: 'Connectivity and observability', accent: '#3b82f6', span: 'lg:col-span-4', items: ['Amazon VPC', 'Amazon CloudWatch'] },
  { name: 'AI & Generative AI', blurb: 'Foundation models on AWS', accent: '#a78bfa', span: 'lg:col-span-4', items: ['Amazon Bedrock'] },
  { name: 'Programming & Databases', blurb: 'Languages I write in', accent: '#3b82f6', span: 'lg:col-span-4', items: ['Python', 'JavaScript', 'SQL', 'PL/SQL'] },
  { name: 'Data Analysis', blurb: 'Reporting and visualization', accent: '#22d3ee', span: 'lg:col-span-5', items: ['Microsoft Excel', 'Power BI'] },
  { name: 'Development Tools', blurb: 'Everyday tooling', accent: '#a78bfa', span: 'lg:col-span-7', items: ['Git', 'GitHub', 'ELK Stack (Basic)', 'HTML', 'CSS', 'Bootstrap'] },
]

export const oasisStages = [
  { id: 'source', label: 'SAP SOURCE', short: 'Source', color: '#4f9bff', text: 'The source system the pipeline starts from. My role on the project is SAP ETL.' },
  { id: 'bronze', label: 'BRONZE', short: 'Bronze', color: '#ff9a3c', text: 'The incoming, raw data layer — where data first lands in the Medallion Architecture.' },
  { id: 'silver', label: 'SILVER', short: 'Silver', color: '#9fd0ff', text: 'The intermediate layer, between raw and curated, where data is refined and made structured.' },
  { id: 'gold', label: 'GOLD', short: 'Gold', color: '#ffc94a', text: 'The final, curated data layer — the end of the pipeline, ready for analytics.' },
]

export type VedaSvc = { id: string; name: string; group: string; color: string; text: string }
export const vedaServices: VedaSvc[] = [
  { id: 'r53', name: 'Route 53', group: 'Networking', color: '#8b7bff', text: 'DNS service in the VEDA technology list.' },
  { id: 'cf', name: 'CloudFront', group: 'Networking', color: '#7a8cff', text: 'Content distribution service.' },
  { id: 'alb', name: 'Application Load Balancer', group: 'Networking', color: '#38e1ff', text: 'Application Load Balancer (ALB) for distributing traffic.' },
  { id: 'vpc', name: 'VPC', group: 'Networking', color: '#4f8cff', text: 'Virtual private cloud networking.' },
  { id: 'waf', name: 'WAF', group: 'Security', color: '#ff7ab8', text: 'Web application firewall.' },
  { id: 'acm', name: 'Certificate Manager', group: 'Security', color: '#ff9ad0', text: 'AWS Certificate Manager for TLS certificates.' },
  { id: 'docker', name: 'Docker', group: 'Compute', color: '#38c6ff', text: 'Container packaging.' },
  { id: 'ecr', name: 'Amazon ECR', group: 'Compute', color: '#38e1ff', text: 'Container image registry.' },
  { id: 'ecs', name: 'ECS Fargate', group: 'Compute', color: '#38e1ff', text: 'Serverless container compute.' },
  { id: 's3', name: 'Amazon S3', group: 'Storage', color: '#34e0b0', text: 'Object storage.' },
  { id: 'rds', name: 'Amazon RDS', group: 'Storage', color: '#4f8cff', text: 'Managed relational database.' },
  { id: 'cw', name: 'CloudWatch', group: 'Monitoring', color: '#ffc24a', text: 'Monitoring.' },
  { id: 'ct', name: 'CloudTrail', group: 'Monitoring', color: '#ffc24a', text: 'Auditing of account activity.' },
  { id: 'sqs', name: 'Amazon SQS', group: 'Messaging & AI', color: '#34e0b0', text: 'Message queuing.' },
  { id: 'bedrock', name: 'Amazon Bedrock', group: 'Messaging & AI', color: '#c18bff', text: 'Generative AI service.' },
]

export const flowStages = [
  { id: 'sources', n: '01', label: 'Source Systems', color: '#4f9bff', text: 'Where data originates — databases, applications and other systems.' },
  { id: 'ingestion', n: '02', label: 'Data Ingestion', color: '#38e1ff', text: 'Bringing data from the sources into the platform.' },
  { id: 'processing', n: '03', label: 'Data Processing', color: '#8b7bff', text: 'Transforming and preparing data so it is ready to use.' },
  { id: 'storage', n: '04', label: 'Data Storage', color: '#34e0b0', text: 'Keeping prepared data in structured, durable storage.' },
  { id: 'consumption', n: '05', label: 'Data Consumption', color: '#ffd25a', text: 'Using the data — analysis, reporting and downstream applications.' },
]

export const academic = {
  title: 'Vigorous Detection of Link Communities with Summary Description in Social Networks',
  description: 'Designed and implemented a system to detect link-based communities in large-scale social networks for analyzing user behavior patterns.',
  activities: [
    'Collected and preprocessed datasets using Python.',
    'Analyzed large datasets.',
    'Used SQL for structured data extraction and filtering.',
    'Applied Excel and Power BI for visualization.',
    'Generated community summary descriptions.',
    'Evaluated model performance.',
    'Automated data processing workflows.',
  ],
  tech: ['Python', 'SQL', 'Excel', 'Power BI'],
}

export const education = [
  { school: 'Anurag Engineering College', detail: 'Bachelor of Technology — Computer Science and Engineering', years: '2020–2024', score: 'CGPA 7.68' },
  { school: 'Sri Chaitanya Junior College', detail: 'Intermediate', years: '2018–2020', score: 'Percentage 84%' },
  { school: "St. Ann's High School", detail: 'Schooling', years: '2017–2018', score: 'CGPA 8.7' },
]

export const certifications = [
  { title: 'DevOps Internship Training', org: 'Adiverse Technologies', period: 'June 2023 – July 2023' },
  { title: 'Python Full Stack Development Training', org: 'SSSIT Institute, Hyderabad', period: 'July 2024 – December 2024' },
  { title: 'Data Analytics and Visualization Job Simulation', org: 'Accenture', period: 'January 2025 – February 2025' },
]
