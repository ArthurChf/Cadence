import { Timestamp } from "#shared/common/timestamp";
import { PlannedSession } from "#shared/program/plannedSession";

type PerformedSessionStatus = 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED';

export type PerformedSession = {
    id: number;
    plannedSessionId: PlannedSession['id'] | null;
    plannedSessionName: PlannedSession['name'];
    startedAt: Timestamp;
    completedAt: Timestamp | null;
    status: PerformedSessionStatus;
};
