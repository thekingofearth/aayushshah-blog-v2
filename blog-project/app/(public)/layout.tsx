import Navbar from '@/components/Navbar'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-gray-100 dark:border-gray-800 py-8 mt-16">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-gray-400 dark:text-gray-600">
          Made with ❤️ by Aayush Shah
        </div>
      </footer>
    </div>
  )
}
