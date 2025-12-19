import pool from '../config/db.js';

// Create section
const createSection = async (req, res) => {
    try {
        const { course_id, title, description, order_index } = req.body;

        if (!course_id || !title || order_index === undefined) {
            return res.status(400).json({ error: 'Course ID, title, and order are required' });
        }

        // Verify course belongs to instructor
        const courseCheck = await pool.query(
            'SELECT * FROM courses WHERE id = $1 AND instructor_id = $2',
            [course_id, req.user.id]
        );

        if (courseCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            'INSERT INTO sections (course_id, title, description, order_index) VALUES ($1, $2, $3, $4) RETURNING *',
            [course_id, title, description || null, order_index]
        );

        res.status(201).json({
            message: 'Section created successfully',
            section: result.rows[0]
        });
    } catch (error) {
        console.error('Create section error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update section
const updateSection = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, order_index } = req.body;

        // Verify section belongs to instructor's course
        const sectionCheck = await pool.query(
            `SELECT sections.* FROM sections
       JOIN courses ON sections.course_id = courses.id
       WHERE sections.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (sectionCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            `UPDATE sections 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           order_index = COALESCE($3, order_index)
       WHERE id = $4
       RETURNING *`,
            [title, description, order_index, id]
        );

        res.json({
            message: 'Section updated successfully',
            section: result.rows[0]
        });
    } catch (error) {
        console.error('Update section error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete section
const deleteSection = async (req, res) => {
    try {
        const { id } = req.params;

        const sectionCheck = await pool.query(
            `SELECT sections.* FROM sections
       JOIN courses ON sections.course_id = courses.id
       WHERE sections.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (sectionCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await pool.query('DELETE FROM sections WHERE id = $1', [id]);

        res.json({ message: 'Section deleted successfully' });
    } catch (error) {
        console.error('Delete section error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export {
    createSection,
    updateSection,
    deleteSection
};
