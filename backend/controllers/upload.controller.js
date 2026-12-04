const cloudinary = require('../config/cloudinary');
const { uploadBuffer } = require('../utils/cloudinaryUpload');

exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = await uploadBuffer(req.file.buffer, {
      // One folder per user: deleteImage can then verify ownership from the public id.
      folder: `flavors-of-israel/users/${req.userId}`,
      transformation: [
        { width: 1200, height: 800, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    });

    res.json({
      message: 'Image uploaded successfully',
      url: result.secure_url,
      publicId: result.public_id
    });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading image' });
  }
};

exports.deleteImage = async (req, res) => {
  try {
    const { publicId } = req.body;

    if (typeof publicId !== 'string' || !publicId) {
      return res.status(400).json({ message: 'Public ID is required' });
    }
    // Previously any signed-in user could delete any Cloudinary asset by id.
    const ownFolder = `flavors-of-israel/users/${req.userId}/`;
    if (!publicId.startsWith(ownFolder) && !req.user.isAdmin) {
      return res.status(403).json({ message: 'You can only delete your own uploads' });
    }

    await cloudinary.uploader.destroy(publicId);
    
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting image', error: error.message });
  }
};
