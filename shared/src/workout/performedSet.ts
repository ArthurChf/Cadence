import { PerformedItemStatus } from "#shared/common/performedItemStatus";
import { Timestamp } from "#shared/common/timestamp";
import { ProgramSetValues } from "#shared/program/plannedSession";
import { PlannedSet } from "#shared/program/plannedSet";
import { PerformedExercise } from "#shared/workout/performedExercise";

export type PerformedSet = {
    id: number;
    performedExerciseId: PerformedExercise['id'];
    plannedSetId: PlannedSet['id'] | null;
    position: number;
    restStartedAt: Timestamp | null;
    status: PerformedItemStatus;
} & ProgramSetValues;
