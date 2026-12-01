export type PracticeType =
  | "GENERAL_CLINIC"
  | "DENTAL"
  | "VETERINARY"
  | "PHYSIO"
  | "DERMATOLOGY";

export interface PracticeTemplate {
  type: PracticeType;
  label: string;
  shortLabel: string;
  badgeColor: string;
  patientLabel: string;
  patientPluralLabel: string;
  practitionerLabel: string;
  visitNoteTitle: string;
  visitNotePlaceholder: string;
  isVet: boolean;
  isDental: boolean;
  defaultServices: Array<{
    name: string;
    category: string;
    durationMin: number;
    price: number;
    description: string;
  }>;
  defaultFaqs: Array<{ q: string; a: string }>;
  defaultSystemPrompt: string;
}

export const PRACTICE_TEMPLATES: Record<PracticeType, PracticeTemplate> = {
  GENERAL_CLINIC: {
    type: "GENERAL_CLINIC",
    label: "Doctor / General Clinic",
    shortLabel: "Medical Clinic",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    patientLabel: "Patient",
    patientPluralLabel: "Patients",
    practitionerLabel: "Doctor",
    visitNoteTitle: "Clinical Notes & Rx",
    visitNotePlaceholder: "Chief complaints, BP/Temp vitals, diagnosis, and prescription...",
    isVet: false,
    isDental: false,
    defaultServices: [
      {
        name: "OPD General Consultation",
        category: "Consultation",
        durationMin: 15,
        price: 500,
        description: "In-clinic physician consultation and prescription",
      },
      {
        name: "Follow-up Review",
        category: "Consultation",
        durationMin: 10,
        price: 300,
        description: "Follow-up visit within 7 days",
      },
      {
        name: "ECG & Vitals Checkup",
        category: "Diagnostics",
        durationMin: 20,
        price: 850,
        description: "12-lead ECG with blood pressure & SpO2 screening",
      },
      {
        name: "Annual Health Panel",
        category: "Diagnostics",
        durationMin: 30,
        price: 1800,
        description: "CBC, Sugar, Lipid & Liver screening package",
      },
    ],
    defaultFaqs: [
      {
        q: "What are the OPD timings?",
        a: "We are open Monday to Saturday from 9:30 AM to 8:00 PM, and Sunday 10:00 AM to 1:30 PM.",
      },
      {
        q: "What is the consultation fee?",
        a: "Standard OPD consultation is ₹500 and follow-up within 7 days is ₹300.",
      },
      {
        q: "Do you accept walk-in patients?",
        a: "Yes, walk-ins are welcome, though booking a WhatsApp slot avoids waiting time.",
      },
    ],
    defaultSystemPrompt:
      "You are the friendly AI WhatsApp receptionist for a general medical clinic. Help patients check timings, consultation fees, book appointments, and escalate urgent medical emergencies immediately to clinic staff.",
  },
  DENTAL: {
    type: "DENTAL",
    label: "Dental Studio & Orthodontics",
    shortLabel: "Dental",
    badgeColor: "bg-sky-100 text-sky-800 border-sky-200",
    patientLabel: "Patient",
    patientPluralLabel: "Patients",
    practitionerLabel: "Dentist",
    visitNoteTitle: "Tooth Chart & Dental Notes",
    visitNotePlaceholder: "Tooth # (FDI), procedure performed, X-ray findings, post-care instructions...",
    isVet: false,
    isDental: true,
    defaultServices: [
      {
        name: "Dental Checkup & Digital X-Ray",
        category: "Consultation",
        durationMin: 20,
        price: 600,
        description: "Oral exam and RVG digital radiograph",
      },
      {
        name: "Ultrasonic Scaling & Polishing",
        category: "Hygiene",
        durationMin: 30,
        price: 1500,
        description: "Full-mouth plaque & tartar removal",
      },
      {
        name: "Root Canal Treatment (Single Sitting)",
        category: "Endodontics",
        durationMin: 60,
        price: 4500,
        description: "Painless rotary RCT",
      },
      {
        name: "Composite Tooth Filling",
        category: "Restorative",
        durationMin: 30,
        price: 1800,
        description: "Tooth-colored aesthetic restoration",
      },
    ],
    defaultFaqs: [
      {
        q: "How much does teeth cleaning (scaling) cost?",
        a: "Ultrasonic scaling & polishing starts at ₹1,500 and takes about 30 minutes.",
      },
      {
        q: "Is root canal treatment painful?",
        a: "No! We use modern local anesthesia and rotary endodontics for a painless experience.",
      },
    ],
    defaultSystemPrompt:
      "You are the AI WhatsApp coordinator for a dental studio. Help patients book dental checkups, cleanings, braces/aligner consultations, and RCT slots. Escalate severe toothache, facial swelling, or trauma to the dentist immediately.",
  },
  VETERINARY: {
    type: "VETERINARY",
    label: "Veterinary & Pet Care Clinic",
    shortLabel: "Veterinary",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    patientLabel: "Pet",
    patientPluralLabel: "Pets & Owners",
    practitionerLabel: "Vet",
    visitNoteTitle: "Vet Exam, Weight & Vaccination",
    visitNotePlaceholder: "Pet weight (kg), temperature, coat/ears exam, vaccines administered, deworming due date...",
    isVet: true,
    isDental: false,
    defaultServices: [
      {
        name: "Pet Wellness & Vet Consultation",
        category: "Consultation",
        durationMin: 20,
        price: 600,
        description: "Nose-to-tail physical checkup for dogs, cats & small pets",
      },
      {
        name: "7-in-1 / Rabies Vaccination",
        category: "Vaccination",
        durationMin: 15,
        price: 950,
        description: "Annual immunization with vaccination record update",
      },
      {
        name: "Deworming & Tick Treatment",
        category: "Preventive",
        durationMin: 15,
        price: 700,
        description: "Weight-based antiparasitic dosing",
      },
      {
        name: "Full Grooming & Medicated Bath",
        category: "Grooming",
        durationMin: 60,
        price: 1600,
        description: "Bath, nail trim, ear cleaning & coat brushing",
      },
    ],
    defaultFaqs: [
      {
        q: "Do you treat both dogs and cats?",
        a: "Yes! Our vets care for dogs, cats, rabbits, and birds with separate waiting zones.",
      },
      {
        q: "What vaccines do puppies need?",
        a: "Puppies start DHPPiL (7-in-1) at 6-8 weeks followed by boosters and anti-rabies at 12 weeks.",
      },
    ],
    defaultSystemPrompt:
      "You are the caring AI WhatsApp assistant for a veterinary pet hospital. Ask for the pet's name, species (dog/cat), and owner name when booking appointments. Immediately flag poisoning, breathing distress, or accidents as human handoff.",
  },
  PHYSIO: {
    type: "PHYSIO",
    label: "Physiotherapy & Rehab Center",
    shortLabel: "Physiotherapy",
    badgeColor: "bg-violet-100 text-violet-800 border-violet-200",
    patientLabel: "Patient",
    patientPluralLabel: "Patients",
    practitionerLabel: "Physiotherapist",
    visitNoteTitle: "Mobility & Rehab Assessment",
    visitNotePlaceholder: "Pain score (VAS 1-10), ROM degrees, modalities (IFT/Ultrasound), home exercises...",
    isVet: false,
    isDental: false,
    defaultServices: [
      {
        name: "Initial Mobility Assessment",
        category: "Assessment",
        durationMin: 40,
        price: 800,
        description: "Posture, joint ROM, and orthopedic evaluation",
      },
      {
        name: "Physio Session + Electrotherapy",
        category: "Therapy",
        durationMin: 45,
        price: 700,
        description: "Manual therapy, dry needling, and IFT/TENS",
      },
      {
        name: "10-Session Rehab Package",
        category: "Package",
        durationMin: 45,
        price: 6000,
        description: "Structured 10-day recovery program",
      },
    ],
    defaultFaqs: [
      {
        q: "Do I need a doctor's referral?",
        a: "No referral is needed for an initial physiotherapy evaluation, though bring any X-ray/MRI reports.",
      },
    ],
    defaultSystemPrompt:
      "You are the supportive AI WhatsApp assistant for a physiotherapy & sports rehab center. Help patients book assessment and follow-up sessions.",
  },
  DERMATOLOGY: {
    type: "DERMATOLOGY",
    label: "Skin, Hair & Aesthetic Clinic",
    shortLabel: "Dermatology",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-200",
    patientLabel: "Patient",
    patientPluralLabel: "Patients",
    practitionerLabel: "Dermatologist",
    visitNoteTitle: "Skin & Trichology Notes",
    visitNotePlaceholder: "Skin type, lesion/scalp notes, topical regimen, procedure follow-up...",
    isVet: false,
    isDental: false,
    defaultServices: [
      {
        name: "Dermatology Consultation",
        category: "Consultation",
        durationMin: 20,
        price: 800,
        description: "Acne, pigmentation, eczema & hair fall evaluation",
      },
      {
        name: "Hydra-Medi Facial / Peel",
        category: "Procedure",
        durationMin: 45,
        price: 3200,
        description: "Dermatologist-supervised medical facial",
      },
      {
        name: "PRP Hair Restoration Session",
        category: "Trichology",
        durationMin: 45,
        price: 4500,
        description: "Platelet-rich plasma scalp therapy",
      },
    ],
    defaultFaqs: [
      {
        q: "How long does a Hydra-Medi Facial take?",
        a: "About 45 minutes with zero downtime.",
      },
    ],
    defaultSystemPrompt:
      "You are the polished AI WhatsApp concierge for a dermatology & aesthetic clinic. Assist with consultation bookings, procedure pricing, and pre-visit care tips.",
  },
};

export function getPracticeTemplate(type: string): PracticeTemplate {
  if (type in PRACTICE_TEMPLATES) {
    return PRACTICE_TEMPLATES[type as PracticeType];
  }
  return PRACTICE_TEMPLATES.GENERAL_CLINIC;
}
