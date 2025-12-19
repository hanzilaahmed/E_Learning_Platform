// Quick test to verify upload routes are loaded correctly
import express from 'express';

const app = express();

// Test import
try {
    const uploadRoutes = await import('./routes/uploadRoutes.js');
    console.log('✅ Upload routes imported successfully!');
    console.log('Available routes:', uploadRoutes.default);
} catch (error) {
    console.error('❌ Failed to import upload routes:', error.message);
    process.exit(1);
}

console.log('✅ All imports successful!');
process.exit(0);
