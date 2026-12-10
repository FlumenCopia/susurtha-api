"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FULL_DAYS = exports.SHORT_DAYS = void 0;
exports.normalizeShortDay = normalizeShortDay;
exports.normalizeFullDay = normalizeFullDay;
exports.parseTimeToMinutes = parseTimeToMinutes;
exports.formatMinutes24h = formatMinutes24h;
exports.formatMinutes12h = formatMinutes12h;
exports.formatTimeRange12h = formatTimeRange12h;
exports.getSlotPeriod = getSlotPeriod;
exports.generateTimeSlots = generateTimeSlots;
exports.parseOpdTimingsString = parseOpdTimingsString;
exports.resolveEffectiveBranchSchedule = resolveEffectiveBranchSchedule;
exports.getISTDateKey = getISTDateKey;
exports.parseDateKeyParts = parseDateKeyParts;
exports.addDaysToDateKey = addDaysToDateKey;
exports.getISTDayBounds = getISTDayBounds;
exports.parseMonthlyRuleToken = parseMonthlyRuleToken;
exports.formatMonthlyRuleLabel = formatMonthlyRuleLabel;
exports.normalizeAvailabilityEntry = normalizeAvailabilityEntry;
exports.findDoctorBranchEntry = findDoctorBranchEntry;
exports.evaluateDoctorDateAvailability = evaluateDoctorDateAvailability;
exports.findNextAvailableDates = findNextAvailableDates;
exports.SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
exports.FULL_DAYS = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
];
const ORDINAL_LABELS = {
    1: '1st',
    2: '2nd',
    3: '3rd',
    4: '4th',
    5: '5th',
    [-1]: 'Last',
};
const DAY_INDEX_MAP = {
    sun: 0,
    sunday: 0,
    mon: 1,
    monday: 1,
    tue: 2,
    tues: 2,
    tuesday: 2,
    wed: 3,
    wednesday: 3,
    thu: 4,
    thur: 4,
    thurs: 4,
    thursday: 4,
    fri: 5,
    friday: 5,
    sat: 6,
    saturday: 6,
};
function normalizeShortDay(dayStr) {
    if (!dayStr)
        return null;
    const key = dayStr.trim().toLowerCase();
    if (key in DAY_INDEX_MAP) {
        return exports.SHORT_DAYS[DAY_INDEX_MAP[key]];
    }
    const prefix = key.slice(0, 3);
    if (prefix in DAY_INDEX_MAP) {
        return exports.SHORT_DAYS[DAY_INDEX_MAP[prefix]];
    }
    return null;
}
function normalizeFullDay(dayStr) {
    const short = normalizeShortDay(dayStr);
    if (!short)
        return null;
    const idx = exports.SHORT_DAYS.indexOf(short);
    return idx >= 0 ? exports.FULL_DAYS[idx] : null;
}
function parseTimeToMinutes(raw) {
    if (!raw || typeof raw !== 'string')
        return null;
    const trimmed = raw.trim();
    if (!trimmed)
        return null;
    const amPmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (amPmMatch) {
        let hour = parseInt(amPmMatch[1], 10);
        const minute = parseInt(amPmMatch[2], 10);
        const meridiem = amPmMatch[3].toUpperCase();
        if (isNaN(hour) || isNaN(minute) || hour < 1 || hour > 12 || minute < 0 || minute > 59) {
            return null;
        }
        if (meridiem === 'AM') {
            if (hour === 12)
                hour = 0;
        }
        else if (hour !== 12) {
            hour += 12;
        }
        return hour * 60 + minute;
    }
    const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (h24Match) {
        const hour = parseInt(h24Match[1], 10);
        const minute = parseInt(h24Match[2], 10);
        if (isNaN(hour) || isNaN(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
            return null;
        }
        return hour * 60 + minute;
    }
    return null;
}
function formatMinutes24h(minutes) {
    const safe = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)));
    const h = Math.floor(safe / 60);
    const m = safe % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
function formatMinutes12h(minutes) {
    const safe = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)));
    let h = Math.floor(safe / 60);
    const m = safe % 60;
    const meridiem = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0)
        h = 12;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${meridiem}`;
}
function formatTimeRange12h(startTime, endTime) {
    const startMin = parseTimeToMinutes(startTime);
    const endMin = parseTimeToMinutes(endTime);
    if (startMin === null || endMin === null)
        return '';
    return `${formatMinutes12h(startMin)} - ${formatMinutes12h(endMin)}`;
}
function getSlotPeriod(slotLabel) {
    const mins = parseTimeToMinutes(slotLabel);
    if (mins !== null) {
        if (mins < 12 * 60)
            return 'Morning';
        if (mins < 16 * 60)
            return 'Afternoon';
        return 'Evening';
    }
    const upper = slotLabel.toUpperCase();
    if (upper.includes('AM'))
        return 'Morning';
    return 'Afternoon';
}
function generateTimeSlots(startTime, endTime, intervalMinutes = 30, breakStart, breakEnd) {
    const start = parseTimeToMinutes(startTime);
    const end = parseTimeToMinutes(endTime);
    const step = Math.max(10, Math.min(180, Number(intervalMinutes) || 30));
    if (start === null || end === null || end <= start) {
        return [];
    }
    const bStart = parseTimeToMinutes(breakStart);
    const bEnd = parseTimeToMinutes(breakEnd);
    const hasBreak = bStart !== null && bEnd !== null && bEnd > bStart;
    const slots = [];
    for (let current = start; current < end; current += step) {
        if (hasBreak && bStart !== null && bEnd !== null && current >= bStart && current < bEnd) {
            continue;
        }
        slots.push(formatMinutes12h(current));
    }
    return slots;
}
function parseOpdTimingsString(opdTimings) {
    if (opdTimings && typeof opdTimings === 'string') {
        const match = opdTimings.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)?)\s*[-–to]+\s*(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);
        if (match) {
            const sMin = parseTimeToMinutes(match[1]);
            const eMin = parseTimeToMinutes(match[2]);
            if (sMin !== null && eMin !== null && eMin > sMin) {
                return {
                    startTime: formatMinutes24h(sMin),
                    endTime: formatMinutes24h(eMin),
                };
            }
        }
    }
    return { startTime: '09:00', endTime: '19:00' };
}
function resolveEffectiveBranchSchedule(branch) {
    const cfg = branch?.scheduleConfig;
    const fallbackRange = parseOpdTimingsString(branch?.opdTimings);
    const rawOpenDays = Array.isArray(cfg?.openDays) && cfg.openDays.length > 0
        ? cfg.openDays.map((d) => normalizeShortDay(d)).filter((d) => Boolean(d))
        : [...exports.SHORT_DAYS];
    const startMin = parseTimeToMinutes(cfg?.startTime) ?? parseTimeToMinutes(fallbackRange.startTime) ?? 9 * 60;
    const endMin = parseTimeToMinutes(cfg?.endTime) ?? parseTimeToMinutes(fallbackRange.endTime) ?? 19 * 60;
    return {
        openDays: Array.from(new Set(rawOpenDays)),
        startTime: formatMinutes24h(startMin),
        endTime: formatMinutes24h(endMin > startMin ? endMin : 19 * 60),
        breakStart: cfg?.breakStart || '',
        breakEnd: cfg?.breakEnd || '',
        slotDurationMinutes: Math.max(10, Math.min(180, Number(cfg?.slotDurationMinutes) || 30)),
        blockedDates: Array.isArray(cfg?.blockedDates) ? cfg.blockedDates.filter(Boolean) : [],
    };
}
function getISTDateKey(dateInput) {
    if (typeof dateInput === 'string') {
        const trimmed = dateInput.trim();
        const prefixMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
        if (prefixMatch)
            return prefixMatch[1];
        const parsed = new Date(trimmed);
        if (!isNaN(parsed.getTime())) {
            return formatDateInIST(parsed);
        }
    }
    if (dateInput instanceof Date && !isNaN(dateInput.getTime())) {
        return formatDateInIST(dateInput);
    }
    return formatDateInIST(new Date());
}
function formatDateInIST(date) {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}
function parseDateKeyParts(dateKey) {
    const match = String(dateKey || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match)
        return null;
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const dayOfMonth = parseInt(match[3], 10);
    if (month < 1 || month > 12 || dayOfMonth < 1 || dayOfMonth > 31)
        return null;
    const utc = new Date(Date.UTC(year, month - 1, dayOfMonth));
    if (utc.getUTCFullYear() !== year ||
        utc.getUTCMonth() !== month - 1 ||
        utc.getUTCDate() !== dayOfMonth) {
        return null;
    }
    const dayOfWeek = utc.getUTCDay();
    const nthInMonth = Math.floor((dayOfMonth - 1) / 7) + 1;
    const nextWeek = new Date(Date.UTC(year, month - 1, dayOfMonth + 7));
    const isLastInMonth = nextWeek.getUTCMonth() !== month - 1;
    return {
        dateKey: `${match[1]}-${match[2]}-${match[3]}`,
        year,
        month,
        dayOfMonth,
        dayOfWeek,
        shortDay: exports.SHORT_DAYS[dayOfWeek],
        fullDay: exports.FULL_DAYS[dayOfWeek],
        nthInMonth,
        isLastInMonth,
    };
}
function addDaysToDateKey(dateKey, deltaDays) {
    const parts = parseDateKeyParts(dateKey);
    if (!parts)
        return getISTDateKey();
    const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.dayOfMonth + deltaDays));
    const y = utc.getUTCFullYear();
    const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
function getISTDayBounds(dateKey) {
    // IST is fixed UTC+05:30 with no DST
    const start = new Date(`${dateKey}T00:00:00.000+05:30`);
    const end = new Date(`${dateKey}T23:59:59.999+05:30`);
    return { start, end };
}
function parseMonthlyRuleToken(raw) {
    const match = raw
        .trim()
        .match(/^(1st|2nd|3rd|4th|5th|first|second|third|fourth|fifth|last)\s+([a-z]+)$/i);
    if (!match)
        return null;
    const ordRaw = match[1].toLowerCase();
    const fullDay = normalizeFullDay(match[2]);
    if (!fullDay)
        return null;
    const ordMap = {
        '1st': 1,
        first: 1,
        '2nd': 2,
        second: 2,
        '3rd': 3,
        third: 3,
        '4th': 4,
        fourth: 4,
        '5th': 5,
        fifth: 5,
        last: -1,
    };
    const nth = ordMap[ordRaw];
    return nth !== undefined ? { nth, day: fullDay } : null;
}
function formatMonthlyRuleLabel(rule) {
    const ord = ORDINAL_LABELS[rule.nth] || `${rule.nth}th`;
    const short = normalizeShortDay(rule.day) || rule.day;
    return `${ord} ${short}`;
}
function normalizeAvailabilityEntry(raw, branch) {
    const branchCfg = branch ? resolveEffectiveBranchSchedule(branch) : null;
    const useBranchTimings = raw.useBranchTimings === true && Boolean(branchCfg);
    const weeklyDays = [];
    const extractedMonthly = [];
    if (Array.isArray(raw.days)) {
        for (const d of raw.days) {
            if (typeof d !== 'string' || !d.trim())
                continue;
            const monthly = parseMonthlyRuleToken(d);
            if (monthly) {
                extractedMonthly.push(monthly);
            }
            else {
                const short = normalizeShortDay(d);
                if (short && !weeklyDays.includes(short)) {
                    weeklyDays.push(short);
                }
            }
        }
    }
    const mergedMonthlyMap = new Map();
    for (const r of [...(Array.isArray(raw.monthlyRules) ? raw.monthlyRules : []), ...extractedMonthly]) {
        if (!r || typeof r.nth !== 'number' || !r.day)
            continue;
        const full = normalizeFullDay(r.day);
        if (!full)
            continue;
        const validNth = [-1, 1, 2, 3, 4, 5].includes(r.nth) ? r.nth : 1;
        mergedMonthlyMap.set(`${validNth}:${full}`, { nth: validNth, day: full });
    }
    const monthlyRules = Array.from(mergedMonthlyMap.values());
    const parsedRange = parseOpdTimingsString(raw.timings);
    const startTime = useBranchTimings && branchCfg
        ? branchCfg.startTime
        : formatMinutes24h(parseTimeToMinutes(raw.startTime) ?? parseTimeToMinutes(parsedRange.startTime) ?? 9 * 60 + 30);
    const endTime = useBranchTimings && branchCfg
        ? branchCfg.endTime
        : formatMinutes24h(parseTimeToMinutes(raw.endTime) ?? parseTimeToMinutes(parsedRange.endTime) ?? 17 * 60 + 30);
    const breakStart = useBranchTimings && branchCfg
        ? branchCfg.breakStart || ''
        : raw.breakStart || '';
    const breakEnd = useBranchTimings && branchCfg
        ? branchCfg.breakEnd || ''
        : raw.breakEnd || '';
    const slotDurationMinutes = useBranchTimings && branchCfg
        ? branchCfg.slotDurationMinutes
        : Math.max(10, Math.min(180, Number(raw.slotDurationMinutes) || 30));
    const generatedSlots = generateTimeSlots(startTime, endTime, slotDurationMinutes, breakStart, breakEnd);
    const explicitSlots = Array.isArray(raw.timeSlots)
        ? raw.timeSlots.map((s) => String(s).trim()).filter(Boolean)
        : [];
    const timeSlots = !useBranchTimings && explicitSlots.length > 0 ? explicitSlots : generatedSlots;
    const timings = formatTimeRange12h(startTime, endTime) || raw.timings || '';
    const dayTokens = [...weeklyDays, ...monthlyRules.map(formatMonthlyRuleLabel)];
    const scheduleSummary = dayTokens.length > 0 ? dayTokens.join(', ') : 'On Appointment';
    const branchCode = String(raw.branchCode || branch?.code || '').toUpperCase() || undefined;
    const branchName = raw.branchName || branch?.name || undefined;
    return {
        branchId: raw.branchId || branch?._id,
        branchCode,
        branchName,
        days: weeklyDays,
        monthlyRules,
        useBranchTimings: Boolean(raw.useBranchTimings),
        startTime,
        endTime,
        breakStart,
        breakEnd,
        slotDurationMinutes,
        timings,
        scheduleSummary,
        timeSlots,
        blockedDates: Array.isArray(raw.blockedDates)
            ? raw.blockedDates.map((d) => String(d).trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
            : [],
        maxPatientsPerSlot: Math.max(1, Math.min(20, Number(raw.maxPatientsPerSlot) || 1)),
    };
}
function findDoctorBranchEntry(doc, branch) {
    if (!doc || !Array.isArray(doc.availability) || doc.availability.length === 0)
        return null;
    if (!branch)
        return doc.availability[0];
    const targetId = branch?._id ? String(branch._id) : typeof branch === 'string' ? branch : '';
    const targetCode = String(branch?.code || '').toUpperCase();
    const targetName = String(branch?.name || '').toLowerCase();
    return (doc.availability.find((a) => {
        const aId = typeof a.branchId === 'object' ? String(a.branchId?._id || '') : String(a.branchId || '');
        const aCode = String(a.branchCode || a.branchId?.code || '').toUpperCase();
        const aName = String(a.branchName || a.branchId?.name || '').toLowerCase();
        if (targetId && aId && aId === targetId)
            return true;
        if (targetCode && aCode && aCode === targetCode)
            return true;
        if (targetCode === 'KDR' && aCode === 'KWR')
            return true;
        if (targetCode === 'KWR' && aCode === 'KDR')
            return true;
        if ((targetCode === 'KTK' || targetName.includes('kattakada')) &&
            (aCode === 'KTK' || aName.includes('kattakada'))) {
            return true;
        }
        if ((targetCode === 'KDR' || targetName.includes('kowdiar')) &&
            (aCode === 'KDR' || aCode === 'KWR' || aName.includes('kowdiar'))) {
            return true;
        }
        return false;
    }) || null);
}
function evaluateDoctorDateAvailability(doc, branch, rawDateKey) {
    const dateKey = getISTDateKey(rawDateKey);
    const parts = parseDateKeyParts(dateKey) || parseDateKeyParts(getISTDateKey());
    const branchCfg = resolveEffectiveBranchSchedule(branch);
    if (doc?.status && doc.status !== 'ACTIVE') {
        return {
            dateKey,
            dayName: parts.fullDay,
            isAvailable: false,
            reason: doc.status === 'ON_LEAVE'
                ? `${doc.name || 'Physician'} is currently marked On Leave.`
                : `${doc.name || 'Physician'} is currently inactive.`,
            scheduleSummary: 'Unavailable',
            timings: '',
            timeSlots: [],
            maxPatientsPerSlot: 1,
            inheritedFromBranch: false,
        };
    }
    // Verify branch open days & holidays
    if (branchCfg.blockedDates?.includes(dateKey)) {
        return {
            dateKey,
            dayName: parts.fullDay,
            isAvailable: false,
            reason: `${branch?.name || 'Branch'} is closed on ${dateKey}.`,
            scheduleSummary: '',
            timings: formatTimeRange12h(branchCfg.startTime, branchCfg.endTime),
            timeSlots: [],
            maxPatientsPerSlot: 1,
            inheritedFromBranch: false,
        };
    }
    if (!branchCfg.openDays.includes(parts.shortDay)) {
        return {
            dateKey,
            dayName: parts.fullDay,
            isAvailable: false,
            reason: `${branch?.name || 'Branch'} does not operate OPD on ${parts.fullDay}s.`,
            scheduleSummary: branchCfg.openDays.join(', '),
            timings: formatTimeRange12h(branchCfg.startTime, branchCfg.endTime),
            timeSlots: [],
            maxPatientsPerSlot: 1,
            inheritedFromBranch: false,
        };
    }
    const branchEntry = findDoctorBranchEntry(doc, branch);
    // Check if doctor is assigned to branch when no custom branch entry exists
    const isAssignedToBranch = Array.isArray(doc?.assignedBranchIds) &&
        branch?._id &&
        doc.assignedBranchIds.some((b) => {
            const id = typeof b === 'object' ? String(b?._id || '') : String(b || '');
            return id === String(branch._id);
        });
    if (!branchEntry) {
        if (Array.isArray(doc?.availability) && doc.availability.length > 0 && !isAssignedToBranch) {
            return {
                dateKey,
                dayName: parts.fullDay,
                isAvailable: false,
                reason: `${doc?.name || 'Physician'} does not conduct OPD consultations at ${branch?.name || 'this branch'}.`,
                scheduleSummary: 'Not at this branch',
                timings: '',
                timeSlots: [],
                maxPatientsPerSlot: 1,
                inheritedFromBranch: false,
            };
        }
        const fallbackSlots = generateTimeSlots(branchCfg.startTime, branchCfg.endTime, branchCfg.slotDurationMinutes, branchCfg.breakStart, branchCfg.breakEnd);
        return {
            dateKey,
            dayName: parts.fullDay,
            isAvailable: fallbackSlots.length > 0,
            reason: `${doc?.name || 'Physician'} follows default branch OPD hours.`,
            scheduleSummary: branchCfg.openDays.join(', '),
            timings: formatTimeRange12h(branchCfg.startTime, branchCfg.endTime),
            timeSlots: fallbackSlots,
            maxPatientsPerSlot: 1,
            inheritedFromBranch: true,
        };
    }
    const normalized = normalizeAvailabilityEntry(branchEntry, branch);
    if (normalized.blockedDates.includes(dateKey)) {
        return {
            dateKey,
            dayName: parts.fullDay,
            isAvailable: false,
            reason: `${doc?.name || 'Physician'} is unavailable on ${dateKey}.`,
            scheduleSummary: normalized.scheduleSummary,
            timings: normalized.timings,
            timeSlots: [],
            maxPatientsPerSlot: normalized.maxPatientsPerSlot,
            inheritedFromBranch: false,
        };
    }
    const matchesWeekly = normalized.days.some((d) => normalizeShortDay(d) === parts.shortDay);
    const matchesMonthly = normalized.monthlyRules.some((rule) => {
        const ruleDay = normalizeFullDay(rule.day);
        if (ruleDay !== parts.fullDay)
            return false;
        if (rule.nth === -1)
            return parts.isLastInMonth;
        return rule.nth === parts.nthInMonth;
    });
    const hasAnyRule = normalized.days.length > 0 || normalized.monthlyRules.length > 0;
    const isAvailable = hasAnyRule ? matchesWeekly || matchesMonthly : true;
    let reason;
    if (isAvailable) {
        if (!matchesWeekly && matchesMonthly) {
            const ordLabel = parts.isLastInMonth && normalized.monthlyRules.some((r) => r.nth === -1 && normalizeFullDay(r.day) === parts.fullDay)
                ? 'Last'
                : ORDINAL_LABELS[parts.nthInMonth] || `${parts.nthInMonth}th`;
            reason = `${doc?.name || 'Physician'} is available on the ${ordLabel} ${parts.fullDay} at ${branch?.name || 'this branch'}.`;
        }
        else {
            reason = `${doc?.name || 'Physician'} is available on ${parts.fullDay}s at ${branch?.name || 'this branch'}.`;
        }
    }
    else {
        reason = `${doc?.name || 'Physician'} does not conduct OPD at ${branch?.name || 'this branch'} on ${parts.fullDay}, ${dateKey}. Scheduled: ${normalized.scheduleSummary}.`;
    }
    return {
        dateKey,
        dayName: parts.fullDay,
        isAvailable,
        reason,
        scheduleSummary: normalized.scheduleSummary,
        timings: normalized.timings,
        timeSlots: normalized.timeSlots,
        maxPatientsPerSlot: normalized.maxPatientsPerSlot,
        inheritedFromBranch: false,
    };
}
function findNextAvailableDates(doc, branch, fromDateKey, maxResults = 4, horizonDays = 65) {
    const results = [];
    const startKey = getISTDateKey(fromDateKey);
    for (let offset = 0; offset <= horizonDays && results.length < maxResults; offset++) {
        const candidate = addDaysToDateKey(startKey, offset);
        const evalResult = evaluateDoctorDateAvailability(doc, branch, candidate);
        if (evalResult.isAvailable) {
            const parts = parseDateKeyParts(candidate);
            const ordPrefix = parts &&
                findDoctorBranchEntry(doc, branch)?.monthlyRules?.some((r) => normalizeFullDay(r.day) === parts.fullDay &&
                    ((r.nth === -1 && parts.isLastInMonth) || r.nth === parts.nthInMonth))
                ? ` (${ORDINAL_LABELS[parts.nthInMonth] || ''} ${parts.shortDay})`
                : '';
            results.push({
                date: candidate,
                dayName: evalResult.dayName,
                timings: evalResult.timings,
                label: `${candidate} • ${evalResult.dayName}${ordPrefix}`,
            });
        }
    }
    return results;
}
