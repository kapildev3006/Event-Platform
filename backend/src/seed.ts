import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db";
import { Event } from "./models/Event";
import { Organization } from "./models/Organization";
import { Registration } from "./models/Registration";

const DEMO_ORG_EMAIL = "demo@apextech.org";
const DEMO_ORG_PASSWORD = "DemoPassword123!";
const DEMO_EVENT_SLUG = "techfest-2027";

async function seed() {
  await connectDB();
  console.log("Connected to MongoDB for seeding...");

  const passwordHash = await bcrypt.hash(DEMO_ORG_PASSWORD, 10);

  let org = await Organization.findOne({ email: DEMO_ORG_EMAIL });
  if (!org) {
    org = await Organization.create({
      name: "Apex Tech Society",
      email: DEMO_ORG_EMAIL,
      phone: "+91 98765 43210",
      passwordHash,
      logo: "",
      description:
        "Student-led engineering and product community hosting annual summits, workshops, and hackathons.",
      isActive: true,
    });
    console.log(`Created test organization: ${org.email}`);
  } else {
    org.passwordHash = passwordHash;
    org.isActive = true;
    await org.save();
    console.log(`Updated existing test organization: ${org.email}`);
  }

  let event = await Event.findOne({ slug: DEMO_EVENT_SLUG });

  const regStart = new Date();
  regStart.setDate(regStart.getDate() - 1);
  const regEnd = new Date("2027-03-13T23:59:00.000Z");
  const eventDate = new Date("2027-03-14T09:30:00.000Z");

  if (!event) {
    event = await Event.create({
      orgId: org._id,
      slug: DEMO_EVENT_SLUG,
      name: "TechFest Summit 2027",
      description:
        "A full-day technical summit for student builders, engineers, and product designers featuring live system architecture talks, hands-on AI workshops, and community lightning sessions.",
      category: "Technology",
      date: eventDate,
      startTime: "09:30",
      endTime: "17:30",
      mode: "offline",
      venue: "Main Auditorium, IIIT Campus, New Delhi",
      organizer: "Apex Tech Society",
      contactEmail: DEMO_ORG_EMAIL,
      contactPhone: "+91 98765 43210",
      banner: "",
      logo: "",
      status: "published",
      maxRegistrations: 250,
      regStart,
      regEnd,
      totalRegistered: 3,
      ticketCategories: [
        { id: "student_pass", name: "Student Pass", quantity: 120, sold: 2 },
        { id: "general", name: "General", quantity: 100, sold: 1 },
        { id: "vip", name: "VIP", quantity: 30, sold: 0 },
      ],
      formFields: [
        {
          id: "full_name",
          label: "Full name",
          type: "short_text",
          required: true,
          options: [],
          validation: { minLength: 2, maxLength: 80 },
          order: 0,
        },
        {
          id: "email",
          label: "Email address",
          type: "email",
          required: true,
          options: [],
          order: 1,
        },
        {
          id: "phone",
          label: "Phone number",
          type: "phone",
          required: true,
          options: [],
          order: 2,
        },
        {
          id: "college",
          label: "College / Organization",
          type: "short_text",
          required: true,
          options: [],
          order: 3,
        },
        {
          id: "track",
          label: "Preferred track",
          type: "dropdown",
          required: true,
          options: ["Systems & Cloud", "Applied AI", "Design Engineering"],
          order: 4,
        },
        {
          id: "interests",
          label: "Workshop topics",
          type: "checkbox",
          required: false,
          options: ["Distributed Systems", "Frontend Perf", "Developer Tools"],
          order: 5,
        },
      ],
      landingPage: {
        template: "modern",
        theme: {
          primaryColor: "#0d9488",
          font: "bricolage",
        },
        headline: "TechFest Summit 2027",
        tagline:
          "Innovate. Build. Grow. Join 250+ builders for a full day of talks, workshops, and live demos in New Delhi.",
        highlights: [
          "Free admission across all passes",
          "3 hands-on technical workshops",
          "Certificate of participation",
        ],
        sections: [
          {
            id: "sec_about",
            type: "about",
            order: 0,
            content: {
              title: "About the summit",
              body: "TechFest Summit 2027 brings together engineers, researchers, and student builders for practical sessions on modern web infrastructure, developer tooling, and applied machine learning.\n\nWhether you are shipping your first project or scaling production systems, every session is focused on real architectural lessons.",
              imageUrl: "",
            },
          },
          {
            id: "sec_schedule",
            type: "schedule",
            order: 1,
            content: {
              title: "Event schedule",
              items: [
                {
                  time: "09:30",
                  title: "Check-in & Morning Coffee",
                  speaker: "Apex Tech Team",
                  description: "Badge verification and networking lounge.",
                },
                {
                  time: "10:30",
                  title: "Designing Resilient Event Systems",
                  speaker: "Dr. Meera Nair",
                  description:
                    "How atomic database updates prevent race conditions at scale.",
                },
                {
                  time: "14:00",
                  title: "Hands-on Workshop: Full-Stack TypeScript",
                  speaker: "Rohan Kulkarni",
                  description:
                    "End-to-end schema validation and clean API contracts.",
                },
              ],
            },
          },
          {
            id: "sec_speakers",
            type: "speakers",
            order: 2,
            content: {
              title: "Featured speakers",
              items: [
                {
                  name: "Dr. Meera Nair",
                  role: "Principal Systems Architect",
                  organization: "CloudScale Labs",
                  bio: "Leads distributed storage teams and advises university developer clubs.",
                  photoUrl: "",
                },
                {
                  name: "Rohan Kulkarni",
                  role: "Staff Frontend Engineer",
                  organization: "DevGrid Systems",
                  bio: "Focuses on accessible design systems and high-performance web apps.",
                  photoUrl: "",
                },
              ],
            },
          },
          {
            id: "sec_sponsors",
            type: "sponsors",
            order: 3,
            content: {
              title: "Community partners",
              items: [
                {
                  name: "CloudScale Labs",
                  tier: "Title Partner",
                  logoUrl: "",
                  website: "https://example.com",
                },
                {
                  name: "DevGrid Systems",
                  tier: "Workshop Partner",
                  logoUrl: "",
                  website: "https://example.com",
                },
              ],
            },
          },
          {
            id: "sec_venue",
            type: "venue",
            order: 4,
            content: {
              title: "Venue details",
              address: "Main Auditorium, IIIT Campus, New Delhi",
              instructions:
                "Doors open at 09:00 AM. Carry your registration ID and a valid photo ID for entry.",
              mapUrl: "",
            },
          },
          {
            id: "sec_faqs",
            type: "faqs",
            order: 5,
            content: {
              title: "Frequently asked questions",
              items: [
                {
                  question: "Is registration free?",
                  answer:
                    "Yes, all passes (Student Pass, General, and VIP) are completely free.",
                },
                {
                  question: "Can I register multiple times with the same email?",
                  answer:
                    "No, registrations are limited to one pass per email address per event.",
                },
              ],
            },
          },
          {
            id: "sec_contact",
            type: "contact",
            order: 6,
            content: {
              title: "Contact organizers",
              email: DEMO_ORG_EMAIL,
              phone: "+91 98765 43210",
              note: "Email us for accessibility requests or campus gate directions.",
            },
          },
        ],
      },
    });

    const sampleRegistrations = [
      {
        registrationId: "TECH-8K3A9",
        ticketCategoryId: "student_pass",
        participantEmail: "ananya.iyer@example.edu",
        answers: {
          full_name: "Ananya Iyer",
          email: "ananya.iyer@example.edu",
          phone: "+91 98111 22334",
          college: "IIIT Delhi",
          track: "Systems & Cloud",
          interests: ["Distributed Systems", "Developer Tools"],
        },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
      },
      {
        registrationId: "TECH-4M9Q2",
        ticketCategoryId: "student_pass",
        participantEmail: "aarav.sharma@example.edu",
        answers: {
          full_name: "Aarav Sharma",
          email: "aarav.sharma@example.edu",
          phone: "+91 98222 33445",
          college: "DTU New Delhi",
          track: "Applied AI",
          interests: ["Distributed Systems"],
        },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
      {
        registrationId: "TECH-7P2X5",
        ticketCategoryId: "general",
        participantEmail: "kavya.menon@example.org",
        answers: {
          full_name: "Kavya Menon",
          email: "kavya.menon@example.org",
          phone: "+91 98333 44556",
          college: "CloudScale Labs",
          track: "Design Engineering",
          interests: ["Frontend Perf", "Developer Tools"],
        },
        createdAt: new Date(Date.now() - 1000 * 60 * 25),
      },
    ];

    for (const reg of sampleRegistrations) {
      await Registration.create({
        eventId: event._id,
        ...reg,
      });
    }

    console.log(`Created sample event (/event/${event.slug}) and 3 registrations.`);
  } else {
    console.log(`Sample event (/event/${event.slug}) already exists; skipping.`);
  }

  console.log("\nSeed complete!");
  console.log(`Login email:    ${DEMO_ORG_EMAIL}`);
  console.log(`Login password: ${DEMO_ORG_PASSWORD}`);
  console.log(`Public event:   /event/${DEMO_EVENT_SLUG}`);

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
