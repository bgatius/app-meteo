import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Accueil() {
  const [ville, setVille] = useState('')
  const navigate = useNavigate()

  function rechercherVille(e) {
    e.preventDefault()
    if (ville.trim() === '') return
    navigate(`/meteo/${ville}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-white mb-2">☁️ Météo</h1>
        <p className="text-blue-100 mb-8">Entrez une ville pour voir la météo</p>

        <form onSubmit={rechercherVille} className="flex gap-2">
          <input
            type="text"
            value={ville}
            onChange={e => setVille(e.target.value)}
            placeholder="Paris, London, Tokyo..."
            className="px-5 py-3 rounded-xl text-gray-700 w-72 outline-none shadow-lg"
          />
          <button
            type="submit"
            className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-xl shadow-lg hover:bg-indigo-50 transition-colors"
          >
            Rechercher
          </button>
        </form>
      </div>
    </div>
  )
}

export default Accueil