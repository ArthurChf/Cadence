import { ExerciseKey } from "#shared/catalog/exerciseKey";
import { MuscleKey } from "#shared/catalog/muscleKey";

export type CatalogExercise = {
    key: ExerciseKey;
    muscleKeys: MuscleKey[];
};
