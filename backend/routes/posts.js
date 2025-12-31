const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
    createPost,
    getPublishedPosts,
    updatePost,
    deletePost,
    publishPost
} = require('../controllers/postController');
const { addComment, getComments } = require('../controllers/commentController');
const { likePost, unlikePost, getLikeCount } = require('../controllers/likeController');

router.post('/', authMiddleware, createPost);
router.get('/', authMiddleware, getPublishedPosts);
router.put('/:id', authMiddleware, updatePost);
router.delete('/:id', authMiddleware, deletePost);
router.post('/:id/publish', authMiddleware, publishPost);

router.post('/:id/comments', authMiddleware, addComment);
router.get('/:id/comments', authMiddleware, getComments);

router.post('/:id/like', authMiddleware, likePost);
router.post('/:id/unlike', authMiddleware, unlikePost);
router.get('/:id/likes/count', authMiddleware, getLikeCount);

module.exports = router;