import { create } from "zustand"

type CounterStore = {
  count: number
  increment: () => void
  decrement: () => void
  reset: () => void
}

export const useCounterStore = create<CounterStore>(function (set) {
  return {
    count: 0,

    increment: function () {
      set(function (state) {
        return { count: state.count + 1 }
      })
    },

    decrement: function () {
      set(function (state) {
        return { count: state.count - 1 }
      })
    },

    reset: function () {
      set({ count: 0 })
    },
  }
})