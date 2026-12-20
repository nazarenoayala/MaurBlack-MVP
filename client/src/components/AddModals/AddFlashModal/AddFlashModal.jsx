import { useState, useEffect } from 'react';
import './addFlashModal.css';

const EMPTY_FORM = { flash_title: '', price: '', is_available: 1, alt_text: '' };

// Sirve para crear (sin initialData) y para editar (con initialData = flash existente)
const AddFlashModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
    const isEdit = Boolean(initialData);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        setFormData(initialData ? {
            flash_title: initialData.flash_title || '',
            price: initialData.price ?? '',
            is_available: initialData.is_available ? 1 : 0,
            alt_text: initialData.alt_text || '',
        } : EMPTY_FORM);
        setFile(null);
        setError('');
    }, [isOpen, initialData]);

    useEffect(() => {
        if (!file) { setPreview(null); return; }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!file && !isEdit) {
            setError('Please upload an image');
            return;
        }

        setLoading(true);
        try {
            const data = new FormData();
            data.append('flash_title', formData.flash_title);
            data.append('price', formData.price);
            data.append('is_available', formData.is_available);
            data.append('alt_text', formData.alt_text);
            if (!isEdit) data.append('category_id', 1);
            if (file) data.append('flash_img', file);

            await onSuccess(data);
            setFormData(EMPTY_FORM);
            setFile(null);
            onClose();
        } catch (err) {
            setError(isEdit ? 'Error saving changes. Try again.' : 'Error creating flash. Try again.');
        } finally {
            setLoading(false);
        }
    };

    const currentImage = preview || initialData?.flash_img_url;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h2 className="modal-title">{isEdit ? 'Edit Flash Design' : 'Add Flash Design'}</h2>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="modal-field">
                        <label>Title</label>
                        <input
                            type="text"
                            name="flash_title"
                            value={formData.flash_title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label>Price ($)</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label>Description</label>
                        <input
                            type="text"
                            name="alt_text"
                            value={formData.alt_text}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="modal-field">
                        <label>Availability</label>
                        <select
                            name="is_available"
                            value={formData.is_available}
                            onChange={handleChange}
                        >
                            <option value={1}>Available</option>
                            <option value={0}>Unavailable</option>
                        </select>
                    </div>

                    <div className="modal-field">
                        <label>{isEdit ? 'Image (leave empty to keep the current one)' : 'Image'}</label>
                        {currentImage && <img src={currentImage} alt="Preview" className="modal-preview" />}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFile(e.target.files[0] || null)}
                            required={!isEdit}
                        />
                        {file && <p className="file-name">Selected: {file.name}</p>}
                    </div>

                    {error && <p className="modal-error">{error}</p>}

                    <div className="modal-actions">
                        <button type="button" className="modal-btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="modal-btn-submit" disabled={loading}>
                            {loading ? 'Saving...' : isEdit ? 'Save changes' : 'Add Flash'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddFlashModal;
