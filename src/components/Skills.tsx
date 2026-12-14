import { motion } from 'framer-motion'
import {
  Activity, BarChart3, Bell, Boxes, Braces, Code2, Container, Cpu, Database, FileCode2, GitBranch, GitFork, Globe, HardDrive, Layers, ListOrdered,
  Network, Palette, Radio, Search, Server, Sheet, Sparkles, Table2, Workflow, Waypoints, Zap, type LucideIcon,
} from 'lucide-react'
import { skillGroups } from '../data/content'
import { Eyebrow, Reveal, spotProps } from './primitives'

const icons: Record<string, LucideIcon> = {
  'AWS ECS': Boxes, 'AWS ECR': Layers, 'AWS Fargate': Server, 'AWS Lambda': Zap, Docker: Container,
  'Amazon S3': HardDrive, 'Amazon RDS': Database, 'Amazon DynamoDB': Table2, 'SAP HANA': Database,
  'AWS Glue Visual ETL': Workflow, 'Amazon Athena': Search, 'AWS Glue Crawlers': Waypoints, PySpark: Sparkles,
  'AWS Step Functions': Workflow, 'Amazon EventBridge': Radio, 'Amazon SNS': Bell, 'Amazon SQS': ListOrdered,
  'Amazon VPC': Network, 'Amazon CloudWatch': Activity, 'Amazon Bedrock': Cpu,
  Python: Code2, JavaScript: Braces, SQL: Database, 'PL/SQL': FileCode2,
  'Microsoft Excel': Sheet, 'Power BI': BarChart3, Git: GitBranch, GitHub: GitFork, 'ELK Stack (Basic)': Search,
  HTML: Globe, CSS: Palette, Bootstrap: Layers,
}

export default function Skills() {
  return (
    <section id="skills" aria-label="Skills" className="skills safe relative z-10 mx-auto flex min-h-svh w-full max-w-[1800px] flex-col justify-center px-4 md:px-8 xl:px-12">
      <Eyebrow n="03">Technical skills</Eyebrow>
      <h2 className="skills-title mt-2">
        The tools I <span className="aurora-text">build with.</span>
      </h2>
      <div className="skills-grid mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:gap-4">
        {skillGroups.map((g, gi) => (
          <Reveal key={g.name} delay={(gi % 3) * 0.05} className={gi === 8 ? 'md:col-span-2 lg:col-span-1' : ''}>
            <section aria-label={g.name} {...spotProps(`${g.accent}1f`)} className="glass spot skills-card h-full rounded-2xl" style={{ ['--spot' as string]: `${g.accent}1f`, borderTopColor: `${g.accent}66` }}>
              <h3 className="skills-name text-white">{g.name}</h3>
              <p className="skills-blurb">{g.blurb}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {g.items.map((it) => {
                  const Icon = icons[it] ?? Code2
                  return (
                    <motion.li key={it} whileHover={{ y: -2 }} className="skills-chip flex flex-auto items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-50 transition-colors hover:border-white/25">
                      <Icon size={18} aria-hidden="true" className="shrink-0" style={{ color: g.accent }} />
                      <span className="leading-tight">{it}</span>
                    </motion.li>
                  )
                })}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
