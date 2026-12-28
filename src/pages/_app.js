import '@/styles/globals.css'
import '@/styles/main.scss'
import '@/styles/popup.scss'
import { Analytics } from '@vercel/analytics/next'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Analytics />
    </>
  )
}
