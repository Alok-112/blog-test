const db = require('../db');

const createPost = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { title, content, status } = req.body;
        const authorId = req.user.id;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }

        const postStatus = status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';

        const [result] = await connection.query(
            'INSERT INTO posts (title, content, author_id, status) VALUES (?, ?, ?, ?)',
            [title, content, authorId, postStatus]
        );

        res.status(201).json({
            message: 'Post created successfully',
            postId: result.insertId
        });
    } catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ message: 'Server error creating post' });
    } finally {
        connection.release();
    }
};

const getPublishedPosts = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const [posts] = await connection.query(`
            SELECT 
                p.id, p.title, p.content, p.status, p.created_at, p.updated_at,
                p.author_id,
                u.username as author_name,
                (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND deleted_at IS NULL) as comment_count
            FROM posts p
            JOIN users u ON p.author_id = u.id
            WHERE p.status = 'PUBLISHED' AND p.deleted_at IS NULL
            ORDER BY p.created_at DESC
        `);

        res.json({ posts });
    } catch (error) {
        console.error('Get posts error:', error);
        res.status(500).json({ message: 'Server error fetching posts' });
    } finally {
        connection.release();
    }
};

const updatePost = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const { title, content, status } = req.body;
        const userId = req.user.id;

        // Check if post exists and user is author
        const [posts] = await connection.query(
            'SELECT author_id FROM posts WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (posts[0].author_id !== userId) {
            return res.status(403).json({ message: 'Not authorized to update this post' });
        }

        const updates = [];
        const values = [];

        if (title) {
            updates.push('title = ?');
            values.push(title);
        }
        if (content) {
            updates.push('content = ?');
            values.push(content);
        }
        if (status) {
            updates.push('status = ?');
            values.push(status);
        }

        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        values.push(id);

        await connection.query(
            `UPDATE posts SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        res.json({ message: 'Post updated successfully' });
    } catch (error) {
        console.error('Update post error:', error);
        res.status(500).json({ message: 'Server error updating post' });
    } finally {
        connection.release();
    }
};

const deletePost = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Check if post exists and user is author
        const [posts] = await connection.query(
            'SELECT author_id FROM posts WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (posts[0].author_id !== userId) {
            return res.status(403).json({ message: 'Not authorized to delete this post' });
        }

        // Soft delete
        await connection.query(
            'UPDATE posts SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?',
            [id]
        );

        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({ message: 'Server error deleting post' });
    } finally {
        connection.release();
    }
};

const publishPost = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [posts] = await connection.query(
            'SELECT author_id FROM posts WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (posts[0].author_id !== userId) {
            return res.status(403).json({ message: 'Not authorized to publish this post' });
        }

        await connection.query(
            'UPDATE posts SET status = ? WHERE id = ?',
            ['PUBLISHED', id]
        );

        res.json({ message: 'Post published successfully' });
    } catch (error) {
        console.error('Publish post error:', error);
        res.status(500).json({ message: 'Server error publishing post' });
    } finally {
        connection.release();
    }
};

module.exports = {
    createPost,
    getPublishedPosts,
    updatePost,
    deletePost,
    publishPost
};
