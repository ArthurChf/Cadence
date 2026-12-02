<template>
    <CommonLayout>
        <RouterView />
        <BottomNav />
    </CommonLayout>
</template>

<script setup lang="ts">
import BottomNav from '#/components/BottomNav.vue';
import CommonLayout from '#/layouts/CommonLayout.vue';
</script>
