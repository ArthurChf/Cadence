import { CatalogExercise } from "#shared/catalog/catalogExercise";
import { PerformedItemStatus } from "#shared/common/performedItemStatus";
import { PlannedExercise } from "#shared/program/plannedExercise";
import { PerformedSession } from "#shared/workout/performedSession";

export type PerformedExercise = {
    id: number;
    performedSessionId: PerformedSession['id'];
    plannedExerciseId: PlannedExercise['id'] | null;
    exerciseKey: CatalogExercise['key'];
    position: number;
    status: PerformedItemStatus;
};
