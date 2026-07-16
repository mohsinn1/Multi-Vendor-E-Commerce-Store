import { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import StorefrontLayout from './components/layouts/StorefrontLayout'

function App() {
  
  return (
<BrowserRouter>

<AppRoutes/>

<StorefrontLayout/>

</BrowserRouter>

  )
}

export default App
