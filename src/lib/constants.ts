// Single source of truth for the headline numbers.
// Change these and the whole app updates.

export const STAFF_COUNT = 1100;
export const DAYS_PER_PERSON = 2;
export const HOURS_PER_DAY = 7;
export const HOURS_PER_PERSON = DAYS_PER_PERSON * HOURS_PER_DAY;        // 14
export const ANNUAL_POTENTIAL = STAFF_COUNT * HOURS_PER_PERSON;          // 15,400
