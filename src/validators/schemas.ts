import { z } from 'zod';

/**
 * Enterprise Zod Schema Definitions
 */

// Public Appointment Booking Schema
export const bookingSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  phone: z.string().trim().regex(/^[0-9+()\s-]{7,25}$/, 'Invalid phone number format'),
  email: z.string().trim().email('Invalid RFC email address').optional().or(z.literal('')),
  date: z.string().optional().or(z.literal('')),
  preferredTimeSlot: z.string().optional().or(z.literal('')),
  timeSlot: z.string().optional().or(z.literal('')),
  doctorId: z.string().optional().or(z.literal('')),
  branchId: z.string().optional().or(z.literal('')),
  symptoms: z.string().max(2000, 'Symptoms note cannot exceed 2000 characters').optional().or(z.literal('')),
  patientAge: z.number().or(z.string()).optional(),
  patientGender: z.string().optional().or(z.literal('')),
  consultationMode: z.string().optional().or(z.literal('')),
  bookingReference: z.string().optional().or(z.literal('')),
  healthIssueDescription: z.string().optional().or(z.literal('')),
  branchName: z.string().optional().or(z.literal('')),
  doctorName: z.string().optional().or(z.literal('')),
  specialty: z.string().optional().or(z.literal('')),
  appointmentDate: z.string().optional().or(z.literal('')),
}).passthrough();

// Public Contact / Lead Submission Schema
export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  phone: z.string().trim().regex(/^[0-9+()\s-]{7,25}$/, 'Invalid phone number format'),
  email: z.string().trim().email('Invalid RFC email address').optional().or(z.literal('')),
  subject: z.string().trim().max(200, 'Subject cannot exceed 200 characters').optional().or(z.literal('')),
  message: z.string().trim().max(2000, 'Message cannot exceed 2000 characters').optional().or(z.literal('')),
  branchId: z.string().optional().or(z.literal('')),
  leadType: z.string().optional().or(z.literal('')),
  packageId: z.string().optional().or(z.literal('')),
  treatmentId: z.string().optional().or(z.literal('')),
  doctorId: z.string().optional().or(z.literal('')),
  rating: z.number().or(z.string()).optional(),
  preferredDate: z.string().optional().or(z.literal('')),
  preferredTimeSlot: z.string().optional().or(z.literal('')),
  symptomsNote: z.string().optional().or(z.literal('')),
}).passthrough();


// Public Feedback Submission Schema
export const feedbackSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  phone: z.string().trim().regex(/^[0-9+()\s-]{7,25}$/, 'Invalid phone number format').optional().or(z.literal('')),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  message: z.string().trim().min(3, 'Feedback message is required').max(2000, 'Feedback cannot exceed 2000 characters'),
}).passthrough();

// Admin User Login Schema
export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
