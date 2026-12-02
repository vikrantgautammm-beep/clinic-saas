export interface Doctor {
  id: string;
  clinicId: string;
  name: string;
  specialty: string;
  qualification: string;
  consultationFee: number;
  phone: string;
  color: string;
  isActive: boolean;
}

export interface UserSummary {
  id: string;
  email: string;
  name: string;
  role: string;
  doctorId: string | null;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  clinicId: string | null;
  doctorId: string | null;
  clinic?: {
    id: string;
    name: string;
    slug: string;
    practiceType: string;
    brandColor: string;
  } | null;
  doctor?: {
    id: string;
    name: string;
    specialty: string;
  } | null;
}

export interface Service {
  id: string;
  clinicId: string;
  name: string;
  category: string;
  durationMin: number;
  price: number;
  description: string;
  isActive: boolean;
}

export interface WhatsAppAgentConfig {
  id: string;
  clinicId: string;
  agentName: string;
  isEnabled: boolean;
  whatsappNumber: string;
  phoneNumberId: string;
  whatsappAccessToken?: string;
  geminiApiKey?: string;
  providerMode: string;
  tone: string;
  welcomeMessage: string;
  systemPrompt: string;
  faqJson: string;
  autoBookAppointments: boolean;
  autoSendReminders: boolean;
  handoffKeywords: string;
  awayMessage: string;
}

export interface Patient {
  id: string;
  clinicId: string;
  name: string;
  phone: string;
  email: string;
  age: string;
  gender: string;
  bloodGroup: string;
  allergies: string;
  ownerName: string;
  species: string;
  breed: string;
  notes: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  clinicId: string;
  patientId: string;
  doctorId: string | null;
  serviceId: string | null;
  scheduledAt: string;
  durationMin: number;
  status: string;
  source: string;
  reason: string;
  clinicalNotes: string;
  prescription: string;
  vitalsJson: string;
  patient: Patient;
  doctor: Doctor | null;
  service: Service | null;
}

export interface InvoiceItem {
  name: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  clinicId: string;
  patientId: string;
  appointmentId: string | null;
  invoiceNumber: string;
  itemsJson: string;
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  notes: string;
  sentOnWhatsapp: boolean;
  issuedAt: string;
  paidAt: string | null;
  patient: Patient;
}

export interface WhatsAppMessage {
  id: string;
  threadId: string;
  sender: string;
  body: string;
  intent: string;
  metadataJson: string;
  createdAt: string;
}

export interface WhatsAppThread {
  id: string;
  clinicId: string;
  patientId: string | null;
  contactPhone: string;
  contactName: string;
  status: string;
  lastMessageAt: string;
  unreadCount: number;
  patient: Patient | null;
  messages: WhatsAppMessage[];
}

export interface ClinicSummary {
  id: string;
  name: string;
  slug: string;
  practiceType: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  currency: string;
  taxRate: number;
  brandColor: string;
  monthlyFee: number;
  workingHoursJson: string;
  setupStatus: string;
  planTier: string;
  agentConfig: WhatsAppAgentConfig | null;
  users?: UserSummary[];
  _count: {
    doctors: number;
    patients: number;
    appointments: number;
    invoices: number;
    threads: number;
  };
}

export interface ClinicDetail extends Omit<ClinicSummary, "_count"> {
  users?: UserSummary[];
  doctors: Doctor[];
  services: Service[];
  patients: Patient[];
  appointments: Appointment[];
  invoices: Invoice[];
  threads: WhatsAppThread[];
}
