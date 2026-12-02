import { PlannedExercise } from "#shared/program/plannedExercise";
import { ProgramSetValues } from "#shared/program/plannedSession";

export type PlannedSet = {
    id: number;
    plannedExerciseId: PlannedExercise['id'];
} & ProgramSetValues;
