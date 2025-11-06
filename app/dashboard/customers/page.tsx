'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Users, Plus, Download, AlertCircle, CheckCircle } from 'lucide-react';

interface Customer {
  id: string;
  phone: string;
  state: string;
  valid: boolean;
  label: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CustomersByState {
  [state: string]: Customer[];
}

interface UploadResult {
  savedCount: number;
  errors: string[];
  totalProcessed: number;
  message: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomersByState>({});
  const [loading, setLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [newPhone, setNewPhone] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/customers');
      if (!response.ok) throw new Error('Failed to fetch customers');

      const data = await response.json();
      setCustomers(data.customers);
      setUploadResult(null);
      setError(null);
    } catch (err) {
      setError('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle file upload
  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setError('Please select a CSV file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/customers/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      setUploadResult(result);
      setError(null);
      setNewPhone('');
      setNewLabel('');

      // Refresh customers list
      await fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  }, [fetchCustomers]);

  // Handle manual customer addition
  const handleAddCustomer = useCallback(async () => {
    if (!newPhone.trim()) {
      setError('Phone number is required');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: newPhone.trim(),
          label: newLabel.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add customer');
      }

      const result = await response.json();
      setUploadResult({
        savedCount: 1,
        errors: [],
        totalProcessed: 1,
        message: result.message
      });
      setError(null);
      setNewPhone('');
      setNewLabel('');

      // Refresh customers list
      await fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add customer');
    } finally {
      setLoading(false);
    }
  }, [newPhone, newLabel, fetchCustomers]);

  // Export customers by state
  const exportByState = useCallback(async (state: string) => {
    try {
      const stateCustomers = customers[state] || [];
      const csvContent = [
        'Phone,Label,State,Valid',
        ...stateCustomers.map(customer =>
          `${customer.phone},"${customer.label || ''}",${customer.state},${customer.valid}`
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `customers-${state}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to export customers');
    }
  }, [customers]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Customer Management</h1>
          <p className="text-muted-foreground">
            Upload CSV files or manually add customers for SMS marketing
          </p>
        </div>
        <Button onClick={fetchCustomers} disabled={loading}>
          <Users className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {uploadResult && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{uploadResult.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* CSV Upload Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload CSV File
            </CardTitle>
            <CardDescription>
              Upload a CSV file with phone numbers. Format: phone,label (optional)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-muted rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={loading}
                className="hidden"
                id="csv-upload"
              />
              <label
                htmlFor="csv-upload"
                className="cursor-pointer inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <Upload className="w-4 h-4" />
                Click to upload CSV file
              </label>
              <p className="text-xs text-muted-foreground mt-2">
                Maximum file size: 5MB
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Manual Entry Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Customer Manually
            </CardTitle>
            <CardDescription>
              Add a single customer with phone number and optional label
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Phone number (e.g., +1234567890)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              disabled={loading}
            />
            <Input
              placeholder="Optional label (e.g., Customer Name)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              disabled={loading}
            />
            <Button
              onClick={handleAddCustomer}
              disabled={loading || !newPhone.trim()}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Customers by State */}
      <Card>
        <CardHeader>
          <CardTitle>Customers by State</CardTitle>
          <CardDescription>
            Total: {Object.values(customers).flat().length} customers across {Object.keys(customers).length} states
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading customers...</div>
          ) : Object.keys(customers).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No customers yet. Upload a CSV file or add customers manually.
            </div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {Object.entries(customers)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([state, stateCustomers]) => (
                <AccordionItem key={state} value={state}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <span className="flex items-center gap-2">
                        {state}
                        <Badge variant="secondary">
                          {stateCustomers.length}
                        </Badge>
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          exportByState(state);
                        }}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      {stateCustomers.map((customer) => (
                        <div
                          key={customer.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex flex-col">
                              <span className="font-medium">{customer.phone}</span>
                              {customer.label && (
                                <span className="text-sm text-muted-foreground">
                                  {customer.label}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={customer.valid ? "default" : "destructive"}>
                              {customer.valid ? "Valid" : "Invalid"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}