const User = require('../models/User');
const Project = require('../models/Project');

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    console.warn('[seed] ADMIN_PASSWORD is not set. Admin seeding skipped.');
    return;
  }

  try {
    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) {
      console.log('[seed] Admin user already exists. Skipping admin creation.');
      return;
    }

    await User.create({
      username: username.toLowerCase(),
      password: password, // will be hashed in pre-save middleware
    });
    console.log(`[seed] Admin user "${username}" successfully seeded!`);
  } catch (err) {
    console.error('[seed] Error seeding admin user:', err.message);
  }
}

async function seedProjects() {
  try {
    const count = await Project.countDocuments();
    if (count > 0) {
      console.log('[seed] Projects already exist. Skipping project seeding.');
      return;
    }

    const initialProjects = [
      {
        title: 'AI Loan Default Prediction System',
        description: 'Random Forest classifier predicting borrower default risk from financial and demographic features, with EDA-driven feature selection and a full evaluation suite (precision/recall/ROC-AUC).',
        category: 'ml',
        tags: ['Python', 'Pandas', 'Scikit-Learn', 'Random Forest', 'Matplotlib'],
        svgMarkup: '<svg viewBox="0 0 200 110"><polyline points="0,90 25,70 50,75 75,40 100,55 125,20 150,35 175,10 200,25" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        demoUrl: '',
        githubUrl: '',
      },
      {
        title: 'E-Commerce Shopping Website',
        description: 'Responsive storefront with product catalog, cart logic and checkout flow — built mobile-first with vanilla JS and Bootstrap components.',
        category: 'web',
        tags: ['HTML', 'CSS', 'JavaScript', 'Bootstrap'],
        svgMarkup: '<svg viewBox="0 0 200 110"><rect x="10" y="15" width="80" height="80" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="105" y="15" width="85" height="35" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="105" y="60" width="85" height="35" rx="4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        demoUrl: '',
        githubUrl: '',
      },
      {
        title: 'Generative AI Interview Preparation Platform',
        description: 'LLM-powered mock-interview tool that generates role-specific questions, scores answers, and gives structured feedback using prompt-engineered chains.',
        category: 'ai',
        tags: ['LLMs', 'Prompt Engineering', 'Python'],
        svgMarkup: '<svg viewBox="0 0 200 110"><circle cx="40" cy="55" r="6"/><circle cx="100" cy="25" r="6"/><circle cx="100" cy="85" r="6"/><circle cx="160" cy="55" r="6"/><line x1="40" y1="55" x2="100" y2="25" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="55" x2="100" y2="85" stroke="currentColor" stroke-width="1.5"/><line x1="100" y1="25" x2="160" y2="55" stroke="currentColor" stroke-width="1.5"/><line x1="100" y1="85" x2="160" y2="55" stroke="currentColor" stroke-width="1.5"/></svg>',
        demoUrl: '',
        githubUrl: '',
      },
      {
        title: 'Secure Message Encryption & Decryption — Triple DES',
        description: 'CLI/GUI utility implementing Triple DES for confidential message exchange, covering key handling, padding schemes and round-trip verification.',
        category: 'security',
        tags: ['Cryptography', 'Python'],
        svgMarkup: '<svg viewBox="0 0 200 110"><rect x="70" y="40" width="60" height="45" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M82 40v-12a18 18 0 0136 0v12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="100" cy="62" r="5"/></svg>',
        demoUrl: '',
        githubUrl: '',
      },
    ];

    await Project.insertMany(initialProjects);
    console.log('[seed] 4 initial portfolio projects successfully seeded!');
  } catch (err) {
    console.error('[seed] Error seeding projects:', err.message);
  }
}

async function seedAll() {
  await seedAdmin();
  await seedProjects();
}

module.exports = { seedAll };
