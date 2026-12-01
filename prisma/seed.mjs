import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function daysOffsetAt(daysOffset, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  const existing = await prisma.clinic.count();
  if (existing > 0) {
    console.log("Database already seeded, skipping.");
    return;
  }

  // 0. Agency Super-Admin Account
  await prisma.user.create({
    data: {
      email: "admin@clinicflow.ai",
      passwordHash: hashPassword("admin123"),
      name: "Founder (Agency Admin)",
      role: "AGENCY_ADMIN",
    },
  });

  // 1. General Medical Clinic
  const clinic1 = await prisma.clinic.create({
    data: {
      name: "Aarogya Care Polyclinic",
      slug: "aarogya-care",
      practiceType: "GENERAL_CLINIC",
      tagline: "Compassionate Family Medicine & Diagnostics",
      phone: "+91 98110 44221",
      email: "care@aarogyaclinic.in",
      address: "42, MG Road, Indiranagar",
      city: "Bengaluru",
      currency: "INR",
      taxRate: 0,
      brandColor: "#0f766e",
      monthlyFee: 4999,
      setupStatus: "ACTIVE",
      planTier: "PRO",
      workingHoursJson: JSON.stringify({
        monSat: "09:30 AM - 08:00 PM",
        sunday: "10:00 AM - 01:30 PM",
      }),
    },
  });

  const doc1 = await prisma.doctor.create({
    data: {
      clinicId: clinic1.id,
      name: "Dr. Rohan Sharma",
      specialty: "General Physician",
      qualification: "MBBS, MD (Internal Medicine)",
      consultationFee: 500,
      phone: "+91 98110 10001",
      color: "#0f766e",
    },
  });

  const doc2 = await prisma.doctor.create({
    data: {
      clinicId: clinic1.id,
      name: "Dr. Priya Nair",
      specialty: "Pediatrician",
      qualification: "MBBS, DCH",
      consultationFee: 600,
      phone: "+91 98110 10002",
      color: "#0284c7",
    },
  });

  await prisma.user.createMany({
    data: [
      {
        email: "rohan@aarogyaclinic.in",
        passwordHash: hashPassword("doctor123"),
        name: "Dr. Rohan Sharma",
        role: "CLINIC_ADMIN",
        clinicId: clinic1.id,
        doctorId: doc1.id,
      },
      {
        email: "priya@aarogyaclinic.in",
        passwordHash: hashPassword("doctor123"),
        name: "Dr. Priya Nair",
        role: "DOCTOR",
        clinicId: clinic1.id,
        doctorId: doc2.id,
      },
    ],
  });

  const srv1 = await prisma.service.create({
    data: {
      clinicId: clinic1.id,
      name: "OPD General Consultation",
      category: "Consultation",
      durationMin: 15,
      price: 500,
      description: "Comprehensive OPD consultation & digital Rx",
    },
  });
  const srv2 = await prisma.service.create({
    data: {
      clinicId: clinic1.id,
      name: "ECG & Vitals Checkup",
      category: "Diagnostics",
      durationMin: 20,
      price: 850,
      description: "12-lead ECG + BP, Sugar & SpO2",
    },
  });
  const srv3 = await prisma.service.create({
    data: {
      clinicId: clinic1.id,
      name: "Pediatric Consultation",
      category: "Consultation",
      durationMin: 20,
      price: 600,
      description: "Child wellness, fever & immunization advice",
    },
  });

  await prisma.whatsAppAgentConfig.create({
    data: {
      clinicId: clinic1.id,
      agentName: "Aarogya AI Assistant",
      isEnabled: true,
      whatsappNumber: "+91 98110 44221",
      providerMode: "SIMULATOR",
      tone: "WARM_PROFESSIONAL",
      welcomeMessage:
        "Namaste! Welcome to Aarogya Care Polyclinic. Main aapki kya madad kar sakti hoon? You can book an appointment, check fees, or ask clinic timings.",
      systemPrompt:
        "You are the friendly AI WhatsApp receptionist for Aarogya Care Polyclinic in Bengaluru. Help patients check timings, fees, book slots with Dr. Rohan Sharma or Dr. Priya Nair, and escalate emergencies.",
      faqJson: JSON.stringify([
        {
          q: "What are your clinic timings?",
          a: "We are open Mon-Sat 9:30 AM to 8:00 PM, and Sunday 10:00 AM to 1:30 PM.",
        },
        {
          q: "What is the consultation fee?",
          a: "OPD General Consultation with Dr. Rohan is ₹500, and Pediatric Consultation with Dr. Priya is ₹600.",
        },
        {
          q: "Where is the clinic located?",
          a: "42, MG Road, Indiranagar, Bengaluru (next to Metro Pillar 48).",
        },
      ]),
      autoBookAppointments: true,
      autoSendReminders: true,
      handoffKeywords: "emergency,chest pain,bleeding,unconscious,human,reception",
    },
  });

  const pat1 = await prisma.patient.create({
    data: {
      clinicId: clinic1.id,
      name: "Amitabh Kulkarni",
      phone: "+91 98201 55412",
      age: "42",
      gender: "Male",
      bloodGroup: "O+",
      allergies: "Penicillin",
      notes: "Mild hypertension on regular monitoring",
    },
  });

  const pat2 = await prisma.patient.create({
    data: {
      clinicId: clinic1.id,
      name: "Sneha Deshmukh",
      phone: "+91 98450 22918",
      age: "29",
      gender: "Female",
      bloodGroup: "B+",
      allergies: "None",
      notes: "Seasonal allergic rhinitis",
    },
  });

  const pat3 = await prisma.patient.create({
    data: {
      clinicId: clinic1.id,
      name: "Aarav Joshi",
      phone: "+91 98802 19283",
      age: "6",
      gender: "Male",
      bloodGroup: "A+",
      allergies: "Dust",
      notes: "Pediatric wellness & flu shot tracking",
    },
  });

  const appt1 = await prisma.appointment.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat1.id,
      doctorId: doc1.id,
      serviceId: srv1.id,
      scheduledAt: daysOffsetAt(0, 10, 30),
      durationMin: 15,
      status: "COMPLETED",
      source: "WHATSAPP_AI",
      reason: "BP follow-up and fatigue",
      clinicalNotes: "BP 132/84 mmHg. Continue Telmisartan 40mg OD.",
      prescription:
        "1. Tab Telma 40mg - 1-0-0 after breakfast\n2. Cap Neurobion Forte - 0-1-0 for 15 days",
      vitalsJson: JSON.stringify({ bp: "132/84", temp: "98.4°F", spo2: "99%", pulse: "76" }),
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat2.id,
      doctorId: doc1.id,
      serviceId: srv2.id,
      scheduledAt: daysOffsetAt(0, 16, 30),
      durationMin: 20,
      status: "CHECKED_IN",
      source: "WHATSAPP_AI",
      reason: "Annual ECG & routine checkup",
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat3.id,
      doctorId: doc2.id,
      serviceId: srv3.id,
      scheduledAt: daysOffsetAt(0, 18, 0),
      durationMin: 20,
      status: "SCHEDULED",
      source: "WHATSAPP_AI",
      reason: "Mild fever & pediatric checkup",
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat3.id,
      doctorId: doc2.id,
      serviceId: srv3.id,
      scheduledAt: daysOffsetAt(-1, 11, 0),
      durationMin: 20,
      status: "COMPLETED",
      source: "WALK_IN",
      reason: "Routine growth check",
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat1.id,
      doctorId: doc1.id,
      serviceId: srv1.id,
      scheduledAt: daysOffsetAt(-2, 15, 0),
      durationMin: 15,
      status: "COMPLETED",
      source: "WHATSAPP_AI",
      reason: "Prescription renewal",
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat2.id,
      doctorId: doc1.id,
      serviceId: srv1.id,
      scheduledAt: daysOffsetAt(1, 11, 0),
      durationMin: 15,
      status: "SCHEDULED",
      source: "WHATSAPP_AI",
      reason: "Follow-up consultation",
    },
  });

  await prisma.invoice.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat1.id,
      appointmentId: appt1.id,
      invoiceNumber: "ARC-2612-1041",
      itemsJson: JSON.stringify([
        { name: "OPD General Consultation", qty: 1, unitPrice: 500, total: 500 },
        { name: "ECG & Vitals Checkup", qty: 1, unitPrice: 850, total: 850 },
      ]),
      subtotal: 1350,
      discount: 0,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 1350,
      status: "PAID",
      paymentMethod: "UPI",
      sentOnWhatsapp: true,
      paidAt: new Date(),
    },
  });

  await prisma.invoice.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat2.id,
      invoiceNumber: "ARC-2612-1042",
      itemsJson: JSON.stringify([
        { name: "ECG & Vitals Checkup", qty: 1, unitPrice: 850, total: 850 },
      ]),
      subtotal: 850,
      discount: 50,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 800,
      status: "PENDING",
      paymentMethod: "UPI",
      sentOnWhatsapp: false,
    },
  });

  const thread1 = await prisma.whatsAppThread.create({
    data: {
      clinicId: clinic1.id,
      patientId: pat2.id,
      contactPhone: "+91 98450 22918",
      contactName: "Sneha Deshmukh",
      status: "AI_ACTIVE",
      unreadCount: 0,
    },
  });

  await prisma.whatsAppMessage.createMany({
    data: [
      {
        threadId: thread1.id,
        sender: "PATIENT",
        body: "Hi, aaj shaam ko Dr. Rohan ka slot milega ECG checkup ke liye?",
        intent: "BOOK_APPOINTMENT",
      },
      {
        threadId: thread1.id,
        sender: "AI_AGENT",
        body: "Namaste Sneha ji! Yes, Dr. Rohan Sharma is available today at 4:30 PM for ECG & Vitals Checkup (₹850). Your slot has been confirmed! Clinic address: 42, MG Road, Indiranagar.",
        intent: "BOOK_APPOINTMENT",
      },
    ],
  });

  // 2. Dental Studio
  const clinic2 = await prisma.clinic.create({
    data: {
      name: "PearlSmile Dental Studio",
      slug: "pearlsmile-dental",
      practiceType: "DENTAL",
      tagline: "Painless Dentistry, Implants & Aligners",
      phone: "+91 99203 77810",
      email: "hello@pearlsmile.in",
      address: "204, Crest Plaza, Bandra West",
      city: "Mumbai",
      currency: "INR",
      taxRate: 0,
      brandColor: "#0369a1",
      monthlyFee: 5999,
      setupStatus: "ACTIVE",
      planTier: "PRO",
      workingHoursJson: JSON.stringify({
        monSat: "10:00 AM - 08:30 PM",
        sunday: "Closed",
      }),
    },
  });

  const denDoc = await prisma.doctor.create({
    data: {
      clinicId: clinic2.id,
      name: "Dr. Ananya Verma",
      specialty: "MDS Endodontist",
      qualification: "BDS, MDS",
      consultationFee: 600,
      color: "#0369a1",
    },
  });

  await prisma.user.create({
    data: {
      email: "ananya@pearlsmile.in",
      passwordHash: hashPassword("doctor123"),
      name: "Dr. Ananya Verma",
      role: "CLINIC_ADMIN",
      clinicId: clinic2.id,
      doctorId: denDoc.id,
    },
  });

  await prisma.service.create({
    data: {
      clinicId: clinic2.id,
      name: "Dental Checkup & Digital X-Ray",
      category: "Consultation",
      durationMin: 20,
      price: 600,
      description: "Full oral exam + RVG X-ray",
    },
  });
  const denSrv2 = await prisma.service.create({
    data: {
      clinicId: clinic2.id,
      name: "Ultrasonic Scaling & Polishing",
      category: "Hygiene",
      durationMin: 30,
      price: 1500,
      description: "Deep teeth cleaning & stain removal",
    },
  });

  await prisma.whatsAppAgentConfig.create({
    data: {
      clinicId: clinic2.id,
      agentName: "PearlAI Smile Desk",
      isEnabled: true,
      whatsappNumber: "+91 99203 77810",
      providerMode: "SIMULATOR",
      tone: "WARM_PROFESSIONAL",
      welcomeMessage:
        "Hello! Welcome to PearlSmile Dental Studio. How can I help with your dental checkup, scaling, or aligner appointment?",
      systemPrompt:
        "You are the AI receptionist for PearlSmile Dental Studio in Mumbai. Book dental visits and answer pricing/painless procedure FAQs.",
      faqJson: JSON.stringify([
        {
          q: "Scaling / cleaning price?",
          a: "Ultrasonic Scaling & Polishing is ₹1,500 and takes 30 minutes.",
        },
        {
          q: "Root canal cost?",
          a: "Single-sitting painless RCT starts at ₹4,500.",
        },
      ]),
      autoBookAppointments: true,
      autoSendReminders: true,
      handoffKeywords: "swelling,severe pain,accident,broken tooth,human",
    },
  });

  const denPat = await prisma.patient.create({
    data: {
      clinicId: clinic2.id,
      name: "Karan Malhotra",
      phone: "+91 98192 88321",
      age: "34",
      gender: "Male",
      allergies: "Latex",
      notes: "Sensitivity on lower right molar (#46)",
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic2.id,
      patientId: denPat.id,
      doctorId: denDoc.id,
      serviceId: denSrv2.id,
      scheduledAt: daysOffsetAt(0, 15, 0),
      durationMin: 30,
      status: "CHECKED_IN",
      source: "WHATSAPP_AI",
      reason: "6-month scaling & molar sensitivity check",
    },
  });

  await prisma.invoice.create({
    data: {
      clinicId: clinic2.id,
      patientId: denPat.id,
      invoiceNumber: "PSL-2612-2001",
      itemsJson: JSON.stringify([
        { name: "Dental Checkup & Digital X-Ray", qty: 1, unitPrice: 600, total: 600 },
        { name: "Ultrasonic Scaling & Polishing", qty: 1, unitPrice: 1500, total: 1500 },
      ]),
      subtotal: 2100,
      discount: 100,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 2000,
      status: "PAID",
      paymentMethod: "CARD",
      sentOnWhatsapp: true,
      paidAt: new Date(),
    },
  });

  // 3. Veterinary Clinic
  const clinic3 = await prisma.clinic.create({
    data: {
      name: "Paws & Claws Vet Hospital",
      slug: "paws-and-claws-vet",
      practiceType: "VETERINARY",
      tagline: "24x7 Pet Care, Vaccinations & Surgery",
      phone: "+91 97114 66200",
      email: "care@pawsandclaws.vet",
      address: "18, Golf Course Road, Sector 42",
      city: "Gurugram",
      currency: "INR",
      taxRate: 0,
      brandColor: "#b45309",
      monthlyFee: 7999,
      setupStatus: "ACTIVE",
      planTier: "ENTERPRISE",
      workingHoursJson: JSON.stringify({
        monSat: "09:00 AM - 09:00 PM",
        sunday: "10:00 AM - 06:00 PM",
      }),
    },
  });

  const vetDoc = await prisma.doctor.create({
    data: {
      clinicId: clinic3.id,
      name: "Dr. Kabir Mehta",
      specialty: "Veterinary Surgeon",
      qualification: "BVSc & AH, MVSc",
      consultationFee: 600,
      color: "#b45309",
    },
  });

  await prisma.user.create({
    data: {
      email: "kabir@pawsandclaws.vet",
      passwordHash: hashPassword("doctor123"),
      name: "Dr. Kabir Mehta",
      role: "CLINIC_ADMIN",
      clinicId: clinic3.id,
      doctorId: vetDoc.id,
    },
  });

  await prisma.service.create({
    data: {
      clinicId: clinic3.id,
      name: "Pet Wellness & Vet Consultation",
      category: "Consultation",
      durationMin: 20,
      price: 600,
      description: "Full nose-to-tail exam for dogs & cats",
    },
  });
  const vetSrv2 = await prisma.service.create({
    data: {
      clinicId: clinic3.id,
      name: "7-in-1 / Rabies Vaccination",
      category: "Vaccination",
      durationMin: 15,
      price: 950,
      description: "Annual immunization + vaccine passport stamp",
    },
  });

  await prisma.whatsAppAgentConfig.create({
    data: {
      clinicId: clinic3.id,
      agentName: "PawsBot Vet Concierge",
      isEnabled: true,
      whatsappNumber: "+91 97114 66200",
      providerMode: "SIMULATOR",
      tone: "FRIENDLY_HINGLISH",
      welcomeMessage:
        "Woof & Meow! Welcome to Paws & Claws Vet Hospital. Tell us your pet's name and how we can help today!",
      systemPrompt:
        "You are the caring AI WhatsApp assistant for Paws & Claws Vet Hospital. Collect pet name, species, and owner name for appointments.",
      faqJson: JSON.stringify([
        {
          q: "Do you treat cats and rabbits?",
          a: "Yes! We treat dogs, cats, rabbits, and birds with separate cat-friendly waiting rooms.",
        },
        {
          q: "Vaccination charges?",
          a: "Annual 7-in-1 or Anti-Rabies vaccination is ₹950 including digital vaccine record.",
        },
      ]),
      autoBookAppointments: true,
      autoSendReminders: true,
      handoffKeywords: "poison,bleeding,accident,seizure,not breathing,emergency",
    },
  });

  const pet1 = await prisma.patient.create({
    data: {
      clinicId: clinic3.id,
      name: "Bruno",
      ownerName: "Vikram Kapoor",
      species: "Dog",
      breed: "Golden Retriever",
      age: "3 yrs",
      gender: "Male",
      phone: "+91 98104 33901",
      allergies: "Chicken-based treats",
      notes: "Weight 29kg. Due for annual rabies booster.",
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic3.id,
      patientId: pet1.id,
      doctorId: vetDoc.id,
      serviceId: vetSrv2.id,
      scheduledAt: daysOffsetAt(0, 17, 15),
      durationMin: 15,
      status: "SCHEDULED",
      source: "WHATSAPP_AI",
      reason: "Annual rabies booster & tick check",
    },
  });

  await prisma.invoice.create({
    data: {
      clinicId: clinic3.id,
      patientId: pet1.id,
      invoiceNumber: "PCW-2612-3011",
      itemsJson: JSON.stringify([
        { name: "Pet Wellness & Vet Consultation", qty: 1, unitPrice: 600, total: 600 },
        { name: "7-in-1 / Rabies Vaccination", qty: 1, unitPrice: 950, total: 950 },
      ]),
      subtotal: 1550,
      discount: 0,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 1550,
      status: "PAID",
      paymentMethod: "UPI",
      sentOnWhatsapp: true,
      paidAt: new Date(),
    },
  });

  console.log("Seeded Agency Admin, 3 clinics, users, and rich demo data.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
