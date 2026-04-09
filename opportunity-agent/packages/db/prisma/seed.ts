import { prisma } from '../src/index.js';

async function main() {
  const run = await prisma.searchRun.create({
    data: {
      userId: 'demo-user',
      status: 'seeded',
      configJson: { seeded: true }
    }
  });

  await prisma.opportunity.create({
    data: {
      searchRunId: run.id,
      organization: 'Example Ventures',
      organizationType: 'venture_capital',
      title: 'Summer Analyst Intern',
      location: 'New York, NY',
      applicationUrl: 'https://example.com/jobs/analyst',
      sourceUrl: 'https://example.com/careers',
      outreachOnly: false
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
