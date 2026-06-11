import { createContext, useContext, useState } from 'react'

// 1. Créer le contexte
const MeteoContext = createContext()

// 2. Le Provider — il englobe l'app et partage l'état
export function MeteoProvider({ children }) {
  const [historique, setHistorique] = useState([])

  function ajouterRecherche(ville) {
    // Évite les doublons et garde les 5 dernières recherches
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

// 3. Hook personnalisé pour utiliser le contexte facilement
export function useMeteo() {
  return useContext(MeteoContext)
}