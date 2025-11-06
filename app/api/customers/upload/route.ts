import { NextRequest, NextResponse } from 'next/server';
import { processCSVUpload } from '@/lib/controllers/customersController';

// POST /api/customers/upload - Handle CSV file upload
export async function POST(request: NextRequest) {
  try {
    // Check content type
    const contentType = request.headers.get('content-type');
    if (!contentType || !contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'Expected multipart/form-data' },
        { status: 400 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file
    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Only CSV files are allowed' },
        { status: 400 }
      );
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    // Read file content
    const arrayBuffer = await file.arrayBuffer();
    const csvContent = new TextDecoder('utf-8').decode(arrayBuffer);

    // Process CSV
    const result = await processCSVUpload(csvContent);

    return NextResponse.json({
      success: true,
      savedCount: result.savedCount,
      errors: result.errors,
      totalProcessed: result.savedCount + result.errors.length,
      message: `Processed ${result.savedCount + result.errors.length} customers. ${result.savedCount} saved, ${result.errors.length} errors.`
    });
  } catch (error) {
    console.error('POST /api/customers/upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    );
  }
}