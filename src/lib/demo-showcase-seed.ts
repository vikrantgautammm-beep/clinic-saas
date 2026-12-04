import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

let demoSeedPromise: Promise<void> | null = null;

function todayAt(hour: number, minute: number) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

export async function ensureDemoShowcaseClinic(): Promise<void> {
  if (demoSeedPromise) return demoSeedPromise;

  demoSeedPromise = (async () => {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: "demo@vikraft.in" },
        select: { id: true },
      });
      if (existingUser) return;

      let clinic = await prisma.clinic.findUnique({
        where: { slug: "vikraft-demo" },
      });

      if (!clinic) {
        clinic = await prisma.clinic.create({
          data: {
            name: "VIKRAFT Care Polyclinic",
            slug: "vikraft-demo",
            practiceType: "GENERAL_CLINIC",
            tagline: "Smart OPD, Digital Rx & 24/7 WhatsApp AI",
            phone: "+91 88189 80001",
            email: "demo@vikraft.in",
            address: "42, MG Road, Indiranagar",
            city: "Bengaluru",
            currency: "INR",
            taxRate: 0,
            brandColor: "#7C3AED",
            monthlyFee: 1499,
            setupStatus: "ACTIVE",
            planTier: "PRO",
            workingHoursJson: JSON.stringify({
              monSat: "09:30 AM - 08:00 PM",
              sunday: "10:00 AM - 01:30 PM",
            }),
          },
        });
      }

      const doc1 = await prisma.doctor.create({
        data: {
          clinicId: clinic.id,
          name: "Dr. Vikram Mehta",
          specialty: "General Physician",
          qualification: "MBBS, MD (Internal Medicine)",
          consultationFee: 500,
          phone: "+91 88189 80011",
          color: "#7C3AED",
        },
      });

      const doc2 = await prisma.doctor.create({
        data: {
          clinicId: clinic.id,
          name: "Dr. Ananya Rao",
          specialty: "Pediatrician & Family Care",
          qualification: "MBBS, DCH",
          consultationFee: 600,
          phone: "+91 88189 80012",
          color: "#FF7A3D",
        },
      });

      await prisma.user.upsert({
        where: { email: "demo@vikraft.in" },
        update: {},
        create: {
          email: "demo@vikraft.in",
          passwordHash: hashPassword("demo123"),
          name: "Dr. Vikram Mehta",
          role: "CLINIC_ADMIN",
          clinicId: clinic.id,
          doctorId: doc1.id,
        },
      });

      await prisma.user.upsert({
        where: { email: "staff.demo@vikraft.in" },
        update: {},
        create: {
          email: "staff.demo@vikraft.in",
          passwordHash: hashPassword("staff123"),
          name: "Neha Gupta (Front Desk)",
          role: "RECEPTIONIST",
          clinicId: clinic.id,
        },
      });

      const srv1 = await prisma.service.create({
        data: {
          clinicId: clinic.id,
          name: "OPD General Consultation",
          category: "Consultation",
          durationMin: 15,
          price: 500,
          description: "Complete OPD consultation & 1-page digital Rx",
        },
      });

      const srv2 = await prisma.service.create({
        data: {
          clinicId: clinic.id,
          name: "Complete Vitals & ECG Checkup",
          category: "Diagnostics",
          durationMin: 20,
          price: 850,
          description: "12-lead ECG + BP, Sugar & SpO2 screening",
        },
      });

      await prisma.service.create({
        data: {
          clinicId: clinic.id,
          name: "Follow-up & Rx Review",
          category: "Consultation",
          durationMin: 10,
          price: 300,
          description: "Quick follow-up visit & report check",
        },
      });

      await prisma.whatsAppAgentConfig.upsert({
        where: { clinicId: clinic.id },
        update: {},
        create: {
          clinicId: clinic.id,
          agentName: "VIKRAFT AI Receptionist",
          isEnabled: true,
          whatsappNumber: "+91 88189 80001",
          providerMode: "SIMULATOR",
          tone: "WARM_PROFESSIONAL",
          welcomeMessage:
            "Namaste! VIKRAFT Care Polyclinic me aapka swagat hai. Appointment book karne ya fee/timing jaanne ke liye message karein.",
          systemPrompt:
            "You are the friendly Hinglish & English AI WhatsApp receptionist for VIKRAFT Care Polyclinic in Bengaluru.",
          faqJson: JSON.stringify([
            {
              q: "Clinic timings kya hain?",
              a: "Mon-Sat 9:30 AM se 8:00 PM tak, aur Sunday 10:00 AM se 1:30 PM tak khula rehta hai.",
            },
            {
              q: "Consultation fee kitni hai?",
              a: "Dr. Vikram Mehta (General Physician) ki OPD fee ₹500 hai, aur Dr. Ananya Rao (Pediatrician) ki ₹600 hai.",
            },
          ]),
          autoBookAppointments: true,
          autoSendReminders: true,
          handoffKeywords: "emergency,chest pain,bleeding,unconscious,human,reception",
        },
      });

      const aarav = await prisma.patient.create({
        data: {
          clinicId: clinic.id,
          name: "Aarav Sharma",
          phone: "+91 98111 22001",
          age: "34",
          gender: "Male",
          bloodGroup: "O+",
          allergies: "None",
          notes: "Viral fever & sore throat — booked via WhatsApp AI",
        },
      });

      const meera = await prisma.patient.create({
        data: {
          clinicId: clinic.id,
          name: "Meera Nair",
          phone: "+91 98111 22002",
          age: "29",
          gender: "Female",
          bloodGroup: "B+",
          allergies: "Sulfa drugs",
          notes: "Migraine headache & BP monitoring",
        },
      });

      const rohan = await prisma.patient.create({
        data: {
          clinicId: clinic.id,
          name: "Rohan Verma",
          phone: "+91 98111 22003",
          age: "41",
          gender: "Male",
          bloodGroup: "A+",
          allergies: "None",
          notes: "Annual ECG & routine health checkup",
        },
      });

      const priya = await prisma.patient.create({
        data: {
          clinicId: clinic.id,
          name: "Priya Kapoor",
          phone: "+91 98111 22004",
          age: "26",
          gender: "Female",
          bloodGroup: "AB+",
          allergies: "Dust",
          notes: "Seasonal allergic rhinitis",
        },
      });

      const apptAarav = await prisma.appointment.create({
        data: {
          clinicId: clinic.id,
          patientId: aarav.id,
          doctorId: doc1.id,
          serviceId: srv1.id,
          scheduledAt: todayAt(10, 30),
          durationMin: 15,
          status: "CHECKED_IN",
          source: "WHATSAPP_AI",
          reason: "High fever (101°F) & sore throat since 2 days",
          vitalsJson: JSON.stringify({
            bp: "124/80",
            temp: "100.8°F",
            spo2: "98%",
            weight: "72 kg",
          }),
          clinicalNotes: "Acute viral pharyngitis. Throat congested, chest clear.",
          prescription:
            "1. Tab Dolo 650mg — 1 tab SOS for fever (max 3/day)\n2. Tab Azithral 500mg — 1-0-0 x 3 days after food\n3. Warm saline gargles twice daily",
        },
      });

      const apptMeera = await prisma.appointment.create({
        data: {
          clinicId: clinic.id,
          patientId: meera.id,
          doctorId: doc1.id,
          serviceId: srv1.id,
          scheduledAt: todayAt(11, 0),
          durationMin: 20,
          status: "CHECKED_IN",
          source: "WHATSAPP_AI",
          reason: "Migraine headache & BP follow-up",
          vitalsJson: JSON.stringify({
            bp: "130/84",
            temp: "98.4°F",
            spo2: "99%",
            weight: "58 kg",
          }),
          clinicalNotes: "Tension-migraine overlap. Advised hydration & rest.",
          prescription:
            "1. Tab Naprosyn D 500mg — 1 tab SOS\n2. Tab Pan 40mg — 1-0-0 before breakfast x 5 days",
        },
      });

      await prisma.appointment.create({
        data: {
          clinicId: clinic.id,
          patientId: rohan.id,
          doctorId: doc2.id,
          serviceId: srv2.id,
          scheduledAt: todayAt(11, 30),
          durationMin: 20,
          status: "SCHEDULED",
          source: "WALK_IN",
          reason: "Annual ECG & Vitals Checkup",
        },
      });

      const apptPriya = await prisma.appointment.create({
        data: {
          clinicId: clinic.id,
          patientId: priya.id,
          doctorId: doc1.id,
          serviceId: srv1.id,
          scheduledAt: todayAt(9, 45),
          durationMin: 15,
          status: "COMPLETED",
          source: "WHATSAPP_AI",
          reason: "Seasonal allergic rhinitis & sneezing",
          vitalsJson: JSON.stringify({
            bp: "116/76",
            temp: "98.2°F",
            spo2: "99%",
            weight: "54 kg",
          }),
          clinicalNotes: "Mild allergic rhinitis. No wheeze.",
          prescription:
            "1. Tab Montair LC — 0-0-1 at bedtime x 10 days\n2. Nasivion Saline Spray — 2 puffs BD",
        },
      });

      const invSuffix = Math.floor(1000 + Math.random() * 9000);
      await prisma.invoice.createMany({
        data: [
          {
            clinicId: clinic.id,
            patientId: aarav.id,
            appointmentId: apptAarav.id,
            invoiceNumber: `VIK-DEMO-${invSuffix}1`,
            itemsJson: JSON.stringify([
              { name: "OPD General Consultation", qty: 1, unitPrice: 500, total: 500 },
            ]),
            subtotal: 500,
            discount: 0,
            taxRate: 0,
            taxAmount: 0,
            totalAmount: 500,
            status: "PAID",
            paymentMethod: "UPI",
            sentOnWhatsapp: true,
            paidAt: new Date(),
          },
          {
            clinicId: clinic.id,
            patientId: priya.id,
            appointmentId: apptPriya.id,
            invoiceNumber: `VIK-DEMO-${invSuffix}2`,
            itemsJson: JSON.stringify([
              { name: "OPD General Consultation", qty: 1, unitPrice: 500, total: 500 },
              { name: "Complete Vitals & ECG Checkup", qty: 1, unitPrice: 850, total: 850 },
            ]),
            subtotal: 1350,
            discount: 0,
            taxRate: 0,
            taxAmount: 0,
            totalAmount: 1350,
            status: "PAID",
            paymentMethod: "CASH",
            sentOnWhatsapp: true,
            paidAt: new Date(),
          },
          {
            clinicId: clinic.id,
            patientId: meera.id,
            appointmentId: apptMeera.id,
            invoiceNumber: `VIK-DEMO-${invSuffix}3`,
            itemsJson: JSON.stringify([
              { name: "OPD General Consultation", qty: 1, unitPrice: 500, total: 500 },
            ]),
            subtotal: 500,
            discount: 0,
            taxRate: 0,
            taxAmount: 0,
            totalAmount: 500,
            status: "PENDING",
            paymentMethod: "UPI",
            sentOnWhatsapp: false,
          },
        ],
      });

      const threadAarav = await prisma.whatsAppThread.create({
        data: {
          clinicId: clinic.id,
          patientId: aarav.id,
          contactPhone: "+91 98111 22001",
          contactName: "Aarav Sharma",
          status: "AI_ACTIVE",
        },
      });

      await prisma.whatsAppMessage.createMany({
        data: [
          {
            threadId: threadAarav.id,
            sender: "PATIENT",
            body: "Hi, mujhe 2 din se fever aur gala kharab hai. Aaj subah 10:30 AM Dr. Vikram ka slot milega?",
            intent: "BOOK_APPOINTMENT",
          },
          {
            threadId: threadAarav.id,
            sender: "AI_AGENT",
            body: "Namaste Aarav Sharma ji! Yes, Dr. Vikram Mehta ka 10:30 AM slot available hai (Fee: ₹500). Aapka Token #1 confirm kar diya gaya hai.",
            intent: "BOOK_APPOINTMENT",
          },
          {
            threadId: threadAarav.id,
            sender: "PATIENT",
            body: "Thank you! Ghar se kab nikalna hoga?",
            intent: "GENERAL_QUERY",
          },
          {
            threadId: threadAarav.id,
            sender: "AI_AGENT",
            body: "Reminder: Aapka number 15 minutes me aane wala hai (Token #1). Kripya clinic pahunchein.",
            intent: "REMINDER",
          },
        ],
      });

      const threadMeera = await prisma.whatsAppThread.create({
        data: {
          clinicId: clinic.id,
          patientId: meera.id,
          contactPhone: "+91 98111 22002",
          contactName: "Meera Nair",
          status: "AI_ACTIVE",
        },
      });

      await prisma.whatsAppMessage.createMany({
        data: [
          {
            threadId: threadMeera.id,
            sender: "PATIENT",
            body: "Hello, need an appointment at 11:00 AM for migraine follow-up.",
            intent: "BOOK_APPOINTMENT",
          },
          {
            threadId: threadMeera.id,
            sender: "AI_AGENT",
            body: "Confirmed Meera ji! Your Token #2 with Dr. Vikram Mehta is booked for 11:00 AM today.",
            intent: "BOOK_APPOINTMENT",
          },
        ],
      });
    } finally {
      demoSeedPromise = null;
    }
  })();

  return demoSeedPromise;
}
