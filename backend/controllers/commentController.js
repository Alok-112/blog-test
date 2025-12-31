const db = require('../db');

const addComment = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const { content } = req.body;
        const userId = req.user.id;

        if (!content || content.trim() === '') {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        // Check if post exists and is published
        const [posts] = await connection.query(
            'SELECT status FROM posts WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (posts[0].status !== 'PUBLISHED') {
            return res.status(403).json({ message: 'Cannot comment on unpublished posts' });
        }

        const [result] = await connection.query(
            'INSERT INTO comments (content, post_id, author_id) VALUES (?, ?, ?)',
            [content, id, userId]
        );

        res.status(201).json({
            message: 'Comment added successfully',
            commentId: result.insertId
        });
    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({ message: 'Server error adding comment' });
    } finally {
        connection.release();
    }
};

const getComments = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;

        const [comments] = await connection.query(`
            SELECT 
                c.id, c.content, c.created_at,
                u.username as author_name
            FROM comments c
            JOIN users u ON c.author_id = u.id
            WHERE c.post_id = ? AND c.deleted_at IS NULL
            ORDER BY c.created_at ASC
        `, [id]);

        res.json({ comments });
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({ message: 'Server error fetching comments' });
    } finally {
        connection.release();
    }
};

module.exports = { addComment, getComments };

