import { useRepository } from '#/composables/repositories/useRepository';
import { db } from '#/db/database';
import type { QueryResult } from '#/types/query';
import { QueryException, runQuery } from '#/utils/query';
import type { PlannedSession, PlannedSessionSummary } from '#shared/program/plannedSession';
import type { InsertType } from 'dexie';

const plannedSessionsRepository = useRepository('plannedSessions');
const plannedExercisesRepository = useRepository('plannedExercises');
const plannedSetsRepository = useRepository('plannedSets');

/**
 * Queries on planned sessions. Each query is awaited and never throws:
 * it resolves to `{ data, error: null }` or `{ data: null, error }`.
 */
export function usePlannedSessionRepository() {
    /**
     * Every planned session ordered by creation date (oldest first), with its exercises count.
     *
     * Two IndexedDB requests, whatever the number of sessions: the sessions, and the
     * `plannedSessionId` index keys of the exercises (records are not loaded).
     */
    async function getPlannedSessions(): Promise<QueryResult<PlannedSessionSummary[]>> {
        return runQuery(async () => {
            const [plannedSessions, exercisesSessionIds] = await Promise.all([
                plannedSessionsRepository.getAllOrderedBy('createdAt'),
                plannedExercisesRepository.getIndexValues('plannedSessionId')
            ]);

            const exercisesCountBySessionId: Map<PlannedSession['id'], number> = new Map();

            for (const sessionId of exercisesSessionIds) {
                exercisesCountBySessionId.set(sessionId, (exercisesCountBySessionId.get(sessionId) ?? 0) + 1);
            }

            return plannedSessions.map((plannedSession) => ({
                ...plannedSession,
                exercisesCount: exercisesCountBySessionId.get(plannedSession.id) ?? 0
            }));
        });
    }

    async function create(data: InsertType<PlannedSession, 'id'>): Promise<QueryResult<number>> {
        return runQuery(async () => plannedSessionsRepository.add(data));
    }

    /**
     * Creates a planned session from `data`, with a copy of every exercise and set of the source session.
     *
     * Runs in one transaction: if any step fails, nothing is saved.
     *
     * @returns The id of the new planned session.
     */
    async function duplicate(
        sourceSessionId: PlannedSession['id'],
        data: InsertType<PlannedSession, 'id'>
    ): Promise<QueryResult<PlannedSession['id']>> {
        return runQuery(async () => db.transaction('rw', [db.plannedSessions, db.plannedExercises, db.plannedSets], async () => {
            const sourceSession = await plannedSessionsRepository.getById(sourceSessionId);

            if (!sourceSession) {
                throw new QueryException('NOT_FOUND', `Planned session ${sourceSessionId} not found`);
            }

            const newSessionId = await plannedSessionsRepository.add(data);

            const sourceExercises = await plannedExercisesRepository.findWhere('plannedSessionId', sourceSessionId);

            if (!sourceExercises.length) {
                return newSessionId;
            }

            const newExerciseIds = await plannedExercisesRepository.bulkAdd(
                sourceExercises.map(({ id, ...exercise }) => ({
                    ...exercise,
                    plannedSessionId: newSessionId,
                    createdAt: data.createdAt
                }))
            );

            const newExerciseIdBySourceId = new Map(
                sourceExercises.map((exercise, index) => [exercise.id, newExerciseIds[index]!])
            );

            const sourceSets = await plannedSetsRepository.findWhereAnyOf('plannedExerciseId', [...newExerciseIdBySourceId.keys()]);

            await plannedSetsRepository.bulkAdd(
                sourceSets.map(({ id, plannedExerciseId, ...set }) => ({
                    ...set,
                    plannedExerciseId: newExerciseIdBySourceId.get(plannedExerciseId)!
                }))
            );

            return newSessionId;
        }));
    }

    return {
        getPlannedSessions,
        create,
        duplicate
    };
}
