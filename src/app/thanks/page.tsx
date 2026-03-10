import Link from "next/link";

export default function ThanksPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Enquiry Received!</h1>
        <p className="text-gray-600 mb-2">
          Thank you for contacting <strong>Northside Electrical Dublin</strong>.
        </p>
        <p className="text-gray-600 mb-8 text-sm">
          We've received your request and our team will be in touch within 2 hours during business hours.
        </p>
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left text-sm text-gray-600">
          <p className="font-semibold text-gray-800 mb-2">What happens next?</p>
          <ul className="space-y-1">
            <li>✓ Your enquiry is logged in our system</li>
            <li>✓ Our AI assistant prepares a draft response</li>
            <li>✓ A team member reviews and sends your personalised reply</li>
            <li>✓ We arrange a site visit or quote call</li>
          </ul>
        </div>
        <Link
          href="/"
          className="text-sm text-yellow-600 hover:text-yellow-700 font-medium"
        >
          ← Submit another enquiry
        </Link>
      </div>
    </div>
  );
}
