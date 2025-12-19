
import pool from './config/db.js';
import dotenv from 'dotenv';
dotenv.config();

const checkCategories = async () => {
    try {
        console.log('Fetching categories from DB...');
        const result = await pool.query('SELECT * FROM categories');
        console.log('Categories found:', result.rows);

        if (result.rows.length === 0) {
            console.log('⚠️ No categories found! You need to seed the database.');
        } else {
            console.log(`✅ Found ${result.rows.length} categories.`);
        }
    } catch (error) {
        console.error('Error fetching categories:', error);
    } finally {
        // pool.end();
        process.exit();
    }
};

checkCategories();
