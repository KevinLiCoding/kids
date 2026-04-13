'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function NewSolutionPage() {
  const [user, setUser] = useState<any>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('Python')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const languages = ['Python', 'JavaScript', 'C++', 'Scratch', 'Java']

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

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title || !content || !code) {
      setMessage('请填写所有必填字段')
      return
    }

    try {
      setLoading(true)
      setMessage('')
      
      const token = localStorage.getItem('token')
      
      const res = await fetch('/api/solutions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({
          title,
          content,
          language,
          code,
        }),
      })

      const data = await res.json()
      
      if (res.ok) {
        setMessage('题解提交成功！')
        // 重置表单
        setTitle('')
        setContent('')
        setCode('')
        setLanguage('Python')
        
        // 3秒后跳转到题解列表
        setTimeout(() => {
          window.location.href = '/solutions'
        }, 3000)
      } else if (res.status === 401) {
        setMessage('请先登录')
        // 跳转到登录页面
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000)
      } else {
        setMessage(data.message || '提交失败，请重试')
      }
    } catch (error) {
      console.error('提交题解失败:', error)
      setMessage('网络错误，请重试')
    } finally {
      setLoading(false)
    }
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
                <button className="btn btn-secondary" onClick={handleLogout}>退出</button>
              </div>
            ) : (
              <button className="btn btn-secondary" onClick={() => window.location.href = '/login'}>登录</button>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="page-header">
          <h1 className="page-title">提交题解</h1>
          <Link href="/solutions" className="btn btn-secondary">
            ← 返回题解列表
          </Link>
        </div>

        <div className="form-card">
          {message && (
            <div className={`message ${message.includes('成功') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="solution-form">
            <div className="form-group">
              <label className="form-label">题解标题</label>
              <input
                type="text"
                className="input"
                placeholder="请输入题解标题"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">题解内容</label>
              <textarea
                className="textarea"
                placeholder="请输入题解内容，包括解题思路、算法分析等..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                required
              ></textarea>
            </div>

            <div className="form-group">
              <label className="form-label">编程语言</label>
              <select
                className="select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">代码</label>
              <textarea
                className="textarea"
                placeholder="请输入代码..."
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={15}
                required
              ></textarea>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? '提交中...' : '提交题解'}
              </button>
            </div>
          </form>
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
        .main-content { padding: 2rem 1rem; min-height: calc(100vh - 200px); }
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        .page-title { font-size: 1.75rem; font-weight: 700; }
        .form-card {
          background: white;
          border-radius: 0.75rem;
          padding: 2rem;
          box-shadow: var(--shadow-sm);
        }
        .message {
          padding: 1rem;
          border-radius: 0.5rem;
          margin-bottom: 1.5rem;
          text-align: center;
          font-weight: 500;
        }
        .message.success { background: #d1fae5; color: #065f46; }
        .message.error { background: #fee2e2; color: #b91c1c; }
        .solution-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-primary);
        }
        .input, .select, .textarea {
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
          font-size: 1rem;
          transition: all 0.2s;
        }
        .input:focus, .select:focus, .textarea:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        .textarea {
          font-family: monospace;
          resize: vertical;
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 1rem;
        }
      `}</style>
    </div>
  )
}
