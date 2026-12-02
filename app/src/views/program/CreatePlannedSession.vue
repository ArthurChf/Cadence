<template>
    <DuplicatePlannedSessionBottomSheet
        :sessions
        v-model:open="isDuplicatePlannedSessionBottomSheetOpen"
        v-model:select="sessionToDuplicate"
    />

    <Page>
        <template #header>
            <PageHeader :title="t('program.createSession.title')" :previous-title="t('program.title')" :previous-route="Route.PROGRAM" />
        </template>

        <div class="space-y-7">
            <BaseForm :id="formId" v-model:state="formState" :schema="formSchema" @submit="submitForm">
                <BaseInput type="text" name="name" label="NOM" required />
                <DayPicker name="days" :occupied-days />
                <BaseRadioGroup v-if="sessions.length" name="startingPoint" :label="t('program.createSession.startingPoint')">
                    <BaseRadioCard
                        v-for="startingPoint in startingPoints"
                        :key="startingPoint"
                        :value="startingPoint"
                        :title="t(`program.createSession.startingPointOptions.${startingPoint}.title`)"
                        :description="t(`program.createSession.startingPointOptions.${startingPoint}.description`)"
                    />
                </BaseRadioGroup>
                <div v-if="formState.startingPoint === 'duplicate'" class="flex flex-col gap-3">
                    <BaseCard variant="link" @click="openDuplicateSessionSheet()">
                        <div class="flex flex-1 items-center justify-between gap-6">
                            <div class="flex items-center gap-6">
                                <div class="text-card-duplicate-icon bg-card-duplicate-icon-bg p-5 rounded-xl">
                                    <BaseIcon name="copy-check" size="md" />
                                </div>
                                <div v-if="sessionToDuplicate" class="flex flex-col">
                                    <span class="font-semibold text-radio-card-title-fg">{{ sessionToDuplicate.name }}</span>
                                    <span class="text-sm font-medium text-radio-card-fg">{{ t('common.exercisesCount', { n: sessionToDuplicate.exercisesCount }) }}</span>
                                </div>
                                <div v-else class="flex flex-col">
                                    <span class="font-semibold text-radio-card-title-fg">{{ t('program.createSession.startingPointOptions.duplicate.choiceTitleEmpty') }}</span>
                                    <span class="text-sm font-medium text-radio-card-fg">{{ t('program.createSession.startingPointOptions.duplicate.choiceSubtitleEmpty', { n: sessions.length }) }}</span>
                                </div>
                            </div>
                            <span v-if="sessionToDuplicate" class="text-sm font-semibold text-card-duplicate-action">{{ t('common.change') }}</span>
                        </div>
                    </BaseCard>
                    <BaseFieldError name="sessionToDuplicateId" />
                </div>
            </BaseForm>
            <BaseButton type="submit" :form="formId" :text="t('common.actions.create')" />
        </div>
    </Page>
</template>

<script setup lang="ts">
import BaseButton from '#/components/base/BaseButton.vue';
import BaseCard from '#/components/base/BaseCard.vue';
import BaseFieldError from '#/components/base/BaseFieldError.vue';
import BaseForm from '#/components/base/BaseForm.vue';
import BaseIcon from '#/components/base/BaseIcon.vue';
import BaseInput from '#/components/base/BaseInput.vue';
import BaseRadioCard from '#/components/base/BaseRadioCard.vue';
import BaseRadioGroup from '#/components/base/BaseRadioGroup.vue';
import Page from '#/components/Page.vue';
import PageHeader from '#/components/PageHeader.vue';
import DayPicker from '#/components/program/DayPicker.vue';
import DuplicatePlannedSessionBottomSheet from '#/components/program/DuplicatePlannedSessionBottomSheet.vue';
import { usePlannedSessionRepository } from '#/composables/repositories/usePlannedSessionRepository';
import { useTranslation } from '#/composables/useTranslation';
import { Route } from '#/enums/Route';
import { useAppStore } from '#/stores/appStore';
import { useToastStore } from '#/stores/toastStore';
import type { CreatePlannedSessionFormInput, CreatePlannedSessionFormOutput, Day, PlannedSession, PlannedSessionSummary } from '#shared/program/plannedSession';
import { createPlannedSessionFormSchema, normalizeSessionName, startingPointSchema } from '#shared/program/plannedSession';
import { getUnixTime } from 'date-fns';
import { computed, onMounted, ref, shallowRef, useId, watch } from 'vue';
import { useRouter } from 'vue-router';

const sessions = shallowRef<PlannedSessionSummary[]>([]);
const isDuplicatePlannedSessionBottomSheetOpen = ref(false);
const sessionToDuplicate = ref<PlannedSessionSummary>();

const formId = useId();
const { t } = useTranslation();

const formState = ref<CreatePlannedSessionFormInput>({
    name: '',
    days: new Set(),
    startingPoint: 'scratch',
    sessionToDuplicateId: undefined
});

const occupiedDays = ref<Map<Day, PlannedSession['name']>>(new Map());

const takenNames = computed(() => {
    return new Set(sessions.value.map((session) => {
        return normalizeSessionName(session.name);
    }));
});
const formSchema = computed(() => createPlannedSessionFormSchema(takenNames.value));
const startingPoints = startingPointSchema.options;

const { setIsAppLoading } = useAppStore();
const { showToast } = useToastStore();
const plannedSessionRepository = usePlannedSessionRepository();
const router = useRouter();

async function submitForm(values: CreatePlannedSessionFormOutput) {
    setIsAppLoading(true);

    const now = getUnixTime(Date.now());
    const sessionData = {
        name: values.name,
        days: Array.from(values.days),
        createdAt: now,
        updatedAt: now
    };

    const { data: createdSessionId, error } =
        values.startingPoint === 'duplicate' && values.sessionToDuplicateId !== undefined
            ? await plannedSessionRepository.duplicate(values.sessionToDuplicateId, sessionData)
            : await plannedSessionRepository.create(sessionData);

    setIsAppLoading(false);

    if (error) {
        showToast({
            variant: 'error',
            error,
            description: t('toast.error.description.createSession', { name: values.name })
        });

        return;
    }

    router.replace({
        name: Route.PROGRAM_EDIT_PLANNED_SESSION,
        params: {
            id: createdSessionId
        }
    });
}

watch(sessionToDuplicate, () => {
    formState.value.sessionToDuplicateId = sessionToDuplicate.value?.id;
});

function openDuplicateSessionSheet() {
    if (formState.value.startingPoint === 'duplicate') {
        isDuplicatePlannedSessionBottomSheetOpen.value = true;
    }
}

watch(() => formState.value.startingPoint, () => {
    if (formState.value.startingPoint === 'scratch') {
        sessionToDuplicate.value = undefined;
        formState.value.sessionToDuplicateId = undefined;
    }

    openDuplicateSessionSheet();
});

async function fetchPlannedSessions() {
    const { data, error } = await plannedSessionRepository.getPlannedSessions();

    if (!error) {
        sessions.value = data;
        return true;
    }

    return false;
}

async function fillOccupiedDays() {
    sessions.value.forEach((session) => {
        session.days.forEach((day) => {
            occupiedDays.value.set(day, session.name);
        });
    });
}

onMounted(async () => {
    setIsAppLoading(true);

    const isSuccess = await fetchPlannedSessions();
    if (isSuccess) {
        await fillOccupiedDays();
    }

    setIsAppLoading(false);
});
</script>
