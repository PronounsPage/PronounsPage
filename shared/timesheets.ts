import { DateTime } from 'luxon';

export type Timesheet = Record<number, Record<string, Record<string, number>>>;
export interface TimesheetData {
    timesheet: Timesheet;
    transfer: Lowercase<keyof typeof TransferMethods> | '';
    details: {
        bank_name: string;
        bank_iban: string;
        bank_bic: string;
        paypal_email: string;
        charity_name: string;
        charity_url: string;
        notes: string;
    };
}

export type TimesheetDataOptionalDetails = Omit<TimesheetData, 'details'> & Partial<Pick<TimesheetData, 'details'>>;

const now = DateTime.now();
const prevMonth = now.minus({ months: 1 });
export const max = now;
export const min = DateTime.local(2020, 1, 1);
export const closed = DateTime.now().minus({ months: 1 })
    .startOf('month');

export enum Areas {
    Translation = 'translation',
    Moderation = 'moderation',
    ContentCreation = 'content creation',
    Coding = 'coding',
    DevOps = 'devops',
    UserSupport = 'user support',
    SocialMedia = 'social media',
    MediaInterviews = 'media interviews',
    Design = 'design',
    SensitivityReviews = 'sensitivity reviews',
    Administration = 'administration',
    Blog = 'blog',
    Census = 'census',
    Workshops = 'workshops',
    Monetisation = 'monetisation',
    Documentation = 'documentation',
    Community = 'community',
    Other = 'other',
}

export const MONTHS: Record<'1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12', string> = {
    1: 'Jan',
    2: 'Feb',
    3: 'Mar',
    4: 'Apr',
    5: 'May',
    6: 'Jun',
    7: 'Jul',
    8: 'Aug',
    9: 'Sep',
    10: 'Oct',
    11: 'Nov',
    12: 'Dec',
};

export enum TransferMethods {
    Bank = 'Bank transfer',
    PayPal = 'PayPal',
    Charity = 'Charity',
    Skip = 'Skip allowance',
}

export const PERIODS = {
    '2020-2022': [2020, 1, 2022, 12],
    '2023': [2023, 1, 2023, 12],
    '2024': [2024, 1, 2024, 12],
    '2025': [2025, 1, 2025, 12],
    'previous month': [prevMonth.year, prevMonth.month, prevMonth.year, prevMonth.month],
    'current month': [now.year, now.month, now.year, now.month],
};
