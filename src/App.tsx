import { Routes, Route } from 'react-router-dom'
import Accueil from './pages/Accueil'
import Meteo from './pages/Meteo'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />
      <Route path="/meteo/:ville" element={<Meteo />} />
    </Routes>
  )
}

export default App