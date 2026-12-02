import { Timestamp } from '#shared/common/timestamp';
import { validationMessage } from '#shared/validation/message';
import { z } from 'zod';

/**
 * 1 = Monday
 *
 * 7 = Sunday
 */
type Day = 1 | 2 | 3 | 4 | 5 | 6 | 7;

type PlannedSession = {
    id: number;
    name: string;
    days: Day[];
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

type ProgramSetValues = {
    repetitions: number | null;
    /** Weight in kg */
    weight: number | null;
    /** Duration in seconds */
    duration: number | null;
    restPeriod: number;
};

type PlannedSessionSummary = PlannedSession & {
    exercisesCount: number;
};

const startingPointSchema = z.enum(['scratch', 'duplicate']);

function normalizeSessionName(name: string) {
    return name.trim().toLocaleLowerCase();
}

function createPlannedSessionFormSchema(takenNames: ReadonlySet<string> = new Set()) {
    return z.object({
        name: z.string()
            .trim()
            .min(4, { error: validationMessage('tooShort') })
            .max(30, { error: validationMessage('tooLong') })
            .refine((name) => !takenNames.has(normalizeSessionName(name)), {
                error: validationMessage('sessionNameTaken')
            }),
        days: z.custom<Set<Day>>(),
        startingPoint: startingPointSchema,
        sessionToDuplicateId: z.number().optional()
    }).superRefine(({ startingPoint, sessionToDuplicateId }, ctx) => {
        if (startingPoint === 'duplicate' && sessionToDuplicateId === undefined) {
            ctx.addIssue({ path: ['sessionToDuplicateId'], code: 'custom', message: validationMessage('selectionRequired') });
        }
    });
}

type CreatePlannedSessionFormInput = z.input<ReturnType<typeof createPlannedSessionFormSchema>>;

type CreatePlannedSessionFormOutput = z.output<ReturnType<typeof createPlannedSessionFormSchema>>;

export {
    CreatePlannedSessionFormInput,
    CreatePlannedSessionFormOutput,
    createPlannedSessionFormSchema,
    Day,
    normalizeSessionName,
    PlannedSession,
    PlannedSessionSummary,
    ProgramSetValues,
    startingPointSchema
};
