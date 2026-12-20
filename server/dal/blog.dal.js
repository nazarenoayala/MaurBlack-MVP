const db = require('../config/db');

//Agrega las fotos de cada post (ordenadas) al resultado
const attachImages = async (posts) => {
    if (posts.length === 0) return posts;
    const ids = posts.map(p => p.post_id);
    const [images] = await db.query(
        'SELECT image_id, post_id, img_url, position FROM blog_images WHERE post_id IN (?) ORDER BY position, image_id',
        [ids]
    );
    return posts.map(p => ({ ...p, images: images.filter(img => img.post_id === p.post_id) }));
};

//Publico: solo posts publicados, del mas nuevo al mas viejo
const getPublishedPosts = async () => {
    const [rows] = await db.query(
        'SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY created_at DESC, post_id DESC'
    );
    return attachImages(rows);
};

const getPublishedPostBySlug = async (slug) => {
    const [rows] = await db.query(
        'SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1', [slug]
    );
    const [post] = await attachImages(rows);
    return post;
};

//Admin: todos los posts, incluidos borradores
const getAllPosts = async () => {
    const [rows] = await db.query('SELECT * FROM blog_posts ORDER BY created_at DESC, post_id DESC');
    return attachImages(rows);
};

const slugExists = async (slug, excludeId = null) => {
    const [rows] = await db.query(
        'SELECT post_id FROM blog_posts WHERE slug = ? AND post_id <> ?',
        [slug, excludeId || 0]
    );
    return rows.length > 0;
};

const createPost = async ({ title, slug, content, cover_img_url, is_published }) => {
    const [res] = await db.query(
        `INSERT INTO blog_posts (title, slug, content, cover_img_url, is_published)
         VALUES (?, ?, ?, ?, ?)`,
        [title, slug, content, cover_img_url || null, is_published]
    );
    return res.insertId;
};

const updatePost = async (id, { title, slug, content, cover_img_url, fallback_cover, is_published }) => {
    const fields = ['title = ?', 'slug = ?', 'content = ?', 'is_published = ?'];
    const values = [title, slug, content, is_published];
    if (cover_img_url) {
        fields.push('cover_img_url = ?');
        values.push(cover_img_url);
    } else if (fallback_cover) {
        //si el post no tenia portada, usa la primera foto nueva
        fields.push('cover_img_url = COALESCE(cover_img_url, ?)');
        values.push(fallback_cover);
    }
    values.push(id);
    const [res] = await db.query(
        `UPDATE blog_posts SET ${fields.join(', ')} WHERE post_id = ?`, values
    );
    return res;
};

const deletePost = async (id) => {
    const [res] = await db.query('DELETE FROM blog_posts WHERE post_id = ?', [id]);
    return res;
};

const addImages = async (postId, urls) => {
    if (urls.length === 0) return;
    const [[{ maxPos }]] = await db.query(
        'SELECT COALESCE(MAX(position), -1) AS maxPos FROM blog_images WHERE post_id = ?', [postId]
    );
    const start = Number(maxPos) + 1; //MAX() puede venir como string
    const rows = urls.map((url, i) => [postId, url, start + i]);
    await db.query('INSERT INTO blog_images (post_id, img_url, position) VALUES ?', [rows]);
};

const deleteImage = async (imageId) => {
    const [res] = await db.query('DELETE FROM blog_images WHERE image_id = ?', [imageId]);
    return res;
};

module.exports = {
    getPublishedPosts,
    getPublishedPostBySlug,
    getAllPosts,
    slugExists,
    createPost,
    updatePost,
    deletePost,
    addImages,
    deleteImage
};
