const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding tech stack...');
  
  const techStackItems = [
    { name: 'Next.js', icon: '⚡', color: 'from-black to-gray-800', order: 1 },
    { name: 'React', icon: '⚛️', color: 'from-blue-500 to-cyan-500', order: 2 },
    { name: 'TypeScript', icon: '📘', color: 'from-blue-600 to-blue-800', order: 3 },
    { name: 'Tailwind CSS', icon: '🎨', color: 'from-cyan-500 to-blue-600', order: 4 },
    { name: 'Prisma', icon: '💎', color: 'from-indigo-500 to-purple-600', order: 5 },
    { name: 'PostgreSQL', icon: '🐘', color: 'from-blue-700 to-blue-900', order: 6 },
    { name: 'Node.js', icon: '🟢', color: 'from-green-600 to-green-800', order: 7 },
    { name: 'AWS/Cloud', icon: '☁️', color: 'from-orange-500 to-red-600', order: 8 },
  ];

  for (const item of techStackItems) {
    await prisma.techStack.create({
      data: item,
    });
  }

  console.log('Seeding experiences...');
  
  const experiences = [
    {
      role: 'Senior Full Stack Developer',
      company: 'Tech Company',
      period: '2022 - Present',
      description: 'Leading development of modern web applications using Next.js, React, and cloud technologies.',
      order: 1,
    },
    {
      role: 'Full Stack Developer',
      company: 'Startup Inc',
      period: '2020 - 2022',
      description: 'Built scalable applications and managed database architecture for high-traffic platforms.',
      order: 2,
    },
    {
      role: 'Frontend Developer',
      company: 'Digital Agency',
      period: '2018 - 2020',
      description: 'Created responsive and accessible user interfaces for various client projects.',
      order: 3,
    },
  ];

  for (const exp of experiences) {
    await prisma.experience.create({
      data: exp,
    });
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
