import { CatalogExercise } from "#shared/catalog/catalogExercise";
import { Timestamp } from "#shared/common/timestamp";
import { PlannedSession } from "#shared/program/plannedSession";

export type PlannedExercise = {
    id: number;
    plannedSessionId: PlannedSession['id'];
    exerciseKey: CatalogExercise['key'];
    position: number;
    createdAt: Timestamp;
};
