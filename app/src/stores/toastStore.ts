import { useTranslation } from '#/composables/useTranslation';
import type { QueryError } from '#/types/query';
import { defineStore } from 'pinia';
import { shallowRef } from 'vue';

export type ToastOptions = {
    title?: string;
    description?: string;
} & ({
    variant: 'success';
} | {
    variant: 'error';
    error: QueryError;
});

type Toast = ToastOptions & {
    id: number;
};

export const useToastStore = defineStore('toast', () => {
    const { t } = useTranslation();
    const toast = shallowRef<Toast | null>(null);

    let nextId = 0;
    let hideTimeout: ReturnType<typeof setTimeout> | undefined;

    function hideToast() {
        clearTimeout(hideTimeout);
        toast.value = null;
    }

    function startHideTimer() {
        clearTimeout(hideTimeout);

        if (toast.value) {
            hideTimeout = setTimeout(hideToast, 4000);
        }
    }

    function showToast(options: ToastOptions) {
        nextId = (nextId + 1) % 2;
        toast.value = { ...options, id: nextId };

        if (options.variant === 'error' && !options.title) {
            toast.value.title = t('toast.error.title.default');
        }

        startHideTimer();
    }

    return { toast, showToast, hideToast };
});
