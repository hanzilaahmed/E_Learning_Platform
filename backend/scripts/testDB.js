// Test database connection and course creation
import pool from './config/db.js';

async function testCourseCreation() {
    try {
        console.log('Testing database connection...');

        // Test if courses table exists
        const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'courses'
      );
    `);

        console.log('Courses table exists:', tableCheck.rows[0].exists);

        if (!tableCheck.rows[0].exists) {
            console.error('ERROR: courses table does not exist!');
            console.log('Please run: node loadSchema.js');
            process.exit(1);
        }

        // Test course creation
        const testCourse = {
            instructor_id: 1, // Assuming user ID 1 exists
            title: 'Test Course',
            slug: 'test-course',
            description: 'Test description',
            level: 'beginner',
            price: 0
        };

        console.log('Attempting to create test course...');
        const result = await pool.query(
            `INSERT INTO courses (instructor_id, title, slug, description, level, price)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
            [testCourse.instructor_id, testCourse.title, testCourse.slug, testCourse.description, testCourse.level, testCourse.price]
        );

        console.log('✅ Course created successfully!', result.rows[0]);

        // Clean up
        await pool.query('DELETE FROM courses WHERE slug = $1', ['test-course']);
        console.log('✅ Test course deleted');

        await pool.end();
        console.log('\n✅ All tests passed!');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Full error:', error);
        await pool.end();
        process.exit(1);
    }
}

testCourseCreation();
