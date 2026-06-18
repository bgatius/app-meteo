import { createContext, useContext, useState, ReactNode } from 'react'

// 1. On décrit la "forme" de ce que le contexte fournit
interface MeteoContextType {
  historique: string[]
  ajouterRecherche: (ville: string) => void
}

// 2. On type le contexte (undefined au départ tant qu'il n'y a pas de Provider)
const MeteoContext = createContext<MeteoContextType | undefined>(undefined)

// 3. On type les props du Provider — children est un ReactNode
interface MeteoProviderProps {
  children: ReactNode
}

export function MeteoProvider({ children }: MeteoProviderProps) {
  const [historique, setHistorique] = useState<string[]>([])

  function ajouterRecherche(ville: string) {
    setHistorique(prev => {
      const filtre = prev.filter(v => v.toLowerCase() !== ville.toLowerCase())
      return [ville, ...filtre].slice(0, 5)
    })
  }

  return (
    <MeteoContext.Provider value={{ historique, ajouterRecherche }}>
      {children}
    </MeteoContext.Provider>
  )
}

// 4. Le hook vérifie que le contexte existe — sécurité en plus
export function useMeteo() {
  const context = useContext(MeteoContext)
  if (context === undefined) {
    throw new Error('useMeteo doit être utilisé dans un MeteoProvider')
  }
  return context
}