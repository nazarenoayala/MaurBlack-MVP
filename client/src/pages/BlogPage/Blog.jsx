import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Loader from '../../components/Loader/Loader';
import './blog.css';

export const formatPostDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).toUpperCase();

const Blog = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const res = await api.get('/blog');
                setPosts(res.data);
            } catch (err) {
                console.error('Error fetching blog posts:', err);
                setError('Could not load the blog.');
            } finally {
                setLoading(false);
            }
        };
        fetchPosts();
    }, []);

    if (loading) return <Loader message="LOADING BLOG" />;

    return (
        <main className='blog-page'>
            <div className='blog-header'>
                <span className='blog-subt'>FROM THE STUDIO</span>
                <h1 className='blog-title'>BLOG</h1>
            </div>

            {error ? (
                <p className='blog-empty'>{error}</p>
            ) : posts.length === 0 ? (
                <p className='blog-empty'>NO POSTS YET</p>
            ) : (
                <div className='blog-grid'>
                    {posts.map((post) => (
                        <Link key={post.post_id} to={`/blog/${post.slug}`} className='blog-card'>
                            {post.cover_img_url && (
                                <div className='blog-card-img'>
                                    <img src={post.cover_img_url} alt={post.title} loading='lazy' />
                                </div>
                            )}
                            <div className='blog-card-info'>
                                <span className='blog-card-date'>{formatPostDate(post.created_at)}</span>
                                <h2 className='blog-card-title'>{post.title}</h2>
                                <p className='blog-card-excerpt'>{post.content}</p>
                                <span className='blog-card-more'>READ MORE →</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
};

export default Blog;
