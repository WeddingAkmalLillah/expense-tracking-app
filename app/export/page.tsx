'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { exportToCSV, exportToJSON, importFromJSON } from '@/app/actions/export'
import { Download, Upload } from 'lucide-react'

export default function ExportImportPage() {
  const [loading, setLoading] = useState(false)
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [importCount, setImportCount] = useState(0)

  const handleExportCSV = async () => {
    setLoading(true)
    try {
      const csv = await exportToCSV()
      downloadFile(csv, 'expenses.csv', 'text/csv')
    } catch (error) {
      console.error('Export error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExportJSON = async () => {
    setLoading(true)
    try {
      const json = await exportToJSON()
      downloadFile(json, 'expenses.json', 'application/json')
    } catch (error) {
      console.error('Export error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    setImportStatus(null)

    try {
      const content = await file.text()
      const result = await importFromJSON(content)

      if (result.success) {
        setImportStatus({
          type: 'success',
          message: `Successfully imported ${result.imported} expenses!`,
        })
        setImportCount(result.imported || 0)
      } else {
        setImportStatus({
          type: 'error',
          message: result.error || 'Import failed',
        })
      }
    } catch (error) {
      setImportStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Import failed',
      })
    } finally {
      setLoading(false)
    }
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const element = document.createElement('a')
    element.setAttribute('href', `data:${type};charset=utf-8,${encodeURIComponent(content)}`)
    element.setAttribute('download', filename)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Export & Import</h1>
          <p className="text-muted-foreground mt-1">Backup and restore your expense data</p>
        </div>

        {/* Export Section */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Export to CSV */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Export to CSV</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Download your expenses as a spreadsheet file
                </p>
              </div>
              <Download className="w-5 h-5 text-blue-600" />
            </div>
            <Button onClick={handleExportCSV} disabled={loading} className="w-full">
              {loading ? 'Exporting...' : 'Export CSV'}
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              Perfect for Excel, Google Sheets, or other spreadsheet applications
            </p>
          </Card>

          {/* Export to JSON */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Export to JSON</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Download your expenses as a JSON file
                </p>
              </div>
              <Download className="w-5 h-5 text-green-600" />
            </div>
            <Button onClick={handleExportJSON} disabled={loading} className="w-full">
              {loading ? 'Exporting...' : 'Export JSON'}
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              Ideal for backups and importing into other applications
            </p>
          </Card>
        </div>

        {/* Import Section */}
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Import Data</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Import expenses from a JSON file
              </p>
            </div>
            <Upload className="w-5 h-5 text-purple-600" />
          </div>

          <div className="space-y-4">
            {/* File Input */}
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <label className="cursor-pointer">
                <Input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  disabled={loading}
                  className="hidden"
                />
                <div className="space-y-2">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                  <p className="font-medium">Click to select JSON file</p>
                  <p className="text-sm text-muted-foreground">or drag and drop</p>
                </div>
              </label>
            </div>

            {/* Status Message */}
            {importStatus && (
              <div
                className={`p-4 rounded-lg ${
                  importStatus.type === 'success'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                <p className="font-medium">{importStatus.message}</p>
                {importCount > 0 && (
                  <p className="text-sm mt-1">
                    {importCount} expenses have been added to your account
                  </p>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Instructions */}
        <Card className="p-6 bg-blue-50">
          <h3 className="font-semibold text-blue-900 mb-3">How to Use</h3>
          <div className="space-y-3 text-sm text-blue-800">
            <div>
              <p className="font-medium">Exporting:</p>
              <ul className="list-disc list-inside space-y-1 mt-1">
                <li>Click "Export CSV" or "Export JSON" to download your data</li>
                <li>CSV files can be opened in Excel or Google Sheets</li>
                <li>JSON files are ideal for backups or importing elsewhere</li>
              </ul>
            </div>
            <div>
              <p className="font-medium">Importing:</p>
              <ul className="list-disc list-inside space-y-1 mt-1">
                <li>Select a JSON file that was previously exported</li>
                <li>The file must contain an "expenses" array with date, description, category, and amount</li>
                <li>Duplicate expenses will not be imported</li>
                <li>New categories will be created automatically if needed</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* File Format Info */}
        <Card className="p-6 bg-gray-50">
          <h3 className="font-semibold text-gray-900 mb-3">JSON File Format</h3>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded text-xs overflow-auto">
            {`{
  "exportDate": "2024-01-15T10:30:00.000Z",
  "expenses": [
    {
      "id": 1,
      "date": "2024-01-15",
      "description": "Coffee",
      "category": "Food & Dining",
      "amount": 4.50
    }
  ],
  "summary": {
    "totalExpenses": 1,
    "totalAmount": 4.50
  }
}`}
          </pre>
        </Card>
      </div>
    </div>
  )
}
