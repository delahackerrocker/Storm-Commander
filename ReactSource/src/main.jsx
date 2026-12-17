import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'

const root = createRoot(document.getElementById('root'))
function mount(Page) {
  root.render(<StrictMode><Page /></StrictMode>)
}

if (import.meta.env.BASE_URL === './' || new URLSearchParams(location.search).has('storm-view')) {
  mount(App)
} else {
  import('./site/Website').then(({ Website }) => mount(Website))
}
