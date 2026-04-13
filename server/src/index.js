const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const path = require('path')
const db = require(path.join(__dirname, '..', 'database'))

const app = express()
const PORT = process.argv[2] || 3001;
const JWT_SECRET = 'kids-coding-secret-key-2024'

app.use(cors())
app.use(express.json())

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    req.user = null
    return next()
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      req.user = null
    } else {
      req.user = user
    }
    next()
  })
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: '请先登录' })
  }

  const user = db.findUser({ id: req.user.id })
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: '权限不足' })
  }

  next()
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, nickname } = req.body

    const existingUser = db.findUser({ $or: [{ username }, { email }] }) || db.findUser({ username }) || db.findUser({ email })
    if (db.findUser({ username }) || db.findUser({ email })) {
      return res.status(400).json({ error: '用户名或邮箱已存在' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = db.createUser({
      username,
      email,
      password: hashedPassword,
      nickname: nickname || username,
      role: 'user'
    })

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })

    res.json({ token, user: { id: user.id, username: user.username, email: user.email, nickname: user.nickname } })
  } catch (error) {
    res.status(500).json({ error: '注册失败' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body

    const user = db.findUser({ username }) || db.findUser({ email: username })
    if (!user) {
      return res.status(400).json({ error: '用户不存在' })
    }

    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      return res.status(400).json({ error: '密码错误' })
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        nickname: user.nickname,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ error: '登录失败' })
  }
})

app.get('/api/auth/me', authenticateToken, (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: '未登录' })
  }

  const user = db.findUser({ id: req.user.id })
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  res.json({ id: user.id, username: user.username, email: user.email, nickname: user.nickname, role: user.role, avatar: user.avatar })
})

app.get('/api/problems', (req, res) => {
  try {
    const { category, difficulty, search, page = 1, limit = 20 } = req.query

    let problems = db.findProblems({ category, difficulty, search })

    const total = problems.length
    const start = (Number(page) - 1) * Number(limit)
    problems = problems.slice(start, start + Number(limit))

    res.json({ problems, total, page: Number(page), limit: Number(limit) })
  } catch (error) {
    res.status(500).json({ error: '获取题目列表失败' })
  }
})

app.get('/api/problems/:id', (req, res) => {
  try {
    const problem = db.findProblem(req.params.id)
    if (!problem) {
      return res.status(404).json({ error: '题目不存在' })
    }
    res.json(problem)
  } catch (error) {
    res.status(500).json({ error: '获取题目详情失败' })
  }
})

app.post('/api/problems', authenticateToken, (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: '请先登录' })
    }

    const { title, description, difficulty, category, input_format, output_format, sample_input, sample_output, hint } = req.body

    const problem = db.createProblem({
      title,
      description,
      difficulty: difficulty || '简单',
      category,
      input_format,
      output_format,
      sample_input,
      sample_output,
      hint,
      author_id: req.user.id
    })

    res.json({ id: problem.id, message: '题目创建成功' })
  } catch (error) {
    res.status(500).json({ error: '创建题目失败' })
  }
})

app.get('/api/solutions', (req, res) => {
  try {
    const { problemId, userId, language, page = 1, limit = 20 } = req.query

    let solutions = db.findSolutions({ problemId, userId, language })

    solutions = solutions.map(s => {
      const user = db.findUser({ id: s.user_id })
      const problem = s.problem_id ? db.findProblem(s.problem_id) : null
      return {
        ...s,
        username: user?.username || '未知',
        nickname: user?.nickname || user?.username || '未知',
        problem_title: problem?.title
      }
    })

    res.json({ solutions })
  } catch (error) {
    res.status(500).json({ error: '获取题解列表失败' })
  }
})

app.get('/api/solutions/:id', (req, res) => {
  try {
    let solution = db.findSolution(req.params.id)

    if (!solution) {
      return res.status(404).json({ error: '题解不存在' })
    }

    const user = db.findUser({ id: solution.user_id })
    const problem = solution.problem_id ? db.findProblem(solution.problem_id) : null

    solution = {
      ...solution,
      username: user?.username || '未知',
      nickname: user?.nickname || user?.username || '未知',
      problem_title: problem?.title,
      problem_id: problem?.id
    }

    db.incrementViews(req.params.id)

    res.json(solution)
  } catch (error) {
    res.status(500).json({ error: '获取题解详情失败' })
  }
})

app.post('/api/solutions', authenticateToken, (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: '请先登录' })
    }

    const { problem_id, title, content, language, code } = req.body

    const solutionData = {
      user_id: req.user.id,
      title,
      content,
      language,
      code
    }

    if (problem_id) {
      const problem = db.findProblem(problem_id)
      if (!problem) {
        return res.status(404).json({ error: '题目不存在' })
      }
      solutionData.problem_id = Number(problem_id)
    }

    const solution = db.createSolution(solutionData)

    res.json({ id: solution.id, message: '题解发布成功' })
  } catch (error) {
    res.status(500).json({ error: '发布题解失败' })
  }
})

app.post('/api/solutions/:id/like', authenticateToken, (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: '请先登录' })
    }

    const liked = db.toggleLike(req.user.id, req.params.id)
    res.json({ liked, message: liked ? '点赞成功' : '取消点赞成功' })
  } catch (error) {
    res.status(500).json({ error: '操作失败' })
  }
})

app.get('/api/solutions/:id/like', authenticateToken, (req, res) => {
  if (!req.user) {
    return res.json({ liked: false })
  }

  const like = db.findLike(req.user.id, req.params.id)
  res.json({ liked: !!like })
})

app.get('/api/comments', (req, res) => {
  try {
    const { solutionId } = req.query

    const comments = db.findComments(solutionId).map(c => {
      const user = db.findUser({ id: c.user_id })
      return {
        ...c,
        username: user?.username || '未知',
        nickname: user?.nickname || user?.username || '未知',
        avatar: user?.avatar
      }
    })

    res.json({ comments })
  } catch (error) {
    res.status(500).json({ error: '获取评论失败' })
  }
})

app.post('/api/comments', authenticateToken, (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: '请先登录' })
    }

    const { solution_id, content } = req.body

    const solution = db.findSolution(solution_id)
    if (!solution) {
      return res.status(404).json({ error: '题解不存在' })
    }

    const comment = db.createComment({
      solution_id: Number(solution_id),
      user_id: req.user.id,
      content
    })

    res.json({ id: comment.id, message: '评论成功' })
  } catch (error) {
    res.status(500).json({ error: '评论失败' })
  }
})

app.get('/api/stats', (req, res) => {
  try {
    const stats = db.getStats()
    res.json(stats)
  } catch (error) {
    res.status(500).json({ error: '获取统计数据失败' })
  }
})

// 管理员API
app.get('/api/admin/solutions', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status, language, page = 1, limit = 20 } = req.query

    let solutions = db.findSolutions({ language })

    if (status) {
      solutions = solutions.filter(s => s.is_accepted === Number(status))
    }

    solutions = solutions.map(s => {
      const user = db.findUser({ id: s.user_id })
      const problem = db.findProblem(s.problem_id)
      return {
        ...s,
        username: user?.username || '未知',
        nickname: user?.nickname || user?.username || '未知',
        problem_title: problem?.title || '未知题目'
      }
    })

    res.json({ solutions })
  } catch (error) {
    res.status(500).json({ error: '获取题解列表失败' })
  }
})

app.put('/api/admin/solutions/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    console.log('=== 收到更新请求 ===')
    console.log('ID:', req.params.id)
    console.log('Body:', req.body)
    console.log('User:', req.user)
    
    const { is_accepted } = req.body
    const solution = db.findSolution(req.params.id)

    console.log('找到题解:', solution)

    if (!solution) {
      console.log('题解不存在')
      return res.status(404).json({ error: '题解不存在' })
    }

    const success = db.updateSolution(req.params.id, { is_accepted: Number(is_accepted) })
    
    console.log('更新结果:', success)
    
    if (!success) {
      console.log('更新失败')
      return res.status(404).json({ error: '题解不存在' })
    }

    console.log('更新成功')
    res.json({ message: '题解状态更新成功' })
  } catch (error) {
    console.error('=== 错误详情 ===')
    console.error('错误消息:', error.message)
    console.error('错误堆栈:', error.stack)
    res.status(500).json({ error: '更新题解状态失败', details: error.message })
  }
})

app.delete('/api/admin/solutions/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const id = req.params.id
    const solution = db.findSolution(id)

    if (!solution) {
      return res.status(404).json({ error: '题解不存在' })
    }

    const success = db.deleteSolution(id)
    if (!success) {
      return res.status(404).json({ error: '题解不存在' })
    }

    res.json({ message: '题解删除成功' })
  } catch (error) {
    console.error('删除题解错误:', error)
    res.status(500).json({ error: '删除题解失败' })
  }
})

app.post('/api/admin/solutions/batch', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { ids, action, status } = req.body

    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({ error: '请提供题解 ID 列表' })
    }

    if (action === 'update') {
      ids.forEach(id => {
        db.updateSolution(id, { is_accepted: Number(status) })
      })
      return res.json({ message: '批量更新成功' })
    } else if (action === 'delete') {
      ids.forEach(id => {
        db.deleteSolution(id)
      })
      return res.json({ message: '批量删除成功' })
    }

    res.status(400).json({ error: '无效的操作' })
  } catch (error) {
    res.status(500).json({ error: '批量操作失败' })
  }
})

app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const users = db.findUsers({})
    res.json({ users })
  } catch (error) {
    res.status(500).json({ error: '获取用户列表失败' })
  }
})

app.get('/api/admin/stats', authenticateToken, requireAdmin, (req, res) => {
  try {
    const stats = db.getStats()
    const pendingSolutions = db.findSolutions({}).filter(s => s.is_accepted === 0).length
    const acceptedSolutions = db.findSolutions({}).filter(s => s.is_accepted === 1).length

    res.json({
      ...stats,
      pendingSolutions,
      acceptedSolutions
    })
  } catch (error) {
    res.status(500).json({ error: '获取统计数据失败' })
  }
})

db.initDatabase()

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

// 添加全局错误处理，防止进程崩溃
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的 Promise 拒绝:', reason)
})