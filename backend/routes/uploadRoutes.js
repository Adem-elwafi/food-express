const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const DATA_URL_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i;
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

router.post('/', protect, authorize('restaurateur', 'admin'), (req, res, next) => {
  try {
    const { dataUrl } = req.body || {};

    if (typeof dataUrl !== 'string' || !dataUrl.trim()) {
      return res.status(400).json({ message: 'Image requise au format base64 dataUrl.' });
    }

    const match = DATA_URL_REGEX.exec(dataUrl.trim());
    if (!match) {
      return res
        .status(400)
        .json({ message: 'Format image non supporté. Utilisez PNG, JPG, WEBP ou GIF.' });
    }

    const rawExt = match[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const buffer = Buffer.from(match[2], 'base64');

    if (!buffer.length || buffer.length > MAX_BYTES) {
      return res
        .status(400)
        .json({ message: "La taille de l'image ne doit pas dépasser 5 Mo." });
    }

    fs.mkdirSync(uploadsDir, { recursive: true });
    const savedName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, savedName), buffer);

    const relPath = `/uploads/${savedName}`;
    const url = `${req.protocol}://${req.get('host')}${relPath}`;

    return res.status(201).json({ url, path: relPath });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
