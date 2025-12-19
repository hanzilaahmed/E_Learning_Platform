
import pool from './config/db.js';
import dotenv from 'dotenv';
dotenv.config();

const checkSchema = async () => {
    try {
        console.log('Checking courses table schema...');
        const result = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'courses';
        `);

        const columns = result.rows.map(row => row.column_name);
        console.log('Columns in courses table:', columns);

        if (columns.includes('promo_video_url')) {
            console.log('✅ promo_video_url column exists.');
        } else {
            console.log('❌ promo_video_url column MISSING.');

            // Allow auto-fix?
            console.log('Attempting to add column...');
            await pool.query('ALTER TABLE courses ADD COLUMN promo_video_url VARCHAR(500);');
            console.log('✅ Added promo_video_url column.');
        }
    } catch (error) {
        console.error('Error checking schema:', error);
    } finally {
        // Close pool to allow script to exit
        // pool.end(); // standard pg pool usually doesn't need explicit close for script if not persistent, but good practice.
        process.exit();
    }
};

checkSchema();
