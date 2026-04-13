'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

interface Solution {
  id: number
  problem_id?: number
  user_id: number
  title: string
  content: string
  code: string
  language: string
  likes_count: number
  views_count: number
  is_accepted: number
  created_at: string
  username: string
  nickname: string
  problem_title?: string
}

interface Comment {
  id: number
  solution_id: number
  user_id: number
  content: string
  created_at: string
  username: string
  nickname: string
}

export default function SolutionDetailPage() {
  const params = useParams()
  const [solution, setSolution] = useState<Solution | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [commentContent, setCommentContent] = useState('')
  const [isLiked, setIsLiked] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // 检查用户登录状态
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (error) {
        console.error('解析用户信息失败:', error)
      }
    }
  }, [])

  useEffect(() => {
    if (params.id) {
      fetchSolution()
      fetchComments()
      checkLikeStatus()
    }
  }, [params.id, user])

  const fetchSolution = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/solutions/${params.id}`)
      const data = await res.json()
      setSolution(data)
    } catch (error) {
      console.error('获取题解失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/comments?solutionId=${params.id}`)
      const data = await res.json()
      setComments(data.comments || [])
    } catch (error) {
      console.error('获取评论失败:', error)
    }
  }

  const checkLikeStatus = async () => {
    if (!user) return
    
    try {
      const res = await fetch(`/api/solutions/${params.id}/like`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
      const data = await res.json()
      setIsLiked(data.liked)
    } catch (error) {
      console.error('检查点赞状态失败:', error)
    }
  }

  const handleLike = async () => {
    if (!user) {
      setMessage('请先登录')
      setTimeout(() => {
        window.location.href = '/login'
      }, 2000)
      return
    }

    try {
      const res = await fetch(`/api/solutions/${params.id}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
      const data = await res.json()
      setIsLiked(data.liked)
      if (solution) {
        setSolution({
          ...solution,
          likes_count: data.liked ? solution.likes_count + 1 : solution.likes_count - 1
        })
      }
    } catch (error) {
      console.error('点赞失败:', error)
    }
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setMessage('请先登录')
      setTimeout(() => {
        window.location.href = '/login'
      }, 2000)
      return
    }

    if (!commentContent.trim()) return

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          solution_id: params.id,
          content: commentContent
        }),
      })

      if (res.ok) {
        setCommentContent('')
        fetchComments()
      }
    } catch (error) {
      console.error('发布评论失败:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <header className="header">
          <div className="container header-content">
            <Link href="/" className="logo">
              <span className="logo-icon">📚</span>
              少儿编程题解网
            </Link>
            <nav className="nav">
              <Link href="/problems" className="nav-link">题库</Link>
              <Link href="/solutions" className="nav-link active">题解</Link>
              <Link href="/contest" className="nav-link">竞赛</Link>
              <Link href="/community" className="nav-link">社区</Link>
            </nav>
            <div className="header-actions">
              {user ? (
                <div className="user-menu">
                  <span className="user-nickname">{user.nickname || user.username}</span>
                  <button className="btn btn-secondary" onClick={() => {
                    localStorage.removeItem('token')
                    localStorage.removeItem('user')
                    setUser(null)
                  }}>退出</button>
                </div>
              ) : (
                <button className="btn btn-secondary" onClick={() => window.location.href = '/login'}>登录</button>
              )}
            </div>
          </div>
        </header>
        <div className="container main-content">
          <div className="loading">加载中...</div>
        </div>
      </div>
    )
  }

  if (!solution) {
    return (
      <div className="min-h-screen">
        <div className="container main-content">
          <div className="empty-state">
            <p>题解不存在</p>
            <Link href="/solutions" className="btn btn-primary">返回题解广场</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">
            <span className="logo-icon">📚</span>
            少儿编程题解网
          </Link>
          <nav className="nav">
            <Link href="/problems" className="nav-link">题库</Link>
            <Link href="/solutions" className="nav-link active">题解</Link>
            <Link href="/contest" className="nav-link">竞赛</Link>
            <Link href="/community" className="nav-link">社区</Link>
          </nav>
          <div className="header-actions">
            {user ? (
              <div className="user-menu">
                <span className="user-nickname">{user.nickname || user.username}</span>
                <button className="btn btn-secondary" onClick={() => {
                  localStorage.removeItem('token')
                  localStorage.removeItem('user')
                  setUser(null)
                }}>退出</button>
              </div>
            ) : (
              <button className="btn btn-secondary" onClick={() => window.location.href = '/login'}>登录</button>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="solution-header">
          <div className="breadcrumb">
            <Link href="/solutions">题解广场</Link>
            <span> / </span>
            <span>{solution.title}</span>
          </div>
          <h1 className="solution-title">
            {solution.title}
            {solution.is_accepted === 1 && <span className="accepted-badge">✓ 通过</span>}
          </h1>
          <div className="solution-meta">
            <span>👤 {solution.nickname || solution.username}</span>
            <span>💻 {solution.language}</span>
            <span>🕐 {new Date(solution.created_at).toLocaleDateString()}</span>
            <span>👁 {solution.views_count}</span>
          </div>
        </div>

        <div className="problem-info">
          {solution.problem_id && solution.problem_title && (
            <Link href={`/problems/${solution.problem_id}`} className="problem-link">
              📝 题目：{solution.problem_title}
            </Link>
          )}
        </div>

        <div className="solution-content">
          <section className="section">
            <h2>解题思路</h2>
            <div className="content">{solution.content || '暂无解题思路'}</div>
          </section>

          <section className="section">
            <h2>代码</h2>
            <pre className="code-block">{solution.code}</pre>
          </section>
        </div>

        <div className="solution-actions">
          <button 
            className={`btn ${isLiked ? 'btn-primary' : 'btn-secondary'} like-btn`}
            onClick={handleLike}
          >
            {isLiked ? '❤️ 已点赞' : '🤍 点赞'} {solution.likes_count}
          </button>
        </div>

        <div className="comments-section">
          <h2>评论 ({comments.length})</h2>
          
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <textarea
              className="textarea"
              placeholder="写下你的评论..."
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              rows={4}
            ></textarea>
            <button type="submit" className="btn btn-primary" disabled={!commentContent.trim()}>
              发布评论
            </button>
          </form>

          {comments.length > 0 ? (
            <div className="comments-list">
              {comments.map(comment => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-header">
                    <span className="comment-author">{comment.nickname || comment.username}</span>
                    <span className="comment-time">{new Date(comment.created_at).toLocaleString()}</span>
                  </div>
                  <div className="comment-content">{comment.content}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>暂无评论，快来发表你的看法吧！</p>
            </div>
          )}
        </div>
      </main>

      <style jsx>{`
        .header {
          background: white;
          box-shadow: var(--shadow-sm);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--primary-color);
        }
        .logo-icon { font-size: 1.5rem; }
        .nav { display: flex; gap: 2rem; }
        .nav-link {
          color: var(--text-secondary);
          font-weight: 500;
        }
        .nav-link:hover, .nav-link.active { color: var(--primary-color); }
        .header-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
        }
        .user-menu {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .user-nickname {
          font-weight: 500;
          color: var(--text-primary);
        }
        .main-content { padding: 2rem 1rem; }
        .solution-header { margin-bottom: 2rem; }
        .breadcrumb { font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem; }
        .breadcrumb a { color: var(--primary-color); }
        .solution-title {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .accepted-badge {
          font-size: 0.875rem;
          color: #10b981;
          font-weight: 500;
        }
        .solution-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
          flex-wrap: wrap;
        }
        .problem-info {
          background: #f9fafb;
          padding: 1rem;
          border-radius: 0.5rem;
          margin-bottom: 2rem;
        }
        .problem-link {
          color: var(--primary-color);
          font-weight: 500;
        }
        .problem-link:hover {
          text-decoration: underline;
        }
        .solution-content {
          background: white;
          border-radius: 0.75rem;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          margin-bottom: 2rem;
        }
        .section { margin-bottom: 2rem; }
        .section:last-child { margin-bottom: 0; }
        .section h2 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--text-primary);
        }
        .content {
          color: var(--text-secondary);
          line-height: 1.8;
        }
        .code-block {
          background: #f3f4f6;
          padding: 1.5rem;
          border-radius: 0.5rem;
          font-family: monospace;
          font-size: 0.875rem;
          overflow-x: auto;
          white-space: pre-wrap;
        }
        .solution-actions {
          margin-bottom: 2rem;
        }
        .like-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .comments-section {
          background: white;
          border-radius: 0.75rem;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
        }
        .comments-section h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
        }
        .comment-form {
          margin-bottom: 2rem;
        }
        .comment-form .textarea {
          width: 100%;
          margin-bottom: 1rem;
        }
        .comments-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .comment-item {
          padding: 1rem;
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
        }
        .comment-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }
        .comment-author {
          font-weight: 500;
          color: var(--text-primary);
        }
        .comment-time {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        .comment-content {
          color: var(--text-secondary);
          line-height: 1.6;
        }
        .loading, .empty-state {
          text-align: center;
          padding: 3rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}
