import { useState } from 'react'
import {BrowserRouter as Router,Routes,Route} from 'react-router-dom'

import './App.css'
import Auth from './pages/Auth'
import Home from './pages/Home'

function App() {
  

  return (
    <Router>
      <Routes>
        <Route path='/' element={<Auth />} />
        <Route path='/home' element={<Home />} />
      </Routes>
    </Router>
  )
}

export default App
