import HaradaGrid from '@/components/HaradaGrid'
import InfoModal from '@/components/InfoModal'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="container mx-auto px-4 py-4 md:py-8 max-w-7xl flex-grow">
        <div className="mb-4 md:mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900">Harada Method</h1>
            <InfoModal />
          </div>
        </div>
        
        <HaradaGrid />
      </div>
      
      <footer className="mt-12 py-6 border-t border-gray-200 bg-white">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-600">
                Created by{' '}
                <span className="font-semibold text-gray-900">Kashyab Murali</span>
              </p>    
              <div className="flex flex-col items-end gap-2">
                <a
                  href="https://kashyab.xyz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                  Portfolio
                </a>
                <p className="text-xs text-gray-500">
                  Inspired from{' '}
                  <a
                    href="https://x.com/arpangup/status/1989382191306903901"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 hover:text-gray-900 transition-colors underline"
                  >
                    @arpangup
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
