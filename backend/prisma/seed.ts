import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.count();
  if (existing > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  // Create demo user
  const hash = await bcrypt.hash('demo', 10);
  const user = await prisma.user.create({
    data: { username: 'demo', password: hash },
  });
  console.log(`Seeded user: ${user.username} (password: demo)`);

  const notebook = await prisma.notebook.create({
    data: {
      name: 'Mein Notizbuch',
      color: '#7B68EE',
      sortOrder: 0,
      userId: user.id,
      sections: {
        create: [
          {
            name: 'Allgemein',
            color: '#4CAF50',
            sortOrder: 0,
            pages: {
              create: [
                {
                  title: 'Willkommen',
                  content: {
                    type: 'doc',
                    content: [
                      {
                        type: 'heading',
                        attrs: { level: 1 },
                        content: [{ type: 'text', text: 'Willkommen bei NoteApp!' }],
                      },
                      {
                        type: 'paragraph',
                        content: [
                          { type: 'text', text: 'Dies ist deine neue Notiz-App, inspiriert von Microsoft OneNote. ' },
                          { type: 'text', marks: [{ type: 'bold' }], text: 'Viel Spaß beim Notieren!' },
                        ],
                      },
                      {
                        type: 'heading',
                        attrs: { level: 2 },
                        content: [{ type: 'text', text: 'Features' }],
                      },
                      {
                        type: 'taskList',
                        content: [
                          {
                            type: 'taskItem',
                            attrs: { checked: true },
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Rich-Text Editor' }] }],
                          },
                          {
                            type: 'taskItem',
                            attrs: { checked: true },
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Notizbücher, Sektionen & Seiten' }] }],
                          },
                          {
                            type: 'taskItem',
                            attrs: { checked: true },
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Auto-Speicherung' }] }],
                          },
                          {
                            type: 'taskItem',
                            attrs: { checked: true },
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Volltextsuche' }] }],
                          },
                          {
                            type: 'taskItem',
                            attrs: { checked: false },
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Dark Mode / Light Mode' }] }],
                          },
                        ],
                      },
                    ],
                  },
                  plainText: 'Willkommen bei NoteApp! Dies ist deine neue Notiz-App, inspiriert von Microsoft OneNote. Viel Spaß beim Notieren! Features Rich-Text Editor Notizbücher, Sektionen & Seiten Auto-Speicherung Volltextsuche Dark Mode / Light Mode',
                  sortOrder: 0,
                },
              ],
            },
          },
          {
            name: 'Ideen',
            color: '#FF9800',
            sortOrder: 1,
            pages: {
              create: [
                {
                  title: 'Projektideen',
                  content: {
                    type: 'doc',
                    content: [
                      {
                        type: 'heading',
                        attrs: { level: 1 },
                        content: [{ type: 'text', text: 'Projektideen' }],
                      },
                      {
                        type: 'bulletList',
                        content: [
                          {
                            type: 'listItem',
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Web-App für Rezepte' }] }],
                          },
                          {
                            type: 'listItem',
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fitness-Tracker' }] }],
                          },
                          {
                            type: 'listItem',
                            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Budget-Planer' }] }],
                          },
                        ],
                      },
                    ],
                  },
                  plainText: 'Projektideen Web-App für Rezepte Fitness-Tracker Budget-Planer',
                  sortOrder: 0,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Seeded notebook: ${notebook.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
