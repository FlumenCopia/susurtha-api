export declare const SHORT_DAYS: readonly ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export declare const FULL_DAYS: readonly ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export interface MonthlyRule {
    nth: number;
    day: string;
}
export interface BranchScheduleConfig {
    openDays: string[];
    startTime: string;
    endTime: string;
    breakStart?: string;
    breakEnd?: string;
    slotDurationMinutes: number;
    blockedDates?: string[];
}
export interface DoctorBranchAvailabilityInput {
    branchId?: any;
    branchCode?: string;
    branchName?: string;
    days?: string[];
    monthlyRules?: MonthlyRule[];
    useBranchTimings?: boolean;
    startTime?: string;
    endTime?: string;
    breakStart?: string;
    breakEnd?: string;
    slotDurationMinutes?: number;
    timings?: string;
    scheduleSummary?: string;
    timeSlots?: string[];
    blockedDates?: string[];
    maxPatientsPerSlot?: number;
}
export interface ParsedDateKey {
    dateKey: string;
    year: number;
    month: number;
    dayOfMonth: number;
    dayOfWeek: number;
    shortDay: string;
    fullDay: string;
    nthInMonth: number;
    isLastInMonth: boolean;
}
export declare function normalizeShortDay(dayStr?: string): string | null;
export declare function normalizeFullDay(dayStr?: string): string | null;
export declare function parseTimeToMinutes(raw?: string | null): number | null;
export declare function formatMinutes24h(minutes: number): string;
export declare function formatMinutes12h(minutes: number): string;
export declare function formatTimeRange12h(startTime?: string, endTime?: string): string;
export declare function getSlotPeriod(slotLabel: string): 'Morning' | 'Afternoon' | 'Evening';
export declare function generateTimeSlots(startTime: string, endTime: string, intervalMinutes?: number, breakStart?: string, breakEnd?: string): string[];
export declare function parseOpdTimingsString(opdTimings?: string): {
    startTime: string;
    endTime: string;
};
export declare function resolveEffectiveBranchSchedule(branch: any): BranchScheduleConfig;
export declare function getISTDateKey(dateInput?: Date | string | null): string;
export declare function parseDateKeyParts(dateKey: string): ParsedDateKey | null;
export declare function addDaysToDateKey(dateKey: string, deltaDays: number): string;
export declare function getISTDayBounds(dateKey: string): {
    start: Date;
    end: Date;
};
export declare function parseMonthlyRuleToken(raw: string): MonthlyRule | null;
export declare function formatMonthlyRuleLabel(rule: MonthlyRule): string;
export declare function normalizeAvailabilityEntry(raw: DoctorBranchAvailabilityInput, branch?: any): {
    branchId?: any;
    branchCode?: string;
    branchName?: string;
    days: string[];
    monthlyRules: MonthlyRule[];
    useBranchTimings: boolean;
    startTime: string;
    endTime: string;
    breakStart: string;
    breakEnd: string;
    slotDurationMinutes: number;
    timings: string;
    scheduleSummary: string;
    timeSlots: string[];
    blockedDates: string[];
    maxPatientsPerSlot: number;
};
export declare function findDoctorBranchEntry(doc: any, branch: any): any | null;
export interface DateEvaluationResult {
    dateKey: string;
    dayName: string;
    isAvailable: boolean;
    reason: string;
    scheduleSummary: string;
    timings: string;
    timeSlots: string[];
    maxPatientsPerSlot: number;
    inheritedFromBranch: boolean;
}
export declare function evaluateDoctorDateAvailability(doc: any, branch: any, rawDateKey?: string): DateEvaluationResult;
export declare function findNextAvailableDates(doc: any, branch: any, fromDateKey: string, maxResults?: number, horizonDays?: number): {
    date: string;
    dayName: string;
    timings: string;
    label: string;
}[];
