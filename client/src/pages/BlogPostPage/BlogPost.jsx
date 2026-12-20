import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import Loader from '../../components/Loader/Loader';
import { formatPostDate } from '../BlogPage/Blog';
import './blogPost.css';

const BlogPost = () => {
    const { slug } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [zoomed, setZoomed] = useState(null); // foto abierta en grande

    // Devuelve el titulo original de la pestaña al salir del post
    useEffect(() => {
        const prevTitle = document.title;
        return () => { document.title = prevTitle; };
    }, []);

    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/blog/${slug}`);
                setPost(res.data);
                document.title = `${res.data.title} | Maur Black`;
            } catch (err) {
                console.error('Error fetching post:', err);
                setNotFound(true);
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [slug]);

    useEffect(() => {
        if (!zoomed) return;
        const onKey = (e) => e.key === 'Escape' && setZoomed(null);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [zoomed]);

    if (loading) return <Loader message="LOADING POST" />;

    if (notFound || !post) {
        return (
            <main className='post-page'>
                <p className='post-missing'>POST NOT FOUND</p>
                <Link to='/blog' className='post-back'>← BACK TO BLOG</Link>
            </main>
        );
    }

    // Parrafos separados por linea en blanco
    const paragraphs = post.content.split(/\n\s*\n/).filter((p) => p.trim());
    // No repetir la portada en la galeria
    const gallery = post.images.filter((img) => img.img_url !== post.cover_img_url);

    return (
        <main className='post-page'>
            <article className='post-article'>
                <Link to='/blog' className='post-back'>← BACK TO BLOG</Link>

                <span className='post-date'>{formatPostDate(post.created_at)}</span>
                <h1 className='post-title'>{post.title}</h1>

                {post.cover_img_url && (
                    <img
                        src={post.cover_img_url}
                        alt={post.title}
                        className='post-cover'
                        onClick={() => setZoomed(post.cover_img_url)}
                    />
                )}

                <div className='post-content'>
                    {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                </div>

                {gallery.length > 0 && (
                    <div className='post-gallery'>
                        {gallery.map((img) => (
                            <button key={img.image_id} className='post-gallery-item' onClick={() => setZoomed(img.img_url)}>
                                <img src={img.img_url} alt={post.title} loading='lazy' />
                            </button>
                        ))}
                    </div>
                )}
            </article>

            {zoomed && (
                <div className='post-lightbox' onClick={() => setZoomed(null)}>
                    <img src={zoomed} alt={post.title} />
                </div>
            )}
        </main>
    );
};

export default BlogPost;
