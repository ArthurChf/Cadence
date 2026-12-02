<template>
    <Page>
        <template #header>
            <PageHeader :title="t('program.createSession.title')" :previous-title="t('program.title')" :previous-route="Route.PROGRAM" />
        </template>

        <div class="space-y-7">
            <p>ID : {{ id }}</p>
        </div>
    </Page>
</template>

<script setup lang="ts">
import Page from '#/components/Page.vue';
import PageHeader from '#/components/PageHeader.vue';
import { useTranslation } from '#/composables/useTranslation';
import { Route } from '#/enums/Route';

defineProps<{
    id: number;
}>();

const { t } = useTranslation();
</script>
