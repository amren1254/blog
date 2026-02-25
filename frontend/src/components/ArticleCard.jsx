import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

export default function ArticleCard({ article, featured = false }) {
    const timeAgo = article.published_at
        ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
        : 'Draft';

    if (featured) {
        return (
            <motion.article className="article-card article-card--featured"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}>
                <Link to={`/article/${article.slug}`} className="article-card__image-wrap">
                    {article.cover_image
                        ? <img src={article.cover_image} alt={article.title} loading="lazy" />
                        : <div className="article-card__image-placeholder" />}
                    {article.category && (
                        <span className="article-card__cat" style={{ background: article.category.color || '#C8002D' }}>
                            {article.category.name}
                        </span>
                    )}
                    {article.is_featured && <span className="article-card__featured-badge">★ Featured</span>}
                </Link>
                <div className="article-card__body">
                    {article.category && (
                        <span className="article-card__category-text">{article.category.name}</span>
                    )}
                    <Link to={`/article/${article.slug}`}>
                        <h2 className="article-card__title article-card__title--featured">{article.title}</h2>
                    </Link>
                    {article.excerpt && <p className="article-card__excerpt">{article.excerpt}</p>}
                    <div className="article-card__meta">
                        {article.author && (
                            <Link to={`/author/${article.author.username}`} className="article-card__author">
                                <div className="article-card__author-avatar">
                                    {article.author.avatar_url
                                        ? <img src={article.author.avatar_url} alt={article.author.username} />
                                        : <span>{(article.author.username?.charAt(0) || '?').toUpperCase()}</span>}
                                </div>
                                <span>{article.author.full_name || article.author.username}</span>
                            </Link>
                        )}
                        <span className="article-card__time">{timeAgo}</span>
                        <span className="article-card__views">👁 {article.views || 0}</span>
                    </div>
                </div>
            </motion.article>
        );
    }

    return (
        <motion.article className="article-card card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}>
            <Link to={`/article/${article.slug}`} className="article-card__image-wrap">
                {article.cover_image
                    ? <img src={article.cover_image} alt={article.title} loading="lazy" />
                    : <div className="article-card__image-placeholder" />}
                {article.category && (
                    <span className="article-card__cat" style={{ background: article.category.color || '#C8002D' }}>
                        {article.category.name}
                    </span>
                )}
            </Link>
            <div className="article-card__body">
                <Link to={`/article/${article.slug}`}>
                    <h3 className="article-card__title">{article.title}</h3>
                </Link>
                {article.excerpt && (
                    <p className="article-card__excerpt article-card__excerpt--clamp">{article.excerpt}</p>
                )}
                <div className="article-card__meta">
                    {article.author && (
                        <Link to={`/author/${article?.author?.username}`} className="article-card__author-name" style={{ textDecoration: 'none', color: 'inherit' }}>
                            {article.author.full_name || article.author.username}
                        </Link>
                    )}
                    <span className="article-card__time">{timeAgo}</span>
                </div>
            </div>
        </motion.article>
    );
}
