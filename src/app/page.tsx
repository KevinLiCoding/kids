'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Problem {
  id: number
  title: string
  difficulty: '简单' | '中等' | '困难'
  category: string
  solveCount: number
}

interface Solution {
  id: number
  problemId: number
  title: string
  author: string
  language: string
  likes: number
  createTime: string
}

const categories = ['全部', 'Scratch', 'Python', 'C++', 'JavaScript', '算法基础']

const mockProblems: Problem[] = [
  { id: 1, title: '计算1+2+3+...+n', difficulty: '简单', category: 'Python', solveCount: 156 },
  { id: 2, title: '判断质数', difficulty: '简单', category: 'Python', solveCount: 142 },
  { id: 3, title: '斐波那契数列', difficulty: '中等', category: 'Python', solveCount: 98 },
  { id: 4, title: '快速排序算法', difficulty: '困难', category: '算法基础', solveCount: 67 },
  { id: 5, title: 'Scratch绘画正方形', difficulty: '简单', category: 'Scratch', solveCount: 89 },
]

const mockSolutions: Solution[] = [
  { id: 1, problemId: 1, title: 'Python循环求解', author: '张三', language: 'Python', likes: 23, createTime: '2024-01-15' },
  { id: 2, problemId: 1, title: '递归写法详解', author: '李四', language: 'Python', likes: 18, createTime: '2024-01-14' },
  { id: 3, problemId: 2, title: '质数判断多种方法', author: '王五', language: 'Python', likes: 31, createTime: '2024-01-13' },
]

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'problems' | 'solutions'>('problems')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [searchKeyword, setSearchKeyword] = useState('')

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

  const filteredProblems = mockProblems.filter(p => {
    const matchCategory = selectedCategory === '全部' || p.category === selectedCategory
    const matchSearch = p.title.toLowerCase().includes(searchKeyword.toLowerCase())
    return matchCategory && matchSearch
  })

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
            <Link href="/solutions" className="nav-link">题解</Link>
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
              <button className="btn btn-secondary" onClick={() => router.push('/login')}>登录</button>
            )}
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="container">
          <h1 className="hero-title">学习编程，从这里开始</h1>
          <p className="hero-subtitle">分享少儿编程题解，提升编程能力</p>
          <div className="hero-search">
            <input
              type="text"
              className="search-input"
              placeholder="搜索题目、题解..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <button className="btn btn-primary search-btn">搜索</button>
          </div>
        </div>
      </section>

      <main className="container main-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'problems' ? 'active' : ''}`}
            onClick={() => setActiveTab('problems')}
          >
            题目列表
          </button>
          <button
            className={`tab ${activeTab === 'solutions' ? 'active' : ''}`}
            onClick={() => setActiveTab('solutions')}
          >
            最新题解
          </button>
        </div>

        <div className="category-filter">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {activeTab === 'problems' && (
          <div className="problem-list">
            {filteredProblems.map(problem => (
              <div key={problem.id} className="problem-card">
                <div className="problem-info">
                  <h3 className="problem-title">{problem.title}</h3>
                  <div className="problem-meta">
                    <span className={`tag tag-${problem.difficulty}`}>{problem.difficulty}</span>
                    <span className="category-tag">{problem.category}</span>
                    <span className="solve-count">👤 {problem.solveCount}人解答</span>
                  </div>
                </div>
                <button className="btn btn-primary">查看题解</button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'solutions' && (
          <div className="solution-list">
            {mockSolutions.map(solution => (
              <div key={solution.id} className="solution-card">
                <div className="solution-info">
                  <h3 className="solution-title">{solution.title}</h3>
                  <div className="solution-meta">
                    <span className="author">👤 {solution.author}</span>
                    <span className="language">💻 {solution.language}</span>
                    <span className="time">🕐 {solution.createTime}</span>
                  </div>
                </div>
                <div className="solution-stats">
                  <span className="likes">❤️ {solution.likes}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container">
          <p>© 2024 少儿编程题解网 - 让学习更有趣</p>
        </div>
      </footer>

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
        .logo-icon {
          font-size: 1.5rem;
        }
        .nav {
          display: flex;
          gap: 2rem;
        }
        .nav-link {
          color: var(--text-secondary);
          font-weight: 500;
          transition: color 0.2s;
        }
        .nav-link:hover {
          color: var(--primary-color);
        }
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
        .hero {
          background: linear-gradient(135deg, var(--primary-color) 0%, #818cf8 100%);
          padding: 4rem 0;
          text-align: center;
        }
        .hero-title {
          font-size: 2.5rem;
          color: white;
          margin-bottom: 1rem;
        }
        .hero-subtitle {
          font-size: 1.25rem;
          color: rgba(255,255,255,0.9);
          margin-bottom: 2rem;
        }
        .hero-search {
          display: flex;
          gap: 0.5rem;
          max-width: 600px;
          margin: 0 auto;
        }
        .search-input {
          flex: 1;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 2rem;
          font-size: 1rem;
        }
        .search-btn {
          padding: 0.75rem 2rem;
          border-radius: 2rem;
        }
        .main-content {
          padding: 2rem 1rem;
        }
        .tabs {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .tab {
          padding: 0.75rem 1.5rem;
          border: none;
          background: white;
          border-radius: 0.5rem;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          color: var(--text-secondary);
        }
        .tab.active {
          background: var(--primary-color);
          color: white;
        }
        .category-filter {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .category-btn {
          padding: 0.5rem 1rem;
          border: 1px solid var(--border-color);
          background: white;
          border-radius: 2rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .category-btn.active {
          background: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }
        .problem-list, .solution-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .problem-card, .solution-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem;
          background: white;
          border-radius: 0.75rem;
          box-shadow: var(--shadow-sm);
          transition: box-shadow 0.2s;
        }
        .problem-card:hover, .solution-card:hover {
          box-shadow: var(--shadow-md);
        }
        .problem-title, .solution-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }
        .problem-meta, .solution-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }
        .tag {
          padding: 0.25rem 0.75rem;
          border-radius: 1rem;
          font-size: 0.75rem;
          font-weight: 500;
        }
        .tag-简单 {
          background: #d1fae5;
          color: #065f46;
        }
        .tag-中等 {
          background: #fef3c7;
          color: #92400e;
        }
        .tag-困难 {
          background: #fee2e2;
          color: #991b1b;
        }
        .category-tag {
          padding: 0.25rem 0.75rem;
          background: #e0e7ff;
          color: var(--primary-color);
          border-radius: 1rem;
          font-size: 0.75rem;
        }
        .solution-stats {
          display: flex;
          align-items: center;
        }
        .likes {
          color: #ef4444;
          font-weight: 500;
        }
        .footer {
          background: white;
          padding: 2rem 0;
          text-align: center;
          color: var(--text-secondary);
          margin-top: 3rem;
        }
      `}</style>
    </div>
  )
}