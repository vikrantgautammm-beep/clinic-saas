# ClinicFlow AI — Multi-Practice SaaS & Desktop Software

All-in-one **AI WhatsApp Agent, Appointment Scheduler, Patient/Pet CRM, and Billing System** for Doctors, General Clinics, Dentists, Vets, Physiotherapists, and Dermatologists.

## Features
- **Multi-Tenant Agency Admin**: Onboard new client clinics in 1 click with pre-configured practice templates (Doctor, Dental, Veterinary, Physio, Dermatology).
- **AI WhatsApp Agent Studio**:
  - Built-in live WhatsApp simulator that answers FAQs, clinic timings, and fees, and **auto-books appointments** directly into the clinic's calendar.
  - Human takeover & emergency keyword escalation.
  - Ready for Meta WhatsApp Cloud API (`/api/whatsapp/webhook`) and OpenAI / Gemini API keys via `.env`.
- **Appointments & Clinical Notes**: Queue management, status tracking, specialty-specific visit notes & prescriptions.
- **Patients & Pets Directory**: Automatically adapts fields (e.g., Pet Name, Species, Breed, Owner for Vets; Age, Gender, Blood Group for Doctors/Dentists).
- **Billing & Printable Invoices**: Multi-item bill builder, GST/tax, discount, UPI/Cash/Card tracking, and print/PDF receipt.
- **Dual Mode**: Runs as a **Web SaaS** and as a **Windows Desktop App** via Electron.

## Running Locally (Windows PowerShell)
Note: Use `npm.cmd` / `npx.cmd` if PowerShell blocks `.ps1` scripts.

```powershell
# 1. Start Web SaaS
npm.cmd run dev

# 2. Or launch Web SaaS + Windows Desktop App together
npm.cmd run desktop
```
