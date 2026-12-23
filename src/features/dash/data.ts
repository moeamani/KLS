import { examType, SKILLS, type Skill } from '@/data/examTypes';
import type { SeedData } from '@/data/seed';
import { BOOKING_META, bookingStatus, reportAvailable, type EffectiveBooking, type Tone } from '@/data/status';
import { bookingScores, examWindow } from '@/store/selectors';
import type { MockBooking, MockSession, SpeakingSlot } from '@/types';
import type { ChipColor } from '@/components/base/badges/chip';

// Everything the dashboards read, derived from the one store. No dashboard keeps its own copy.

export const skillsOf = (b: MockBooking): Skill[] => b.skills ?? SKILLS;
export const sessionOf = (s: SeedData, b: MockBooking) => s.mockSessions.find((m) => m.id === b.sessionId);
export const slotOf = (s: SeedData, b: MockBooking): SpeakingSlot | undefined => sessionOf(s, b)?.slots.find((x) => x.id === b.slotId);
export const studentOf = (s: SeedData, id: string) => s.students.find((x) => x.id === id);
export const kindTitle = (b: MockBooking) => (b.kind ? examType(b.kind).title : 'ماک کامل چهارمهارت');
export const moduleTitle = (m: MockBooking['module']) => (m === 'academic' ? 'Academic' : 'General');

/** Tone → BoardUI chip colour, already remapped to KLS colours in boardui.css. */
export const TONE_CHIP: Record<Tone, ChipColor> = { default: 'neutral', accent: 'blue', success: 'lime', warning: 'yellow', danger: 'rose' };
export const bookingChip = (b: MockBooking, audience: 'staff' | 'student' = 'staff') => {
  const status = audience === 'student' && b.status === 'released' && !reportAvailable(b)
    ? 'awaiting_grading'
    : bookingStatus(b);
  const meta = BOOKING_META[status];
  return { status, label: audience === 'student' ? meta.student ?? meta.label : meta.label, color: TONE_CHIP[meta.tone] };
};

/** What the candidate can do with a booking right now, as one primary action. */
export type BookingAction = { kind: 'start' | 'resume' | 'pass' | 'result' | 'pay' | 'none'; label: string; to?: string };
export const bookingAction = (s: SeedData, b: MockBooking): BookingAction => {
  const status = bookingStatus(b);
  const session = sessionOf(s, b);
  if (reportAvailable(b)) return { kind: 'result', label: 'دیدن کارنامه', to: `/exam/${b.id}/result` };
  if (status === 'in_progress') return { kind: 'resume', label: 'ادامه آزمون', to: `/exam/${b.id}` };
  if (status === 'confirmed' && session) {
    const win = examWindow(session);
    const written = skillsOf(b).some((k) => k !== 'speaking');
    if (written && b.delivery === 'online' && win.open) return { kind: 'start', label: 'ورود به آزمون', to: `/exam/${b.id}` };
    return { kind: 'pass', label: 'کارت ورود', to: `/exam/${b.id}/pass` };
  }
  if (status === 'held') return { kind: 'pay', label: 'تکمیل پرداخت', to: '/exam' };
  return { kind: 'none', label: '' };
};

// ---------- candidate ----------
export const myBookings = (s: SeedData, studentId: string) =>
  s.bookings.filter((b) => b.studentId === studentId).sort((a, b) => (sessionOf(s, b)?.at ?? '').localeCompare(sessionOf(s, a)?.at ?? ''));

export const nextBooking = (s: SeedData, studentId: string) =>
  myBookings(s, studentId)
    .filter((b) => ['confirmed', 'in_progress'].includes(bookingStatus(b)))
    .sort((a, b) => (sessionOf(s, a)?.at ?? '').localeCompare(sessionOf(s, b)?.at ?? ''))[0];

export interface BandPoint { id: string; at: string; title: string; overall?: number; listening?: number; reading?: number; writing?: number; speaking?: number }
export const bandHistory = (s: SeedData, studentId: string): BandPoint[] =>
  myBookings(s, studentId)
    .filter(reportAvailable)
    .map((b) => {
      const session = sessionOf(s, b);
      const sc = bookingScores(b, session);
      return { id: b.id, at: session?.at ?? b.createdAt, title: session?.title ?? b.code, overall: sc.overall, listening: sc.listening?.band, reading: sc.reading?.band, writing: sc.writing, speaking: sc.speaking };
    })
    .sort((a, b) => a.at.localeCompare(b.at));

// ---------- examiner ----------
export interface WritingItem { booking: MockBooking; session?: MockSession; remark: boolean; waitingSince: string }
export const writingQueue = (s: SeedData, examinerId: string): WritingItem[] =>
  s.bookings
    .filter((b) =>
      (b.status === 'awaiting_grading' && b.writingExaminerId === examinerId && !b.writing && skillsOf(b).includes('writing')) ||
      (b.remark?.skill === 'writing' && b.remark.status === 'approved' && b.remark.examinerId === examinerId))
    .map((b) => ({ booking: b, session: sessionOf(s, b), remark: b.remark?.status === 'approved' && b.remark.skill === 'writing', waitingSince: b.attempt?.submittedAt ?? b.createdAt }))
    .sort((a, b) => a.waitingSince.localeCompare(b.waitingSince));

export interface SpeakingItem { booking: MockBooking; session?: MockSession; slot: SpeakingSlot; remark: boolean; due: boolean }
export const speakingQueue = (s: SeedData, examinerId: string): SpeakingItem[] => {
  const items: SpeakingItem[] = [];
  for (const b of s.bookings) {
    if (!skillsOf(b).includes('speaking')) continue;
    const slot = slotOf(s, b);
    const remark = b.remark?.skill === 'speaking' && b.remark.status === 'approved' && b.remark.examinerId === examinerId;
    const mine = slot?.examinerId === examinerId && !b.speaking && !b.speakingNoShow && ['confirmed', 'in_progress', 'awaiting_grading'].includes(bookingStatus(b));
    if (!slot || (!mine && !remark)) continue;
    items.push({ booking: b, session: sessionOf(s, b), slot, remark, due: new Date(slot.at).getTime() <= Date.now() + 15 * 60_000 });
  }
  return items.sort((a, b) => a.slot.at.localeCompare(b.slot.at));
};

export const gradedBy = (s: SeedData, examinerId: string) =>
  s.bookings.filter((b) => b.writing?.examinerId === examinerId || b.speaking?.examinerId === examinerId);

// ---------- admin ----------
export const countBy = (bookings: MockBooking[]) => {
  const out: Partial<Record<EffectiveBooking, number>> = {};
  bookings.forEach((b) => { const k = bookingStatus(b); out[k] = (out[k] ?? 0) + 1; });
  return out;
};

/** Money actually paid for mock bookings (refunds already netted out). */
export const examRevenue = (s: SeedData) => {
  const ids = new Set(s.bookings.map((b) => b.invoiceId));
  return s.invoices
    .filter((inv) => ids.has(inv.id))
    .reduce((sum, inv) => sum + inv.payments.reduce((p, x) => p + x.amount, 0), 0);
};
