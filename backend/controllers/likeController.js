const db = require('../db');

const likePost = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Check if post exists and is published
        const [posts] = await connection.query(
            'SELECT status FROM posts WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (posts[0].status !== 'PUBLISHED') {
            return res.status(403).json({ message: 'Cannot like unpublished posts' });
        }

        // Try to insert like - will fail if already exists due to UNIQUE constraint
        try {
            await connection.query(
                'INSERT INTO likes (post_id, user_id) VALUES (?, ?)',
                [id, userId]
            );

            res.json({ message: 'Post liked successfully' });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'You already liked this post' });
            }
            throw error;
        }
    } catch (error) {
        console.error('Like post error:', error);
        res.status(500).json({ message: 'Server error liking post' });
    } finally {
        connection.release();
    }
};

const unlikePost = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [result] = await connection.query(
            'DELETE FROM likes WHERE post_id = ? AND user_id = ?',
            [id, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ message: 'You have not liked this post' });
        }

        res.json({ message: 'Post unliked successfully' });
    } catch (error) {
        console.error('Unlike post error:', error);
        res.status(500).json({ message: 'Server error unliking post' });
    } finally {
        connection.release();
    }
};

const getLikeCount = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [countResult] = await connection.query(
            'SELECT COUNT(*) as count FROM likes WHERE post_id = ?',
            [id]
        );

        const [userLiked] = await connection.query(
            'SELECT id FROM likes WHERE post_id = ? AND user_id = ?',
            [id, userId]
        );

        res.json({
            likeCount: countResult[0].count,
            userLiked: userLiked.length > 0
        });
    } catch (error) {
        console.error('Get like count error:', error);
        res.status(500).json({ message: 'Server error fetching like count' });
    } finally {
        connection.release();
    }
};

module.exports = { likePost, unlikePost, getLikeCount };
