const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const readToken = (req) => {
  const header = req.header('Authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

const auth = async (req, res, next) => {
  try {
    const token = readToken(req);

    if (!token) {
      return res.status(401).json({ message: 'No authentication token provided' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const user = await User.findById(decoded._id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

/** Attach req.user when a valid token is present, but never reject the request. */
const optionalAuth = async (req, res, next) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const user = await User.findById(decoded._id).select('-password');
    if (user) {
      req.user = user;
      req.userId = user._id;
    }
  } catch (_) {
    // invalid token on a public route: continue anonymously
  }
  next();
};

const isBusiness = (req, res, next) => {
  if (!req.user.isBusiness && !req.user.isAdmin) {
    return res.status(403).json({ message: 'Access denied. Business account required.' });
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
  next();
};

const isOwnerOrAdmin = (Model) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      if (!mongoose.isValidObjectId(resourceId)) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      const resource = await Model.findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      const isOwner = (resource.ownerId && resource.ownerId.toString() === req.userId.toString()) || 
                      (resource.user_id && resource.user_id.toString() === req.userId.toString());
      
      const isResourceAdmin = req.user.isAdmin;
      
      if (!isOwner && !isResourceAdmin) {
        return res.status(403).json({ message: 'Access denied. You are not the owner of this resource.' });
      }
      
      req.resource = resource;
      next();
    } catch (error) {
      res.status(500).json({ message: 'Error checking ownership' });
    }
  };
};

module.exports = { auth, optionalAuth, isBusiness, isAdmin, isOwnerOrAdmin };
