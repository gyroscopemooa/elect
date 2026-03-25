import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Connection = {
  from: string
  to: string
  color: string
  gauge: number
}

type Store = {
  selectedPin: string | null
  connections: Connection[]
  wireColor: string
  wireGauge: number
  selectPin: (pin: string) => void
  addConnection: (from: string, to: string) => void
  setWireColor: (color: string) => void
  setWireGauge: (gauge: number) => void
  resetBoard: () => void
  removeLastConnection: () => void
}

export const useCircuitStore = create<Store>()(
  persist(
    (set, get) => ({
      selectedPin: null,
      connections: [],
      wireColor: '#facc15',
      wireGauge: 2,

      selectPin: (pin) => {
        const { selectedPin } = get()

        if (!selectedPin) {
          set({ selectedPin: pin })
          return
        }

        if (selectedPin === pin) {
          set({ selectedPin: null })
          return
        }

        get().addConnection(selectedPin, pin)
        set({ selectedPin: null })
      },

      addConnection: (from, to) =>
        set((state) => ({
          connections: state.connections.some(
            (connection) =>
              (connection.from === from && connection.to === to) ||
              (connection.from === to && connection.to === from),
          )
            ? state.connections
            : [
                ...state.connections,
                {
                  from,
                  to,
                  color: state.wireColor,
                  gauge: state.wireGauge,
                },
              ],
        })),

      setWireColor: (color) => set({ wireColor: color }),
      setWireGauge: (gauge) => set({ wireGauge: gauge }),
      resetBoard: () => set({ selectedPin: null, connections: [] }),
      removeLastConnection: () =>
        set((state) => ({
          connections: state.connections.slice(0, -1),
          selectedPin: null,
        })),
    }),
    {
      name: 'elect-circuit-store',
      partialize: (state) => ({
        connections: state.connections,
        wireColor: state.wireColor,
        wireGauge: state.wireGauge,
      }),
    },
  ),
)
