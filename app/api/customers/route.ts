import { NextRequest, NextResponse } from 'next/server';
import { addCustomer, getCustomersByState } from '@/lib/controllers/customersController';

// GET /api/customers - Fetch all customers grouped by state
export async function GET() {
  const result = await getCustomersByState();

  if (!result.success) {
    return NextResponse.json(
      { error: result.error },
      { status: 500 }
    );
  }

  return NextResponse.json({
    customers: result.data,
    totalStates: Object.keys(result.data).length,
    totalCustomers: Object.values(result.data).reduce((sum, customers) => sum + customers.length, 0)
  });
}

// POST /api/customers - Add a single customer
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, label } = body;

    if (!phone) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    const result = await addCustomer(phone, label);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      customer: result.customer,
      message: 'Customer added successfully'
    });
  } catch (error) {
    console.error('POST /api/customers error:', error);
    return NextResponse.json(
      { error: 'Invalid request format' },
      { status: 400 }
    );
  }
}