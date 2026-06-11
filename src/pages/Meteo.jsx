import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY

// Fond dynamique selon les conditions météo
function getBg(condition) {
  if (condition === 'Clear')        return 'from-amber-400 to-orange-500'
  if (condition === 'Clouds')       return 'from-gray-400 to-slate-600'
  if (condition === 'Rain' || condition === 'Drizzle') return 'from-slate-500 to-blue-900'
  if (condition === 'Snow')         return 'from-blue-100 to-slate-300'
  if (condition === 'Thunderstorm') return 'from-gray-700 to-slate-900'
  return 'from-blue-400 to-indigo-600'
}

function Meteo() {
  const { ville } = useParams()
  const navigate = useNavigate()
  const [meteo, setMeteo] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    setChargement(true)
    setErreur(null)

    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${ville}&appid=${API_KEY}&units=metric&lang=fr`)
      .then(res => {
        if (!res.ok) throw new Error('Ville introuvable')
        return res.json()
      })
      .then(data => {
        setMeteo(data)
        setChargement(false)
      })
      .catch(err => {
        setErreur(err.message)
        setChargement(false)
      })
  }, [ville])

  if (chargement) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
      <p className="text-white text-xl">Chargement...</p>
    </div>
  )

  if (erreur) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center flex-col gap-4">
      <p className="text-white text-xl">❌ {erreur}</p>
      <button
        onClick={() => navigate('/')}
        className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
      >
        Réessayer
      </button>
    </div>
  )

  const icone = `https://openweathermap.org/img/wn/${meteo.weather[0].icon}@2x.png`
  const bg = getBg(meteo.weather[0].main)

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bg} flex items-center justify-center px-4`}>
      <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-8 text-white text-center w-full max-w-sm shadow-xl">

        {/* Ville */}
        <h1 className="text-4xl font-bold">{meteo.name}</h1>
        <p className="text-blue-100 mt-1">{meteo.sys.country}</p>

        {/* Icône + température */}
        <img src={icone} alt={meteo.weather[0].description} className="w-24 h-24 mx-auto my-2" />
        <p className="text-7xl font-bold">{Math.round(meteo.main.temp)}°</p>
        <p className="text-blue-100 capitalize mt-1">{meteo.weather[0].description}</p>

        {/* Détails */}
        <div className="grid grid-cols-3 gap-4 mt-8 bg-white/10 rounded-2xl p-4">
          <div>
            <p className="text-blue-100 text-xs">Ressenti</p>
            <p className="font-semibold">{Math.round(meteo.main.feels_like)}°</p>
          </div>
          <div>
            <p className="text-blue-100 text-xs">Humidité</p>
            <p className="font-semibold">{meteo.main.humidity}%</p>
          </div>
          <div>
            <p className="text-blue-100 text-xs">Vent</p>
            <p className="font-semibold">{Math.round(meteo.wind.speed * 3.6)} km/h</p>
          </div>
        </div>

        {/* Retour */}
        <button
          onClick={() => navigate('/')}
          className="mt-6 text-blue-100 hover:text-white text-sm transition-colors"
        >
          ← Nouvelle recherche
        </button>

      </div>
    </div>
  )
}

export default Meteo