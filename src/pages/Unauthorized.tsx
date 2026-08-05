import { Link } from 'react-router-dom'

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <div className="max-w-md bg-white p-8 rounded-2xl shadow-xl space-y-6">
        <h1 className="text-6xl font-extrabold text-red-500">403</h1>
        <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
        <p className="text-gray-600">
          You do not have the required permissions to view this page.
        </p>
        <Link
          to="/"
          className="inline-block w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 px-4 rounded-xl transition duration-150"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  )
}
