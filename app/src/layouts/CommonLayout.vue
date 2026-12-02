<template>
    <div class="flex flex-col h-dvh">
        <template v-if="state.isAppLoading">
            <div class="fixed inset-0 touch-none h-full bg-background/60" />
            <div class="fixed left-1/2 top-1/2 -translate-1/2">
                <BaseLoader size="xl" />
            </div>
        </template>
        <slot />
    </div>
</template>

<script setup lang="ts">
import BaseLoader from '#/components/base/BaseLoader.vue';
import { useAppStore } from '#/stores/appStore';

const { state } = useAppStore();
</script>
