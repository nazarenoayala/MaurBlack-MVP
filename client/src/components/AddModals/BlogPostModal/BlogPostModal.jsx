import { useState, useEffect } from 'react';
import './blogPostModal.css';

const EMPTY_FORM = { title: '', content: '', is_published: 1 };
const MAX_IMAGES = 10;

// Crear (sin initialData) o editar (con initialData = post existente) una entrada del blog
const BlogPostModal = ({ isOpen, onClose, onSuccess, onDeleteImage, initialData = null }) => {
    const isEdit = Boolean(initialData);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [cover, setCover] = useState(null);
    const [newImages, setNewImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        setFormData(initialData ? {
            title: initialData.title || '',
            content: initialData.content || '',
            is_published: initialData.is_published ? 1 : 0,
        } : EMPTY_FORM);
        setExistingImages(initialData?.images || []);
        setCover(null);
        setNewImages([]);
        setError('');
    }, [isOpen, initialData]);

    // URLs de vista previa para las fotos nuevas
    const [coverPreview, setCoverPreview] = useState(null);
    const [newPreviews, setNewPreviews] = useState([]);
    useEffect(() => {
        if (!cover) { setCoverPreview(null); return; }
        const url = URL.createObjectURL(cover);
        setCoverPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [cover]);
    useEffect(() => {
        const urls = newImages.map((f) => URL.createObjectURL(f));
        setNewPreviews(urls);
        return () => urls.forEach((u) => URL.revokeObjectURL(u));
    }, [newImages]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleAddImages = (e) => {
        const files = Array.from(e.target.files || []);
        setNewImages((prev) => [...prev, ...files].slice(0, MAX_IMAGES));
        e.target.value = ''; // permite volver a elegir el mismo archivo
    };

    const removeNewImage = (index) => {
        setNewImages((prev) => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = async (imageId) => {
        try {
            await onDeleteImage(imageId);
            setExistingImages((prev) => prev.filter((img) => img.image_id !== imageId));
        } catch (err) {
            setError('Could not delete the photo. Try again.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('content', formData.content);
            data.append('is_published', formData.is_published);
            if (cover) data.append('cover_img', cover);
            newImages.forEach((img) => data.append('images', img));

            await onSuccess(data);
            onClose();
        } catch (err) {
            setError(isEdit ? 'Error saving changes. Try again.' : 'Error creating post. Try again.');
        } finally {
            setLoading(false);
        }
    };

    const currentCover = coverPreview || initialData?.cover_img_url;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box modal-box-wide" onClick={(e) => e.stopPropagation()}>
                <h2 className="modal-title">{isEdit ? 'Edit Blog Post' : 'New Blog Post'}</h2>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="modal-field">
                        <label>Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label>Text</label>
                        <textarea
                            className="blog-content"
                            name="content"
                            value={formData.content}
                            onChange={handleChange}
                            required
                        />
                        <p className="modal-hint">Leave an empty line between paragraphs.</p>
                    </div>

                    <div className="modal-field">
                        <label>Status</label>
                        <select name="is_published" value={formData.is_published} onChange={handleChange}>
                            <option value={1}>Published</option>
                            <option value={0}>Draft (hidden)</option>
                        </select>
                    </div>

                    <div className="modal-field">
                        <label>Cover photo {isEdit ? '(leave empty to keep the current one)' : '(optional)'}</label>
                        {currentCover && <img src={currentCover} alt="Cover" className="modal-preview" />}
                        <input type="file" accept="image/*" onChange={(e) => setCover(e.target.files[0] || null)} />
                        {!isEdit && <p className="modal-hint">If empty, the first photo of the post is used as cover.</p>}
                    </div>

                    <div className="modal-field">
                        <label>Photos</label>
                        {(existingImages.length > 0 || newPreviews.length > 0) && (
                            <div className="blog-thumbs">
                                {existingImages.map((img) => (
                                    <div key={img.image_id} className="blog-thumb">
                                        <img src={img.img_url} alt="" />
                                        <button
                                            type="button"
                                            className="blog-thumb-remove"
                                            title="Delete photo"
                                            onClick={() => removeExistingImage(img.image_id)}
                                        >✕</button>
                                    </div>
                                ))}
                                {newPreviews.map((url, i) => (
                                    <div key={url} className="blog-thumb blog-thumb-new">
                                        <img src={url} alt="" />
                                        <button
                                            type="button"
                                            className="blog-thumb-remove"
                                            title="Remove"
                                            onClick={() => removeNewImage(i)}
                                        >✕</button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <input type="file" accept="image/*" multiple onChange={handleAddImages} />
                        <p className="modal-hint">Up to {MAX_IMAGES} new photos each time you save.</p>
                    </div>

                    {error && <p className="modal-error">{error}</p>}

                    <div className="modal-actions">
                        <button type="button" className="modal-btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="modal-btn-submit" disabled={loading}>
                            {loading ? 'Saving...' : isEdit ? 'Save changes' : Number(formData.is_published) ? 'Publish' : 'Save draft'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BlogPostModal;
