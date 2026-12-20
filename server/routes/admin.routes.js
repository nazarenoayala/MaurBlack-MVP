const express = require('express');
const router = express.Router();
const { isAuth, isAdmin } = require('../middlewares/authToken');
const upload = require('../middlewares/uploadMulter');
const adminController = require('../controllers/admin.controller');
const blogController = require('../controllers/blog.controller');

//Blog: una portada + hasta 10 fotos por subida
const blogUpload = upload.fields([
    { name: 'cover_img', maxCount: 1 },
    { name: 'images', maxCount: 10 }
]);

//Rutas admin protegidas
router.use(isAuth, isAdmin);

//Appointments
router.get('/appointments', adminController.getAllAppointments);
router.patch('/appointments/:id/status', adminController.updateAppointmentStatus);
router.delete('/appointments/:id', adminController.deleteAppointment);

//Flashes
router.get('/flashes', adminController.getAllFlashesAdmin);
router.post('/flashes', upload.single('flash_img'), adminController.createFlash);
router.patch('/flashes/:id/availability', adminController.flashAvailability);
router.put('/flashes/:id', upload.single('flash_img'), adminController.updateFlash);
router.delete('/flashes/:id', adminController.deleteFlash);

//Works
router.post('/works', upload.single('work_img'), adminController.createWork);
router.put('/works/:id', upload.single('work_img'), adminController.updateWork);
router.delete('/works/:id', adminController.deleteWork);

//Blog
router.get('/blog', blogController.getAllPostsAdmin);
router.post('/blog', blogUpload, blogController.createPost);
router.put('/blog/:id', blogUpload, blogController.updatePost);
router.delete('/blog/:id', blogController.deletePost);
router.delete('/blog/images/:imageId', blogController.deleteImage);

module.exports = router;