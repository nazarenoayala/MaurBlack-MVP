const blogDal = require('../dal/blog.dal');

//"Mi nuevo Tattoo!" -> "mi-nuevo-tattoo"
const slugify = (text) =>
    text
        .toString()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') //saca tildes
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 150) || 'post';

//Si el slug ya existe le agrega -2, -3, etc.
const uniqueSlug = async (title, excludeId = null) => {
    const base = slugify(title);
    let slug = base;
    let n = 2;
    while (await blogDal.slugExists(slug, excludeId)) {
        slug = `${base}-${n++}`;
    }
    return slug;
};

const toPublished = (value) => (value === undefined ? 1 : Number(value) ? 1 : 0);

//Publico

const getPosts = async (req, res) => {
    try {
        const posts = await blogDal.getPublishedPosts();
        res.status(200).json(posts);
    } catch (error) {
        console.error('Error getting blog posts:', error);
        res.status(500).json({ message: 'Error getting blog posts' });
    }
};

const getPostBySlug = async (req, res) => {
    try {
        const post = await blogDal.getPublishedPostBySlug(req.params.slug);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        res.status(200).json(post);
    } catch (error) {
        console.error('Error getting blog post:', error);
        res.status(500).json({ message: 'Error getting blog post' });
    }
};

//Admin

const getAllPostsAdmin = async (req, res) => {
    try {
        const posts = await blogDal.getAllPosts();
        res.status(200).json(posts);
    } catch (error) {
        console.error('Error getting blog posts:', error);
        res.status(500).json({ message: 'Error getting blog posts' });
    }
};

const createPost = async (req, res) => {
    try {
        const { title, content, is_published } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const cover = req.files?.cover_img?.[0];
        const images = (req.files?.images || []).map(f => f.path);

        const postId = await blogDal.createPost({
            title,
            slug: await uniqueSlug(title),
            content,
            cover_img_url: cover ? cover.path : images[0], //sin portada, usa la primera foto
            is_published: toPublished(is_published)
        });
        await blogDal.addImages(postId, images);

        res.status(201).json({ success: true, message: 'Post created', post_id: postId });
    } catch (error) {
        console.error('Error creating blog post:', error);
        res.status(500).json({ message: 'Error creating blog post' });
    }
};

const updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, is_published } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const cover = req.files?.cover_img?.[0];
        const images = (req.files?.images || []).map(f => f.path);

        const result = await blogDal.updatePost(id, {
            title,
            slug: await uniqueSlug(title, id),
            content,
            cover_img_url: cover ? cover.path : null, //si no hay portada nueva, se mantiene la actual
            fallback_cover: images[0],
            is_published: toPublished(is_published)
        });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }
        await blogDal.addImages(id, images);

        res.status(200).json({ success: true, message: 'Post updated' });
    } catch (error) {
        console.error('Error updating blog post:', error);
        res.status(500).json({ message: 'Error updating blog post' });
    }
};

const deletePost = async (req, res) => {
    try {
        await blogDal.deletePost(req.params.id);
        res.status(200).json({ success: true, message: 'Post deleted' });
    } catch (error) {
        console.error('Error deleting blog post:', error);
        res.status(500).json({ message: 'Error deleting blog post' });
    }
};

const deleteImage = async (req, res) => {
    try {
        await blogDal.deleteImage(req.params.imageId);
        res.status(200).json({ success: true, message: 'Image deleted' });
    } catch (error) {
        console.error('Error deleting blog image:', error);
        res.status(500).json({ message: 'Error deleting blog image' });
    }
};

module.exports = {
    getPosts,
    getPostBySlug,
    getAllPostsAdmin,
    createPost,
    updatePost,
    deletePost,
    deleteImage
};
