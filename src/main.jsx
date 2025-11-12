import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { AuthProvider } from './Auth/AuthProvider.jsx'
import store from './redux/store.jsx'

createRoot(document.getElementById('root')).render(
  // <Provider store={store}>
  <AuthProvider >
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  </AuthProvider>
  // </Provider>
)
