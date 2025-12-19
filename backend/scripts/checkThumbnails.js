// Check if thumbnails are being saved in the database
import pool from './config/db.js';

async function checkThumbnails() {
    try {
        console.log('Checking courses with thumbnails...\n');

        const result = await pool.query(`
            SELECT id, title, thumbnail, created_at
            FROM courses
            ORDER BY created_at DESC
            LIMIT 10
        `);

        if (result.rows.length === 0) {
            console.log('No courses found in database.');
        } else {
            console.log(`Found ${result.rows.length} courses:\n`);
            result.rows.forEach(course => {
                console.log(`ID: ${course.id}`);
                console.log(`Title: ${course.title}`);
                console.log(`Thumbnail: ${course.thumbnail || '(NULL)'}`);
                console.log(`Created: ${course.created_at}`);
                console.log('---');
            });
        }

        await pool.end();
    } catch (error) {
        console.error('Error:', error.message);
        await pool.end();
        process.exit(1);
    }
}

checkThumbnails();
