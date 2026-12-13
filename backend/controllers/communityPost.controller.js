const CommunityPost = require('../models/CommunityPost');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinary');
const { pick, parsePagination, parseSort, queryString, paginationMeta } = require('../utils/http');

// Author-editable fields. likes / comments / views / userId are server-managed.
const POST_FIELDS = [
  'title', 'description', 'image', 'imagePublicId', 'tags',
  'dishType', 'isKosher', 'isVegetarian', 'isVegan', 'isPublished',
];
const SORTABLE = ['createdAt', 'views', 'title'];

exports.createPost = async (req, res) => {
  try {
    const postData = {
      ...pick(req.body, POST_FIELDS),
      userId: req.userId
    };
    
    const post = new CommunityPost(postData);
    await post.save();
    
    await post.populate('userId', 'name avatar');
    
    res.status(201).json({
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating post', error: error.message });
  }
};

exports.getAllPosts = async (req, res) => {
  try {
    const pagination = parsePagination(req.query);
    const filter = { isPublished: true };
    const tag = queryString(req.query.tag);
    const dishType = queryString(req.query.dishType);
    if (tag) filter.tags = tag;
    if (dishType) filter.dishType = dishType;

    const [posts, total] = await Promise.all([
      CommunityPost.find(filter)
        .populate('userId', 'name avatar')
        .sort(parseSort(req.query.sort, SORTABLE))
        .skip(pagination.skip)
        .limit(pagination.limit),
      CommunityPost.countDocuments(filter),
    ]);

    res.json({ posts, pagination: paginationMeta(total, pagination) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching posts', error: error.message });
  }
};

exports.getPostById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Post not found' });
    }
    const post = await CommunityPost.findById(req.params.id)
      .populate('userId', 'name avatar')
      .populate('likes', 'name avatar')
      .populate('comments.userId', 'name avatar');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    await CommunityPost.updateOne({ _id: post._id }, { $inc: { views: 1 } });
    
    res.json({ post });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching post', error: error.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    if (post.userId.toString() !== req.userId.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }
    
    const updatedPost = await CommunityPost.findByIdAndUpdate(
      req.params.id,
      pick(req.body, POST_FIELDS),
      { returnDocument: 'after', runValidators: true }
    ).populate('userId', 'name avatar');
    
    res.json({
      message: 'Post updated successfully',
      post: updatedPost
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating post', error: error.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    if (post.userId.toString() !== req.userId.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }
    
    if (post.imagePublicId) {
      await cloudinary.uploader.destroy(post.imagePublicId);
    }
    
    await CommunityPost.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting post', error: error.message });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const likeIndex = post.likes.indexOf(req.userId);
    
    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1);
    } else {
      post.likes.push(req.userId);
    }
    
    await post.save();
    
    res.json({
      message: likeIndex > -1 ? 'Post unliked' : 'Post liked',
      likes: post.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    res.status(500).json({ message: 'Error liking post', error: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    // The frontend historically sent { content }; accept both field names.
    const raw = req.body.text ?? req.body.content;
    const text = typeof raw === 'string' ? raw : '';

    if (text.trim().length === 0) {
      return res.status(400).json({ message: 'Comment text is required' });
    }
    
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    post.comments.push({
      userId: req.userId,
      text: text.trim().slice(0, 500)
    });
    
    await post.save();
    await post.populate('comments.userId', 'name avatar');
    
    res.status(201).json({
      message: 'Comment added successfully',
      comment: post.comments[post.comments.length - 1]
    });
  } catch (error) {
    res.status(500).json({ message: 'Error adding comment', error: error.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    if (comment.userId.toString() !== req.userId.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }
    
    // Subdocument#remove() no longer exists in Mongoose 7+: it threw a TypeError (HTTP 500).
    comment.deleteOne();
    await post.save();
    
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting comment', error: error.message });
  }
};

exports.getMyPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'name avatar');
    
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching posts', error: error.message });
  }
};

exports.getTrendingPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.aggregate([
      { $match: { isPublished: true } },
      {
        $addFields: {
          score: {
            $add: [
              { $multiply: [{ $size: '$likes' }, 2] },
              { $multiply: [{ $size: '$comments' }, 1.5] },
              { $divide: ['$views', 10] }
            ]
          }
        }
      },
      { $sort: { score: -1 } },
      { $limit: 12 }
    ]);
    
    await CommunityPost.populate(posts, { path: 'userId', select: 'name avatar' });
    
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching trending posts', error: error.message });
  }
};
