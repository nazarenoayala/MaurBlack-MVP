import { useState, useEffect } from 'react';
import './addWorkModal.css';

const CATEGORIES = [
    { id: 1, name: 'Tattoos Portfolio' },
    { id: 2, name: 'Paints Portfolio' },
];

const EMPTY_FORM = { work_title: '', description: '', category_id: 1, alt_text: '' };

// Sirve para crear (sin initialData) y para editar (con initialData = work existente)
const AddWorkModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
    const isEdit = Boolean(initialData);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Cada vez que se abre, carga los datos del work a editar (o limpia el form)
    useEffect(() => {
        if (!isOpen) return;
        setFormData(initialData ? {
            work_title: initialData.work_title || '',
            description: initialData.description || '',
            category_id: initialData.category_id || 1,
            alt_text: initialData.alt_text || '',
        } : EMPTY_FORM);
        setFile(null);
        setError('');
    }, [isOpen, initialData]);

    // Vista previa de la foto nueva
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
            data.append('work_title', formData.work_title);
            data.append('description', formData.description);
            data.append('category_id', formData.category_id);
            data.append('alt_text', formData.alt_text);
            if (file) data.append('work_img', file);

            await onSuccess(data);
            setFormData(EMPTY_FORM);
            setFile(null);
            onClose();
        } catch (err) {
            setError(isEdit ? 'Error saving changes. Try again.' : 'Error creating work. Try again.');
        } finally {
            setLoading(false);
        }
    };

    const currentImage = preview || initialData?.work_img_url;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h2 className="modal-title">{isEdit ? 'Edit Portfolio Work' : 'Add Portfolio Work'}</h2>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="modal-field">
                        <label>Title</label>
                        <input
                            type="text"
                            name="work_title"
                            value={formData.work_title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label>Category (folder)</label>
                        <select
                            name="category_id"
                            value={formData.category_id}
                            onChange={handleChange}
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="modal-field">
                        <label>Alt text (optional)</label>
                        <input
                            type="text"
                            name="alt_text"
                            value={formData.alt_text}
                            onChange={handleChange}
                        />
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
                            {loading ? 'Saving...' : isEdit ? 'Save changes' : 'Add Work'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddWorkModal;
