// Insert categories into database
import pool from './config/db.js';

async function insertCategories() {
    try {
        console.log('Inserting categories...');

        const categories = [
            { id: 1, name: 'Web Development', description: 'Learn web technologies and frameworks', icon: '💻' },
            { id: 2, name: 'Data Science', description: 'Master data analysis and machine learning', icon: '📊' },
            { id: 3, name: 'Mobile Development', description: 'Build mobile applications', icon: '📱' },
            { id: 4, name: 'Design', description: 'UI/UX and graphic design', icon: '🎨' },
            { id: 5, name: 'Business', description: 'Business and entrepreneurship', icon: '💼' },
            { id: 6, name: 'Photography', description: 'Photography and videography', icon: '📸' }
        ];

        for (const cat of categories) {
            await pool.query(
                `INSERT INTO categories (id, name, description, icon) 
         VALUES ($1, $2, $3, $4) 
         ON CONFLICT (id) DO NOTHING`,
                [cat.id, cat.name, cat.description, cat.icon]
            );
            console.log(`✅ Inserted: ${cat.name}`);
        }

        // Check what was inserted
        const result = await pool.query('SELECT * FROM categories ORDER BY id');
        console.log('\n📋 Categories in database:');
        console.table(result.rows);

        await pool.end();
        console.log('\n✅ Done!');
    } catch (error) {
        console.error('❌ Error:', error.message);
        await pool.end();
        process.exit(1);
    }
}

insertCategories();
