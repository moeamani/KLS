import type { ComponentType } from 'react';
import {
  RiAwardLine, RiBook2Line, RiCalendarEventLine, RiDashboardLine, RiDraftLine, RiFileList3Line, RiGroupLine, RiHome5Line,
  RiMicLine, RiQuillPenLine, RiSettings4Line, RiTeamLine, RiTicket2Line, RiUserLine,
} from '@remixicon/react';
import { CURRENT } from '@/data/seed';
import type { Panel } from '@/types';

export type Icon = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

/** The four kinds of people who use the dashboards. The store keeps its older panel names. */
export type Role = 'candidate' | 'examiner' | 'author' | 'admin';

export interface RoleInfo {
  panel: Panel;
  userId: string;
  base: string;
  /** Who they are, as one word. */
  title: string;
  /** What their dashboard is for, in one line. */
  blurb: string;
  icon: Icon;
}

export const ROLES: Record<Role, RoleInfo> = {
  candidate: { panel: 'student', userId: CURRENT.student, base: '/me', title: 'داوطلب', blurb: 'آزمون‌های رزروشده، ورود به آزمون و کارنامه‌ها', icon: RiUserLine },
  examiner: { panel: 'teacher', userId: CURRENT.teacher, base: '/examiner', title: 'ممتحن', blurb: 'تصحیح رایتینگ و نمره‌دهی اسپیکینگ', icon: RiQuillPenLine },
  author: { panel: 'author', userId: CURRENT.author, base: '/author', title: 'طراح آزمون', blurb: 'نوشتن، ویرایش و انتشار آزمون‌ها', icon: RiDraftLine },
  admin: { panel: 'admin', userId: CURRENT.admin, base: '/admin', title: 'مدیر آزمون', blurb: 'جلسه‌ها، رزروها، انتشار نتایج و تنظیمات', icon: RiDashboardLine },
};

export const ROLE_ORDER: Role[] = ['candidate', 'examiner', 'author', 'admin'];

export const roleOfPanel = (panel: Panel | undefined): Role | undefined =>
  panel === 'student' ? 'candidate' : panel === 'teacher' ? 'examiner' : panel === 'author' ? 'author' : panel === 'admin' ? 'admin' : undefined;

export interface NavEntry {
  key: string;
  label: string;
  icon: Icon;
  to: string;
  /** Match the path exactly (the role's home). */
  end?: boolean;
}

export const NAV: Record<Role, NavEntry[]> = {
  candidate: [
    { key: 'home', label: 'خانه', icon: RiHome5Line, to: '/me', end: true },
    { key: 'exams', label: 'آزمون‌های من', icon: RiTicket2Line, to: '/me/exams' },
    { key: 'results', label: 'کارنامه‌ها', icon: RiAwardLine, to: '/me/results' },
  ],
  examiner: [
    { key: 'home', label: 'خانه', icon: RiHome5Line, to: '/examiner', end: true },
    { key: 'writing', label: 'صف رایتینگ', icon: RiQuillPenLine, to: '/examiner/writing' },
    { key: 'speaking', label: 'اسپیکینگ', icon: RiMicLine, to: '/examiner/speaking' },
  ],
  author: [
    { key: 'home', label: 'خانه', icon: RiHome5Line, to: '/author', end: true },
    { key: 'tests', label: 'بانک آزمون', icon: RiBook2Line, to: '/author/tests' },
  ],
  admin: [
    { key: 'home', label: 'نمای کلی', icon: RiHome5Line, to: '/admin', end: true },
    { key: 'bookings', label: 'رزروها', icon: RiFileList3Line, to: '/admin/bookings' },
    { key: 'sessions', label: 'جلسه‌های آزمون', icon: RiCalendarEventLine, to: '/admin/sessions' },
    { key: 'candidates', label: 'داوطلبان', icon: RiGroupLine, to: '/admin/candidates' },
    { key: 'team', label: 'تیم', icon: RiTeamLine, to: '/admin/team' },
    { key: 'settings', label: 'تنظیمات آزمون', icon: RiSettings4Line, to: '/admin/settings' },
  ],
};
