import type { HolidayItem } from '../../types';

/**
 * India Holidays 2027 (Delhi NCR friendly).
 * Fixed-date holidays are exact. Lunar/regional festival dates are best estimates
 * and flagged with isLunar: true so the UI displays a "verify date" badge and lets you edit.
 */
export const SEED_HOLIDAYS_2027: HolidayItem[] = [
  { id: 'hol_ny', date: '2027-01-01', name: "New Year's Day", type: 'optional', isLunar: false, notes: 'Kickoff of 12-week GenAI sprint' },
  { id: 'hol_ms', date: '2027-01-14', name: 'Makar Sankranti / Pongal', type: 'festival', isLunar: false, notes: 'Solar festival — verify local state holiday list' },
  { id: 'hol_rd', date: '2027-01-26', name: 'Republic Day', type: 'national', isLunar: false, notes: 'Fixed national holiday' },
  { id: 'hol_vp', date: '2027-02-11', name: 'Vasant Panchami', type: 'optional', isLunar: true, notes: 'Lunar date — verify with Delhi Govt calendar' },
  { id: 'hol_msv', date: '2027-03-06', name: 'Maha Shivratri', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_eidf', date: '2027-03-10', name: 'Eid-ul-Fitr (Id-ul-Fitr)', type: 'festival', isLunar: true, notes: 'Subject to moon sighting — verify' },
  { id: 'hol_holi', date: '2027-03-22', name: 'Holi (Dhulandi)', type: 'festival', isLunar: true, notes: 'Lunar date (Phalguna Purnima) — verify' },
  { id: 'hol_gf', date: '2027-03-26', name: 'Good Friday', type: 'festival', isLunar: true, notes: 'Moveable Christian date' },
  { id: 'hol_rn', date: '2027-04-15', name: 'Ram Navami', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_amb', date: '2027-04-14', name: 'Dr. B.R. Ambedkar Jayanti', type: 'optional', isLunar: false, notes: 'Fixed date' },
  { id: 'hol_mvj', date: '2027-04-19', name: 'Mahavir Jayanti', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_eida', date: '2027-05-17', name: 'Eid-ul-Zuha (Bakrid)', type: 'festival', isLunar: true, notes: 'Subject to moon sighting — verify' },
  { id: 'hol_bp', date: '2027-05-20', name: 'Buddha Purnima', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_muh', date: '2027-06-16', name: 'Muharram', type: 'optional', isLunar: true, notes: 'Subject to moon sighting — verify' },
  { id: 'hol_id', date: '2027-08-15', name: 'Independence Day', type: 'national', isLunar: false, notes: 'Fixed national holiday' },
  { id: 'hol_rb', date: '2027-08-17', name: 'Raksha Bandhan', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_jm', date: '2027-08-25', name: 'Janmashtami', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_gc', date: '2027-09-04', name: 'Ganesh Chaturthi', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_gj', date: '2027-10-02', name: 'Gandhi Jayanti', type: 'national', isLunar: false, notes: 'Fixed national holiday' },
  { id: 'hol_dus', date: '2027-10-09', name: 'Dussehra (Vijayadashami)', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_diw', date: '2027-10-29', name: 'Diwali (Deepavali)', type: 'festival', isLunar: true, notes: 'Major festival — verify exact Muhurat date' },
  { id: 'hol_gp', date: '2027-11-14', name: 'Guru Nanak Jayanti', type: 'festival', isLunar: true, notes: 'Lunar date — verify' },
  { id: 'hol_xmas', date: '2027-12-25', name: 'Christmas Day', type: 'national', isLunar: false, notes: 'Fixed holiday' },
];
