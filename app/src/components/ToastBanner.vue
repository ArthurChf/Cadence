<template>
    <Teleport to="body">
        <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            class="fixed inset-x-0 top-0 z-toast flex justify-center px-6 pt-[max(env(safe-area-inset-top),1.2rem)]"
        >
            <Transition name="toast">
                <div
                    v-if="toast"
                    :key="toast.id"
                    class="flex touch-none items-center gap-5 w-fit max-w-2xl min-w-[18rem] rounded-xl bg-toast-bg py-4 pl-6 pr-9 shadow-lg shadow-black/40 backdrop-blur-xl will-change-[translate]"
                    :class="{ 'transition-[translate] duration-(--transition-enter-duration) ease-(--transition-ease)': !isDragging }"
                    :style="{ translate: `0 ${dragOffset}px` }"
                    @pointerdown="onPointerDown"
                    @pointermove="onPointerMove"
                    @pointerup="onPointerUp"
                    @pointercancel="onPointerUp"
                >
                    <BaseIcon :name="toast.variant === 'success' ? 'circle-check' : 'circle-x'" size="md" :class="[toast.variant === 'success' ? 'text-toast-icon-success' : 'text-toast-icon-error']" />
                    <div class="flex flex-col min-w-0">
                        <span v-if="toast.title" class="text-md font-semibold text-toast-title-fg truncate">{{ toast.title }}</span>
                        <span v-if="toast.description" class="text-sm text-toast-fg line-clamp-2">{{ toast.description }}</span>
                    </div>
                </div>
            </Transition>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
import BaseIcon from '#/components/base/BaseIcon.vue';
import { useToastStore } from '#/stores/toastStore';
import { storeToRefs } from 'pinia';
import { ref, watch } from 'vue';

const toastStore = useToastStore();
const { toast } = storeToRefs(toastStore);

/** Upward distance (px) past which releasing the toast dismisses it */
const DISMISS_THRESHOLD = 20;
/** Below this distance (px), the gesture is a tap */
const TAP_THRESHOLD = 5;
/** Dragging downwards only moves the toast by a fraction of the finger's distance (rubber band) */
const DOWNWARD_RESISTANCE = 0.2;

const dragOffset = ref(0);
const isDragging = ref(false);
let startY = 0;

function onPointerDown(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    startY = event.clientY;
    isDragging.value = true;
}

function onPointerMove(event: PointerEvent) {
    if (!isDragging.value) return;

    const distance = event.clientY - startY;
    dragOffset.value = distance < 0 ? distance : distance * DOWNWARD_RESISTANCE;
}

function onPointerUp() {
    if (!isDragging.value) return;

    isDragging.value = false;

    const isTap = Math.abs(dragOffset.value) < TAP_THRESHOLD;
    const isSwipedUp = dragOffset.value < -DISMISS_THRESHOLD;

    if (isTap || isSwipedUp) {
        toastStore.hideToast();
    } else {
        dragOffset.value = 0;
    }
}

watch(() => toast.value?.id, () => {
    dragOffset.value = 0;
    isDragging.value = false;
});
</script>
