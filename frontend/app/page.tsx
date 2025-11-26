import Link from 'next/link'
import { Upload, Shield, FileCheck, BarChart3 } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Certificate Authenticity Detection System
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Verify the authenticity of certificates using advanced OCR, metadata analysis, 
            QR code verification, and tamper detection
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <FeatureCard
            icon={<Upload className="w-8 h-8" />}
            title="Upload Certificate"
            description="Upload PDF certificates for analysis"
            link="/upload"
          />
          <FeatureCard
            icon={<FileCheck className="w-8 h-8" />}
            title="View Certificates"
            description="Browse and manage uploaded certificates"
            link="/certificates"
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8" />}
            title="Trust Score"
            description="View detailed trust scores and analysis"
            link="/trust-scores"
          />
          <FeatureCard
            icon={<BarChart3 className="w-8 h-8" />}
            title="Analytics"
            description="View system analytics and reports"
            link="/analytics"
          />
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">How It Works</h2>
          <div className="space-y-4">
            <Step number="1" title="PDF to PNG Conversion" description="Convert PDF pages to high-quality PNG images for analysis" />
            <Step number="2" title="OCR Extraction" description="Extract text content using advanced OCR technology" />
            <Step number="3" title="Metadata Parsing" description="Analyze PDF metadata and XMP data for authenticity indicators" />
            <Step number="4" title="QR Code Detection" description="Detect and verify QR codes embedded in certificates" />
            <Step number="5" title="Tamper Detection" description="Identify suspicious modifications with heatmap visualization" />
            <Step number="6" title="Trust Score" description="Calculate comprehensive trust score with detailed explanations" />
          </div>
        </div>
      </div>
    </main>
  )
}

function FeatureCard({ icon, title, description, link }: { icon: React.ReactNode, title: string, description: string, link: string }) {
  return (
    <Link href={link}>
      <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow cursor-pointer">
        <div className="text-blue-600 mb-4">{icon}</div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </Link>
  )
}

function Step({ number, title, description }: { number: string, title: string, description: string }) {
  return (
    <div className="flex items-start space-x-4">
      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
        {number}
      </div>
      <div>
        <h3 className="font-semibold text-lg">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  )
}

