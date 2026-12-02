<template>
    <div class="inline-flex items-center">
        <svg
            class="animate-loader-circular-rotate"
            fill="none"
            stroke="currentColor"
            :class="[sizeToClass(size)]"
            viewBox="0 0 66 66"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle
                class="loader-circular-shape"
                cx="33"
                cy="33"
                r="20"
                stroke-width="4"
                stroke-miterlimit="10"
            />
        </svg>
    </div>
</template>

<script setup lang="ts">
import type { Size } from '#/types/ui';
import { sizeToClass } from '#/utils/sizeToClass';

defineProps<{
    size: Size;
}>();
</script>
