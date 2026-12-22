import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from '../src/pages/Home/Home'
import Navbar from './layout/Navbar/Navbar'
import MainBackround from './layout/MainBackround/MainBackround'
import Footer from './layout/Footer/Footer'
import Games from './pages/Games/Games'
import { GameServers } from './pages/GameServers/GameServers'
import { Server } from './pages/Server/Server'
import { Charts } from './pages/Charts/Charts'
import { NotFound } from './pages/NotFound/NotFound'

function App() {
  return (
    // filter fields are bound to the address: in a transition fast typing loses letters
    <BrowserRouter unstable_useTransitions={false}>
      <div className='app-wrapper'>
        <MainBackround />
        <Navbar />
        
        <div className='container'>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/games' element={<Games/>} />
            <Route path="/games/:id" element={<GameServers />} />
            <Route path="/servers/:id" element={<Server />} />
            <Route path="/charts" element={<Charts />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <Footer/>
      </div>
    </BrowserRouter>
  )
}

export default App