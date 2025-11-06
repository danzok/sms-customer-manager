import { NextRequest, NextResponse } from 'next/server';
import { db, customers } from '@/db';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from '@/lib/utils/uuid';

// Mock implementations for missing dependencies (would be replaced with actual packages)
const parsePhoneNumber = (phone: string) => {
  // Simple validation - in real implementation, use libphonenumber-js
  const cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.length === 10 && cleanPhone.startsWith('1')) {
    return {
      isValid: true,
      country: 'US',
      region: 'CA', // Mock state - would extract from area code
      format: `+1${cleanPhone}`
    };
  }
  return { isValid: false, country: null, region: null, format: null };
};

const lookupPhoneNumber = async (phone: string) => {
  // Mock Twilio lookup - in real implementation, use Twilio SDK
  const parsed = parsePhoneNumber(phone);
  return {
    valid: parsed.isValid,
    carrier: 'Mock Carrier',
    type: 'mobile'
  };
};

const parseCSV = (csvText: string): any[] => {
  // Simple CSV parsing - in real implementation, use papaparse
  const lines = csvText.split('\n').filter(line => line.trim());
  const result = [];

  for (let i = 1; i < lines.length; i++) { // Skip header
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    if (values.length >= 1) {
      result.push({
        phone: values[0],
        label: values[1] || null
      });
    }
  }

  return result;
};

// Handle single customer addition
export async function addCustomer(phone: string, label?: string) {
  try {
    // Validate phone number format
    const parsed = parsePhoneNumber(phone);
    if (!parsed.isValid) {
      return {
        success: false,
        error: `Invalid phone number format: ${phone}`
      };
    }

    // Check if phone already exists
    const existing = await db.select()
      .from(customers)
      .where(eq(customers.phone, parsed.format))
      .limit(1);

    if (existing.length > 0) {
      return {
        success: false,
        error: `Phone number already exists: ${parsed.format}`
      };
    }

    // Verify with Twilio lookup (mocked)
    const lookup = await lookupPhoneNumber(parsed.format);

    // Create customer record
    const newCustomer = {
      id: uuidv4(),
      phone: parsed.format,
      state: parsed.region,
      valid: lookup.valid,
      label: label || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.insert(customers).values(newCustomer);

    return {
      success: true,
      customer: newCustomer
    };
  } catch (error) {
    console.error('Error adding customer:', error);
    return {
      success: false,
      error: 'Internal server error'
    };
  }
}

// Handle CSV upload and bulk customer addition
export async function processCSVUpload(csvContent: string) {
  try {
    const rows = parseCSV(csvContent);
    const results = {
      savedCount: 0,
      errors: [] as string[]
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const lineNumber = i + 2; // +2 because CSV is 1-indexed and we skip header

      if (!row.phone) {
        results.errors.push(`Line ${lineNumber}: Missing phone number`);
        continue;
      }

      const result = await addCustomer(row.phone, row.label);
      if (result.success) {
        results.savedCount++;
      } else {
        results.errors.push(`Line ${lineNumber}: ${result.error}`);
      }
    }

    return results;
  } catch (error) {
    console.error('Error processing CSV:', error);
    return {
      savedCount: 0,
      errors: ['Failed to process CSV file']
    };
  }
}

// Get all customers grouped by state
export async function getCustomersByState() {
  try {
    const allCustomers = await db.select()
      .from(customers)
      .orderBy(customers.state);

    // Group by state
    const grouped = allCustomers.reduce((acc, customer) => {
      const state = customer.state || 'Unknown';
      if (!acc[state]) {
        acc[state] = [];
      }
      acc[state].push(customer);
      return acc;
    }, {} as Record<string, typeof allCustomers>);

    return {
      success: true,
      data: grouped
    };
  } catch (error) {
    console.error('Error fetching customers:', error);
    return {
      success: false,
      error: 'Failed to fetch customers'
    };
  }
}