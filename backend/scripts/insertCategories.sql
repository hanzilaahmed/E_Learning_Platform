-- Insert default categories
INSERT INTO categories (id, name, description, icon) VALUES
(1, 'Web Development', 'Learn web technologies and frameworks', '💻'),
(2, 'Data Science', 'Master data analysis and machine learning', '📊'),
(3, 'Mobile Development', 'Build mobile applications', '📱'),
(4, 'Design', 'UI/UX and graphic design', '🎨'),
(5, 'Business', 'Business and entrepreneurship', '💼'),
(6, 'Photography', 'Photography and videography', '📸')
ON CONFLICT (id) DO NOTHING;

-- Reset the sequence to start from 7
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));
