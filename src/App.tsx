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
import { Login } from './pages/Auth/Login'
import { Signup } from './pages/Auth/Signup'
import { ForgotPassword } from './pages/Auth/ForgotPassword'
import { ResetPassword } from './pages/Auth/ResetPassword'
import { ConfirmEmail } from './pages/Auth/ConfirmEmail'
import { Account } from './pages/Account/Account'
import { Favorites } from './pages/Favorites/Favorites'
import { Privacy } from './pages/Privacy/Privacy'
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
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/confirm-email" element={<ConfirmEmail />} />
            <Route path="/account" element={<Account />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <Footer/>
      </div>
    </BrowserRouter>
  )
}

export default App