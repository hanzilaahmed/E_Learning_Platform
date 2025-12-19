
import pool from './config/db.js';
import dotenv from 'dotenv';
dotenv.config();

const categories = [
    { id: 1, name: 'Web Development', icon: '💻' },
    { id: 2, name: 'Data Science', icon: '📊' },
    { id: 3, name: 'Mobile Development', icon: '📱' },
    { id: 4, name: 'Design', icon: '🎨' },
    { id: 5, name: 'Business', icon: '💼' },
    { id: 6, name: 'Photography', icon: '📸' }
];

const seedCategories = async () => {
    try {
        console.log('Seeding categories...');

        // Clear existing (optional, but safer to avoid dupes if partially filled)
        // await pool.query('DELETE FROM categories'); 

        for (const cat of categories) {
            // Check if exists
            const res = await pool.query('SELECT id FROM categories WHERE id = $1', [cat.id]);
            if (res.rows.length === 0) {
                await pool.query(
                    'INSERT INTO categories (id, name, icon) VALUES ($1, $2, $3)',
                    [cat.id, cat.name, cat.icon]
                );
                console.log(`Inserted: ${cat.name}`);
            } else {
                console.log(`Skipped (exists): ${cat.name}`);
            }
        }

        // Update sequence
        await pool.query("SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories))");
        console.log('✅ Categories seeded successfully.');

    } catch (error) {
        console.error('Error seeding categories:', error);
    } finally {
        process.exit();
    }
};

seedCategories();
