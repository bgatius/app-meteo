import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMeteo } from '../context/MeteoContext'

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY

// --- Description des données de l'API ---
interface MeteoData {
  name: string
  sys: { country: string }
  weather: { icon: string; description: string; main: string }[]
  main: { temp: number; feels_like: number; humidity: number }
  wind: { speed: number }
}

interface PrevisionItem {
  dt: number
  dt_txt: string
  weather: { icon: string; description: string }[]
  main: { temp: number }
}

interface ForecastResponse {
  list: PrevisionItem[]
}

// --- Fonctions utilitaires ---
function getBg(condition: string): string {
  if (condition === 'Clear')        return 'from-amber-400 to-orange-500'
  if (condition === 'Clouds')       return 'from-gray-400 to-slate-600'
  if (condition === 'Rain' || condition === 'Drizzle') return 'from-slate-500 to-blue-900'
  if (condition === 'Snow')         return 'from-blue-100 to-slate-300'
  if (condition === 'Thunderstorm') return 'from-gray-700 to-slate-900'
  return 'from-blue-400 to-indigo-600'
}

function extraireJours(liste: PrevisionItem[]): PrevisionItem[] {
  const jours: Record<string, PrevisionItem> = {}
  liste.forEach(item => {
    const date = item.dt_txt.split(' ')[0]
    if (!jours[date]) jours[date] = item
  })
  return Object.values(jours).slice(1, 6)
}

function Meteo() {
  const { ville } = useParams()
  const navigate = useNavigate()
  const { ajouterRecherche } = useMeteo()

  const [meteo, setMeteo] = useState<MeteoData | null>(null)
  const [previsions, setPrevisions] = useState<PrevisionItem[]>([])
  const [chargement, setChargement] = useState<boolean>(true)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    setChargement(true)
    setErreur(null)

    Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?q=${ville}&appid=${API_KEY}&units=metric&lang=fr`),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${ville}&appid=${API_KEY}&units=metric&lang=fr`)
    ])
      .then(([res1, res2]) => {
        if (!res1.ok || !res2.ok) throw new Error('Ville introuvable')
        return Promise.all([
          res1.json() as Promise<MeteoData>,
          res2.json() as Promise<ForecastResponse>
        ])
      })
      .then(([meteoData, forecastData]) => {
        setMeteo(meteoData)
        setPrevisions(extraireJours(forecastData.list))
        ajouterRecherche(meteoData.name)
        setChargement(false)
      })
      .catch((err: Error) => {
        setErreur(err.message)
        setChargement(false)
      })
  }, [ville])

  if (chargement) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
      <p className="text-white text-xl">Chargement...</p>
    </div>
  )

  if (erreur || !meteo) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center flex-col gap-4">
      <p className="text-white text-xl">❌ {erreur ?? 'Erreur'}</p>
      <button onClick={() => navigate('/')} className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors">
        Réessayer
      </button>
    </div>
  )

  const icone = `https://openweathermap.org/img/wn/${meteo.weather[0].icon}@2x.png`
  const bg = getBg(meteo.weather[0].main)

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bg} flex items-center justify-center px-4 py-10`}>
      <div className="w-full max-w-sm">

        <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-8 text-white text-center shadow-xl">
          <h1 className="text-4xl font-bold">{meteo.name}</h1>
          <p className="text-white/70 mt-1">{meteo.sys.country}</p>
          <img src={icone} alt={meteo.weather[0].description} className="w-24 h-24 mx-auto my-2" />
          <p className="text-7xl font-bold">{Math.round(meteo.main.temp)}°</p>
          <p className="text-white/80 capitalize mt-1">{meteo.weather[0].description}</p>

          <div className="grid grid-cols-3 gap-4 mt-8 bg-white/10 rounded-2xl p-4">
            <div>
              <p className="text-white/60 text-xs">Ressenti</p>
              <p className="font-semibold">{Math.round(meteo.main.feels_like)}°</p>
            </div>
            <div>
              <p className="text-white/60 text-xs">Humidité</p>
              <p className="font-semibold">{meteo.main.humidity}%</p>
            </div>
            <div>
              <p className="text-white/60 text-xs">Vent</p>
              <p className="font-semibold">{Math.round(meteo.wind.speed * 3.6)} km/h</p>
            </div>
          </div>
        </div>

        <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-5 mt-4 shadow-xl">
          <p className="text-white/70 text-xs uppercase tracking-wider mb-3">Prévisions 5 jours</p>
          <div className="space-y-2">
            {previsions.map(jour => (
              <div key={jour.dt} className="flex items-center justify-between text-white">
                <span className="text-sm w-24">
                  {new Date(jour.dt * 1000).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                </span>
                <img
                  src={`https://openweathermap.org/img/wn/${jour.weather[0].icon}.png`}
                  alt={jour.weather[0].description}
                  className="w-8 h-8"
                />
                <span className="text-sm capitalize text-white/70 flex-1 text-center hidden sm:block">
                  {jour.weather[0].description}
                </span>
                <span className="font-semibold">{Math.round(jour.main.temp)}°</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={() => navigate('/')} className="mt-5 text-white/70 hover:text-white text-sm transition-colors w-full text-center">
          ← Nouvelle recherche
        </button>

      </div>
    </div>
  )
}

export default Meteo