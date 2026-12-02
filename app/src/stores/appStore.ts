import { useFocus } from '#/composables/useFocus';
import { defineStore } from 'pinia';
import { reactive } from 'vue';

export const useAppStore = defineStore('app', () => {
    const state = reactive({
        isAppLoading: false
    });

    let lastFocusedElement: HTMLElement;

    function setIsAppLoading(value: boolean) {
        if (value) {
            lastFocusedElement = document.activeElement as HTMLElement;
        }

        state.isAppLoading = value;

        if (!value) {
            useFocus(lastFocusedElement);
        }
    }

    return { state, setIsAppLoading };
});
