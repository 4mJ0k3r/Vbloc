import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const roleTemplates = [
  {
    name: 'Frontend Engineer',
    slug: 'frontend-engineer',
    description: 'Builds user interfaces and client-side applications',
    axes: [
      { key: 'html_css', label: 'HTML/CSS', weight: 15, description: 'Markup and styling proficiency' },
      { key: 'javascript', label: 'JavaScript', weight: 20, description: 'Core JS and DOM manipulation' },
      { key: 'frameworks', label: 'Frontend Frameworks', weight: 20, description: 'React, Vue, Angular, etc.' },
      { key: 'ui_ux', label: 'UI/UX Sense', weight: 15, description: 'Design implementation and user experience' },
      { key: 'performance', label: 'Performance', weight: 10, description: 'Optimization and best practices' },
      { key: 'testing', label: 'Testing', weight: 10, description: 'Unit/integration testing skills' },
      { key: 'problem_solving', label: 'Problem Solving', weight: 10, description: 'Algorithmic thinking' },
    ],
  },
  {
    name: 'Backend Engineer',
    slug: 'backend-engineer',
    description: 'Builds server-side applications and APIs',
    axes: [
      { key: 'api_design', label: 'API Design', weight: 20, description: 'RESTful/GraphQL API expertise' },
      { key: 'databases', label: 'Databases', weight: 20, description: 'SQL, NoSQL, data modeling' },
      { key: 'system_design', label: 'System Design', weight: 15, description: 'Scalable architecture design' },
      { key: 'server_languages', label: 'Server Languages', weight: 15, description: 'Node.js, Python, Go, etc.' },
      { key: 'security', label: 'Security', weight: 10, description: 'Auth, encryption, best practices' },
      { key: 'devops', label: 'DevOps', weight: 10, description: 'CI/CD, containers, deployment' },
      { key: 'problem_solving', label: 'Problem Solving', weight: 10, description: 'Algorithmic thinking' },
    ],
  },
  {
    name: 'Full-Stack Engineer',
    slug: 'fullstack-engineer',
    description: 'Builds end-to-end web applications',
    axes: [
      { key: 'frontend', label: 'Frontend', weight: 20, description: 'UI frameworks and client-side development' },
      { key: 'backend', label: 'Backend', weight: 20, description: 'API design and server-side development' },
      { key: 'databases', label: 'Databases', weight: 15, description: 'Data modeling and queries' },
      { key: 'system_design', label: 'System Design', weight: 15, description: 'Architecture decisions' },
      { key: 'devops', label: 'DevOps', weight: 10, description: 'Deployment and infrastructure' },
      { key: 'testing', label: 'Testing', weight: 10, description: 'Full-stack testing strategies' },
      { key: 'problem_solving', label: 'Problem Solving', weight: 10, description: 'Algorithmic thinking' },
    ],
  },
  {
    name: 'DevOps Engineer',
    slug: 'devops-engineer',
    description: 'Manages infrastructure and deployment pipelines',
    axes: [
      { key: 'ci_cd', label: 'CI/CD', weight: 20, description: 'Pipeline design and automation' },
      { key: 'containers', label: 'Containers', weight: 20, description: 'Docker, Kubernetes' },
      { key: 'cloud', label: 'Cloud Platforms', weight: 20, description: 'AWS, GCP, Azure' },
      { key: 'infrastructure', label: 'Infrastructure as Code', weight: 15, description: 'Terraform, Pulumi, etc.' },
      { key: 'monitoring', label: 'Monitoring', weight: 10, description: 'Observability and alerting' },
      { key: 'security', label: 'Security', weight: 10, description: 'DevSecOps practices' },
      { key: 'scripting', label: 'Scripting', weight: 5, description: 'Bash, Python automation' },
    ],
  },
  {
    name: 'Data Engineer',
    slug: 'data-engineer',
    description: 'Builds data pipelines and infrastructure',
    axes: [
      { key: 'sql', label: 'SQL', weight: 20, description: 'Advanced SQL and query optimization' },
      { key: 'etl', label: 'ETL/ELT', weight: 20, description: 'Data pipeline design' },
      { key: 'big_data', label: 'Big Data', weight: 15, description: 'Spark, Hadoop, etc.' },
      { key: 'data_warehousing', label: 'Data Warehousing', weight: 15, description: 'Snowflake, BigQuery, Redshift' },
      { key: 'python', label: 'Python', weight: 15, description: 'Data processing with Python' },
      { key: 'cloud', label: 'Cloud Data Services', weight: 10, description: 'AWS/GCP data services' },
      { key: 'problem_solving', label: 'Problem Solving', weight: 5, description: 'Algorithmic thinking' },
    ],
  },
  {
    name: 'Machine Learning Engineer',
    slug: 'ml-engineer',
    description: 'Builds and deploys ML models',
    axes: [
      { key: 'ml_algorithms', label: 'ML Algorithms', weight: 25, description: 'Understanding of ML/DL algorithms' },
      { key: 'python', label: 'Python', weight: 20, description: 'Python for ML (NumPy, Pandas, etc.)' },
      { key: 'frameworks', label: 'ML Frameworks', weight: 15, description: 'TensorFlow, PyTorch, etc.' },
      { key: 'mlops', label: 'MLOps', weight: 15, description: 'Model deployment and monitoring' },
      { key: 'math', label: 'Math/Statistics', weight: 10, description: 'Linear algebra, probability' },
      { key: 'data_processing', label: 'Data Processing', weight: 10, description: 'Feature engineering' },
      { key: 'problem_solving', label: 'Problem Solving', weight: 5, description: 'Algorithmic thinking' },
    ],
  },
];

async function main() {
  console.log('🌱 Seeding role templates...');

  for (const template of roleTemplates) {
    await prisma.roleTemplate.upsert({
      where: { slug: template.slug },
      update: {
        name: template.name,
        description: template.description,
        axes: template.axes,
      },
      create: template,
    });
    console.log(`  ✓ ${template.name}`);
  }

  console.log('✅ Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
